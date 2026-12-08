import mongoose from 'mongoose';
import {Cart} from '../models/cart.js';
import {Order} from '../models/order.js';
import {Product} from '../models/productModel.js';
import {sendOrderConfirmationEmail} from '../src/services/orderEmail.js';
import {User} from '../models/Users.js';

export const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { shippingAddress, paymentMethod } = req.body;

    // 1. Validate required order information
    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Shipping address and payment method are required.',
      });
    }

    const requiredAddressFields = [
      'fullName',
      'phone',
      'street',
      'city',
      'state',
      'country',
    ];

    const missingAddressField = requiredAddressFields.some(
      (field) => !shippingAddress[field]?.trim()
    );

    if (missingAddressField) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a complete shipping address.',
      });
    }

    const allowedPaymentMethods = [
      'cash_on_delivery',
      'bank_transfer',
      'card',
    ];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method.',
      });
    }

    let createdOrder;

    // 2. Start MongoDB transaction
    await session.withTransaction(async () => {
      // 3. Find the customer's cart and populate product details
      const cart = await Cart.findOne({
        user: req.user._id,
      })
        .populate('items.product')
        .session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error('Your cart is empty.');
        error.statusCode = 400;
        throw error;
      }

      const orderItems = [];
      let totalAmount = 0;

      // 4. Validate products and update stock
      for (const cartItem of cart.items) {
        const product = cartItem.product;
        const requestedQuantity = cartItem.quantity;

        if (!product) {
          const error = new Error(
            'A product in your cart no longer exists.'
          );
          error.statusCode = 400;
          throw error;
        }

        if (
          !Number.isInteger(requestedQuantity) ||
          requestedQuantity < 1
        ) {
          const error = new Error('Invalid product quantity.');
          error.statusCode = 400;
          throw error;
        }

        // Check and deduct stock atomically
        const stockUpdate = await Product.updateOne(
          {
            _id: product._id,
            quantity: { $gte: requestedQuantity },
          },
          {
            $inc: { quantity: -requestedQuantity },
          },
          { session }
        );

        if (stockUpdate.matchedCount === 0) {
          const error = new Error(
            `Insufficient stock for ${product.name}.`
          );
          error.statusCode = 400;
          throw error;
        }

        // 5. Calculate item subtotal
        const unitPrice = product.price;
        const subtotal = unitPrice * requestedQuantity;

        totalAmount += subtotal;

        // Save product details as an order snapshot
        orderItems.push({
          product: product._id,
          productName: product.name,
          quantity: requestedQuantity,
          price: unitPrice,
          subtotal,
        });
      }

      // 6. Create the order
      const orders = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            paymentMethod,
            paymentStatus: 'pending',
            orderStatus: 'pending',
            totalAmount,
          },
        ],
        { session }
      );

      createdOrder = orders[0];

      // 7. Clear the customer's cart
      cart.items = [];
      await cart.save({ session });
    });

// 8. Transaction has committed successfully.
    // Send confirmation email outside the transaction.

    try {
      console.log('Created order ID:', createdOrder?._id);
      console.log('Authenticated user ID:', req.user._id);

      const customer = await User.findById(req.user._id)
        .select('name email');
        console.log('Authenticated user:', req.user);
        console.log('Customer from database:', customer)

      console.log('Customer retrieved:', {
        name: customer?.name,
        email: customer?.email,
      });

      if (!customer || !customer.email) {
        console.warn('Customer email address not found.');
      } else {
        const emailResult = await sendOrderConfirmationEmail(
          createdOrder,
          customer
        );

        if (emailResult.success) {
          console.log(
            'Order confirmation email sent successfully:',
            emailResult.data.id
          );
        } else {
          console.error(
            'Order confirmation email failed:',
            emailResult.error
          );
        }
      }
    } catch (emailError) {
      console.error(
        'Order confirmation email error:',
        emailError
      );
    }

    // 9. Return successful response
    return res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: createdOrder,
    });
  } catch (error) {
    console.error('Place order error:', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Unable to place order.',
    });
  } finally {
    // 10. Always close the transaction session
    await session.endSession();
  }
};

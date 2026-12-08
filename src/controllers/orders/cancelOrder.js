import mongoose from 'mongoose';

import { Order } from '../../models/order.js';
import { Product } from '../../models/productModel.js';
import { User } from '../../models/Users.js';
import { sendOrderStatusEmail } from '../../src/services/orderStatusEmail.js';

// Cancel an order and restore product inventory

export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    // 1. Validate order ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    let cancelledOrder;

    // 2. Start MongoDB transaction
    await session.withTransaction(async () => {

      // 3. Find order belonging to logged-in customer
      const order = await Order.findOne({
        _id: id,
        user: req.user._id,
      }).session(session);

      if (!order) {
        const error = new Error('Order not found.');
        error.statusCode = 404;
        throw error;
      }

      // 4. Check whether order can be cancelled
      const cancellableStatuses = ['pending', 'confirmed'];

      if (!cancellableStatuses.includes(order.orderStatus)) {
        const error = new Error(
          `This order cannot be cancelled because its status is ${order.orderStatus}.`
        );
        error.statusCode = 400;
        throw error;
      }

      // 5. Restore product quantities
      for (const item of order.items) {
        const stockUpdate = await Product.updateOne(
          {
            _id: item.product,
          },
          {
            $inc: {
              quantity: item.quantity,
            },
          },
          { session }
        );

        if (stockUpdate.matchedCount === 0) {
          const error = new Error(
            `Product ${item.productName} no longer exists. Inventory could not be restored.`
          );
          error.statusCode = 409;
          throw error;
        }
      }

      // 6. Update order status
      order.orderStatus = 'cancelled';

      await order.save({ session });

      cancelledOrder = order;
    });

    // 7. Transaction committed. Send cancellation email.
    try {
      const customer = await User.findById(req.user._id)
        .select('name email');

      if (customer?.email) {
        const emailResult = await sendOrderStatusEmail(
          cancelledOrder,
          customer
        );

        if (emailResult.success) {
          console.log(
            'Order cancellation email sent successfully:',
            emailResult.data.id
          );
        } else {
          console.error(
            'Order cancellation email failed:',
            emailResult.error
          );
        }
      } else {
        console.warn('Customer email address not found.');
      }
    } catch (emailError) {
      console.error(
        'Order cancellation email error:',
        emailError
      );
    }

    // 8. Return successful response
    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully. Product stock has been restored.',
      order: cancelledOrder,
    });

  } catch (error) {
    console.error('Cancel order error:', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Unable to cancel order.',
    });

  } finally {
    // 9. Close MongoDB session
    await session.endSession();
  }
};

export default cancelOrder;
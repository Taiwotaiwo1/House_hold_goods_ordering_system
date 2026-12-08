import mongoose from 'mongoose';
import Order from '../../models/order.js';
import sendOrderStatusEmail from '../../src/services/orderStatusEmail.js';

// Admin: update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    //  Validate order ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    //  Define permitted status transitions
    const statusTransitions = {
      pending: ['confirmed'],
      confirmed: ['processing'],
      processing: ['shipped'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    };

    //  Validate requested status
    const allowedStatuses = Object.keys(statusTransitions);

    if (
      typeof orderStatus !== 'string' ||
      !allowedStatuses.includes(orderStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.',
        allowedStatuses,
      });
    }

    //  Find the order
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const currentStatus = order.orderStatus;

    //  Check whether the transition is permitted
    const permittedNextStatuses = statusTransitions[currentStatus];

    if (!permittedNextStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot move from ${currentStatus} to ${orderStatus}.`,
        currentStatus,
        permittedNextStatuses,
      });
    }

    //  Update only if the current status has not changed
    const updateResult = await Order.updateOne(
      {
        _id: id,
        orderStatus: currentStatus,
      },
      {
        $set: {
          orderStatus,
        },
      }
    );

    // Detect a concurrent status update
    if (updateResult.matchedCount === 0) {
      return res.status(409).json({
        success: false,
        message: 'Order status has changed. Refresh and try again.',
      });
    }

    //  Retrieve the updated order and customer details
    const updatedOrder = await Order.findById(id)
      .populate('user', 'name email');

    //  Send status notification email
    // Email failure must not undo the successful status update.
    try {
      const customer = updatedOrder.user;

      if (customer?.email) {
        const emailResult = await sendOrderStatusEmail(
          updatedOrder,
          customer
        );

        if (emailResult.success) {
          console.log(
            'Order status email sent successfully:',
            emailResult.data.id
          );
        } else {
          console.error(
            'Order status email failed:',
            emailResult.error
          );
        }
      } else {
        console.warn('Customer email address not found.');
      }
    } catch (emailError) {
      console.error(
        'Order status email error:',
        emailError
      );
    }

    //  Return successful response
    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      previousStatus: currentStatus,
      newStatus: updatedOrder.orderStatus,
      order: updatedOrder,
    });

  } catch (error) {
    console.error('Update order status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update order status.',
    });
  }
};
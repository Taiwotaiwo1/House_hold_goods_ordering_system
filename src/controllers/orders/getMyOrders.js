import {Order} from '../../models/order.js';

// Get all orders belonging to the logged-in customer
export const getMyOrders = async (req, res) => {
  try {
    // 1. Find orders belonging to the authenticated user
    const orders = await Order.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 });

    // 2. Return the customer's order history
    return res.status(200).json({
      success: true,
      count: orders.length,
      message: orders.length
        ? 'Orders retrieved successfully.'
        : 'You have not placed any orders yet.',
      orders,
    });

  } catch (error) {
    console.error('Get customer orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your orders.',
      error: error.message,
    });
  }
};

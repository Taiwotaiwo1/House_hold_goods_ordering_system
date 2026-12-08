import {Order} from '../../models/order.js';

// Admin: retrieve all customer orders

export const getAllOrders = async (req, res) => {
  try {
    //  Read query parameters
    const {
      orderStatus,
      paymentStatus,
      page = 1,
      limit = 10,
    } = req.query;

    // Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Page must be positive and limit must be between 1 and 100.',
      });
    }

    // Validate order status
    const allowedOrderStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ];

    if (
      orderStatus &&
      !allowedOrderStatuses.includes(orderStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status filter.',
      });
    }

    //  Validate payment status
    const allowedPaymentStatuses = [
      'pending',
      'paid',
      'failed',
      'refunded',
    ];

    if (
      paymentStatus &&
      !allowedPaymentStatuses.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status filter.',
      });
    }

    //  Build database filter
    const filter = {};

    if (orderStatus) {
      filter.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    //  Calculate pagination
    const skip = (currentPage - 1) * pageLimit;

    // Retrieve orders and total matching records
    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Order.countDocuments(filter),
    ]);

    //Return results
    return res.status(200).json({
      success: true,
      message: 'All orders retrieved successfully.',
      pagination: {
        totalOrders,
        currentPage,
        totalPages: Math.ceil(totalOrders / pageLimit),
        pageLimit,
      },
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error('Get all orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve orders.',
    });
  }
};
import { Order } from '../../models/order.js';

export const getOrderSummary = async (req, res) => {
    try {
        //  Count orders by status
        const orderCounts = await Order.aggregate([
            {
                $group: {
                    _id: '$orderStatus',
                    count: { $sum: 1 },
                },
            },
        ]);

        //  Calculate total revenue from paid orders
        const revenueResult = await Order.aggregate([
            {
                $match: {
                    paymentStatus: 'paid',
                },
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalAmount' },
                    paidOrders: { $sum: 1 },
                },
            },
        ]);

        //  Calculate total items sold from paid orders
        const itemsResult = await Order.aggregate([
            {
                $match: {
                    paymentStatus: 'paid',
                },
            },
            {
                $unwind: '$items',
            },
            {
                $group: {
                    _id: null,
                    totalItemsSold: { $sum: '$items.quantity' },
                },
            },
        ]);

        //  Group paid sales by payment method
        const paymentBreakdown = await Order.aggregate([
            {
                $match: {
                    paymentStatus: 'paid',
                },
            },
            {
                $group: {
                    _id: '$paymentMethod',
                    totalAmount: { $sum: '$totalAmount' },
                    orders: { $sum: 1 },
                },
            },
        ]);

        //  Retrieve recent orders
        const recentOrders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);

        //  Convert order counts into a readable object
        const statusSummary = {
            pending: 0,
            confirmed: 0,
            processing: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0,
        };

        orderCounts.forEach((item) => {
            statusSummary[item._id] = item.count;
        });

        //  Prepare final summary
        const summary = {
            totalOrders: orderCounts.reduce(
                (total, item) => total + item.count,
                0
            ),

            orderStatus: statusSummary,

            totalRevenue: revenueResult[0]?.totalRevenue || 0,

            paidOrders: revenueResult[0]?.paidOrders || 0,

            totalItemsSold: itemsResult[0]?.totalItemsSold || 0,

            paymentBreakdown: paymentBreakdown.map((item) => ({
                paymentMethod: item._id,
                totalAmount: item.totalAmount,
                orders: item.orders,
            })),

            recentOrders,
        };

        return res.status(200).json({
            success: true,
            message: 'Order summary retrieved successfully.',
            summary,
        });

    } catch (error) {
        console.error('Get order summary error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error while retrieving order summary.',
        });
    }
};

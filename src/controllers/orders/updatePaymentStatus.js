import mongoose from 'mongoose';
import {Order} from '../../models/order.js';

export const paymentTransitions = {
    pending: ['paid', 'failed'],
    paid: ['refunded'],
    failed: [],
    refunded: [],
};

export const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus } = req.body;

        // 1. Validate order ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID.',
            });
        }

        // 2. Validate payment status
        const allowedStatuses = [
            'pending',
            'paid',
            'failed',
            'refunded',
        ];

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status.',
                allowedStatuses,
            });
        }

        // 3. Find the order
        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.',
            });
        }

        // 4. Check whether the transition is allowed
        const currentStatus = order.paymentStatus;

        if (!paymentTransitions[currentStatus]?.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: `Payment status cannot change from ${currentStatus} to ${paymentStatus}.`,
            });
        }

        // 5. Update only if the status has not changed concurrently
        const updateResult = await Order.updateOne(
            {
                _id: id,
                paymentStatus: currentStatus,
            },
            {
                $set: {
                    paymentStatus,
                },
            }
        );

        if (updateResult.matchedCount === 0) {
            return res.status(409).json({
                success: false,
                message: 'Payment status was changed by another request. Please try again.',
            });
        }

        // 6. Retrieve updated order
        const updatedOrder = await Order.findById(id);

        return res.status(200).json({
            success: true,
            message: 'Payment status updated successfully.',
            previousPaymentStatus: currentStatus,
            newPaymentStatus: updatedOrder.paymentStatus,
            order: updatedOrder,
        });

    } catch (error) {
        console.error('Update payment status error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error while updating payment status.',
        });
    }
};
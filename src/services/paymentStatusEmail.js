import  {sendEmail}  from './emailService.js';

// Payment status notification templates
const paymentMessages = {
    paid: {
        subject: 'Payment Received Successfully',
        heading: 'Payment Successful!',
        message: 'We have successfully received your payment for your order. Thank you for shopping with us.',
    },

    failed: {
        subject: 'Payment Failed',
        heading: 'Payment Unsuccessful',
        message: 'Unfortunately, your payment could not be completed. Please contact our support team for assistance.',
    },

    refunded: {
        subject: 'Order Payment Refund Update',
        heading: 'Refund Status Updated',
        message: 'Your order payment has been marked as refunded. Please contact our support team if you need further assistance.',
    },
};

export const sendPaymentStatusEmail = async (order, customer) => {
    try {
        const paymentDetails = paymentMessages[order.paymentStatus];

        if (!paymentDetails) {
            return {
                success: false,
                error: 'No email template exists for this payment status.',
            };
        }

        if (!customer?.email) {
            return {
                success: false,
                error: 'Customer email address is missing.',
            };
        }

        const emailResult = await sendEmail({
            to: customer.email,
            subject: paymentDetails.subject,
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                    <h2>${paymentDetails.heading}</h2>

                    <p>Hello ${customer.name || 'Customer'},</p>

                    <p>${paymentDetails.message}</p>

                    <p><strong>Order ID:</strong> ${order._id}</p>
                    <p><strong>Payment Status:</strong> ${order.paymentStatus}</p>
                    <p><strong>Order Amount:</strong> ${order.totalAmount}</p>

                    <p>Thank you for choosing us.</p>
                </div>
            `,
        });

        return {
            success: true,
            data: emailResult,
        };

    } catch (error) {
        console.error('Payment status email error:', error);

        return {
            success: false,
            error: error.message,
        };
    }
};
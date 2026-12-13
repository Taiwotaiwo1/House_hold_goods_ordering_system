import { sendEmail } from "./emailService.js";

const statusMessages = {
  confirmed: {
    subject: "Your Order Has Been Confirmed",
    message: "Your order has been confirmed and is being prepared.",
  },

  processing: {
    subject: "Your Order Is Being Processed",
    message: "Your order is currently being processed.",
  },

  shipped: {
    subject: "Your Order Has Been Shipped",
    message: "Your order has been shipped and is on its way.",
  },

  delivered: {
    subject: "Your Order Has Been Delivered",
    message: "Your order has been successfully delivered.",
  },

  cancelled: {
    subject: "Your Order Has Been Cancelled",
    message: "Your order has been cancelled.",
  },
};

export const sendOrderStatusEmail = async (order, customer) => {
  const statusDetails = statusMessages[order.orderStatus];

  if (!statusDetails) {
    return {
      success: false,
      error: new Error("No email template exists for this order status."),
    };
  }

  const emailResult = await sendEmail({
            to: customer.email,
            subject: statusDetails.subject,
            html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2>${statusDetails.subject}</h2>

      <p>Hello ${customer.name || 'Customer'},</p>

      <p>${statusDetails.message}</p>

      <p>
        <strong>Order ID:</strong> ${order._id}
      </p>

      <p>
        <strong>Current status:</strong>
        ${order.orderStatus}
      </p>

      <p>
        <strong>Order total:</strong>
        ₦${order.totalAmount.toLocaleString()}
      </p>

      <p>Thank you for shopping with us!</p>
    </div>      
            `,
    userId: customer._id,
    orderId: order._id,
    emailType:'order_status'
        });

        return {
            success: true,
            data: emailResult,
        };
};

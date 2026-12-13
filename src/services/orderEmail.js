import { sendEmail } from "./emailService.js";

export const sendOrderConfirmationEmail = async (order, customer) => {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
            <td>${item.productName}</td>
            <td>${item.quantity}</td>
            <td>₦${item.price.toLocaleString()}</td>
            <td>₦${item.subtotal.toLocaleString()}</td>
        </tr>
    `,
    )
    .join("");

  const emailResult = await sendEmail({
        to: customer.email,
        subject: `Order Confirmation - ${order._id}`,
        html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Thank you for your order!</h2>

            <p>Hello ${customer.name || 'Customer'},</p>

            <p>Your order has been successfully placed.</p>

            <p><strong>Order ID:</strong> ${order._id}</p>

            <h3>Order Details</h3>

            <table border="1" cellpadding="8"
                cellspacing="0" style="border-collapse: collapse;">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>

                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>

            <h3>Total: ₦${order.totalAmount.toLocaleString()}</h3>

            <p><strong>Payment method:</strong> ${order.paymentMethod}</p>

            <p><strong>Order status:</strong> ${order.orderStatus}</p>

            <p>We will notify you when your order status changes.</p>

            <p>Thank you for shopping with us!</p>
        </div>      
                `,
        userId:customer._id,
        orderId: order._id,
        emailType:'order_confirmation'
            });
    
            return {
                success: true,
                data: emailResult,
            };
};

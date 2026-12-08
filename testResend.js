import 'dotenv/config';
import sendOrderConfirmationEmail from './src/services/orderEmail.js';

const testOrder = {
  _id: '675abc123456789012345678',
  items: [
    {
      productName: 'Rice',
      quantity: 2,
      price: 5000,
      subtotal: 10000,
    },
    {
      productName: 'Vegetable Oil',
      quantity: 1,
      price: 8000,
      subtotal: 8000,
    },
  ],
  totalAmount: 18000,
  paymentMethod: 'cash_on_delivery',
  orderStatus: 'pending',
};

const testCustomer = {
  name: 'Test Customer',
  email: 'gibraheem311@gmail.com',
};

const result = await sendOrderConfirmationEmail(
  testOrder,
  testCustomer
);

if (result.success) {
  console.log('Order confirmation test successful!');
  console.log('Email ID:', result.data.id);
} else {
  console.error('Order confirmation test failed:', result.error);
}
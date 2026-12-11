# HOUSE_HOLD_GOODS_ORDER_MANAGEMENT_SYSTEM:

A backend REST API for an online household goods ordering and management platform. The application enables customers to register, browse household products, manage shopping carts, place orders, and track order statuses. Administrators can manage products, monitor orders, update payment information, and view order summaries.

The system also integrates Groq AI to provide an AI-powered shopping assistant for customers.

---

## Table of Contents

1. Project Overview
2. Key Features
3. Technology Stack
4. Project Structure
5. Installation and Setup
6. Environment Variables"
7. Running the Application
8. API Documentation
9. Authentication and Authorization
   10.Database Models
10. Groq AI Integration
11. Email Notification System
12. Error Handling
13. Testing
14. Security Considerations
15. Future Improvements

---

## Project Overview

The Household Goods Ordering and Management System is designed to simplify the process of purchasing and managing household goods online.

It provides a centralized platform where customers can explore available products, add products to their carts, place orders, and receive email notifications about their purchases.

Administrators have access to product management and order administration functionalities.

The application also incorporates Groq AI to provide conversational shopping assistance.

---

## Key Features

1. User Authentication and Authorization

- Customer registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Support for customer and administrator roles.

2. Product Management

- Create new products.
- Retrieve all available products.
- Retrieve individual products by ID.
- Update product information.
- Delete products.
- Search products by name and description.
- Filter products by category and price range.
  Product creation, updating, and deletion are restricted to administrators.

3. Shopping Cart Management

- Add products to cart.
- Retrieve customer shopping cart.
- Update product quantities.
- Remove individual products.
- Clear the entire cart.
- Calculate total items and total cart value.
- Validate available product stock.

Each customer has an individual shopping cart.

4. Order Management

- Place orders using products in the shopping cart.
- Provide shipping and delivery information.
- Support multiple payment methods.
- Automatically calculate order totals.
- Reduce product inventory after successful order placement.
- Retrieve personal order history.
- Retrieve individual order details.
- Cancel eligible orders.
- Restore product inventory after successful cancellation.

MongoDB transactions are used for important order and inventory operations.

5. Administrator Order Management

- Retrieve all customer orders.
- Filter orders by order status.
- Filter orders by payment status.
- Paginate order records.
- Update order statuses.
- Update payment statuses.
- View order summaries and statistics.
- Monitor total revenue from paid orders.
- View recently placed orders.

6. Payment Management
   Supported payment methods:

- Cash on Delivery
- Bank Transfer
- Card

Supported payment statuses:

- Pending
- Paid
- Failed
- Refunded

The system enforces permitted payment status transitions. 7. Email Notification System
The application integrates Resend for transactional email delivery.
Email notifications include:

- Order confirmation emails.
- Order status update notifications.
- Order cancellation notifications.

Customers receive relevant order information through their registered email addresses.

8. Groq AI Shopping Assistant
   The application integrates Groq AI to provide conversational shopping assistance.
   The AI assistant can:

- Answer general shopping-related questions.
- Suggest household shopping ideas.
- Help customers understand how to use the platform.
- Maintain recent conversational context.
- Provide friendly and concise responses.

The current implementation provides general AI shopping assistance. Direct retrieval of live product information from MongoDB for recommendations is a planned enhancement.

- **Stack:** Node.js, Express 5, MongoDB (Mongoose), JSON Web Token (JWT), bcryptjs, express-validator, Resend (Email notification service),swagger-ui-express, yaml, JavaScript (ES Modules),Groq API, dotenv( Environment variable management), Nodemon(Development server monitoring), groq-sdk

- **Base URL:** `http://localhost:5000/api/`

## Getting started

1. **Install** Node.js 20 or newer, and MongoDB (local) or use the team's MongoDB Atlas connection string.
2. **Install packages**
   ```bash
   npm install
   ```
3. **Create your `.env`**
   ```

   ```
4. **Database**
   mongoDB
5. **Start the server**
   ```bash
   npm run dev
   ```
   Check it: `GET http://localhost:5000`

## API docs (Swagger)

## Every built endpoint is documented in [`docs/openapi.yaml`]:

```
- **Try it out:** get a token from `5000/api/auth/login`, click **Authorize** and paste it in.
- ****Postman:** only user with assigned role[admin] can register new customers

| Render setting    | Value            |
| ----------------- | ---------------- |
| node-demon        | `npm run dev`    |
| Start command     | `npm start`      |

Environment variables are set in Render's dashboard, never in the code:

| Variable                         | Value on Render                                                |
| -------------------------------- | -------------------------------------------------------------- |
|                                  |                                                                |
| `MONGODB_URI`                    | The Atlas connection string                                    |
| `JWT_SECRET`                     | A new random string, different from any laptop                 |
| `EMAIL_PROVIDER`                 | `Resend` (Render's free plan for only register GMAIL)          |
| `RESEND_API_KEY`, `EMAIL_USER`   | The Resend API key, and the sender address confirmed in Resend |
| `ADMIN_USERNAME``ADMIN_PASSWORD` | The login for `/api/auth/register` available in .env           |

## Scripts
| Command                      | What it does                                                        |
| ---------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                | Start with nodemon (restarts on changes)                            |
| `npm start`                  | Start without nodemon                                               |
| `npm test`                   | Run the automated tests (no database needed)                        |
| `npm run format`             | Format every file with Prettier                                     |
| `npm run format:check`       | Check formatting without changing files                             |

## Project Structure
```

## Project Structure

House_hold_goods_ordering_system/
│
├── node_modules/
│
├── src/
│ │
│ ├── config/
│ │ ├── database.js
│ │ └── groq.js
│ │
│ ├── controllers/
│ │ ├── orders/
│ │ │ ├── cancelOrder.js
│ │ │ ├── getAllOrders.js
│ │ │ ├── getMyOrders.js
│ │ │ ├── getOrderbyId.js
│ │ │ ├── getOrderSummary.js
│ │ │ ├── updateOrderStatus.js
│ │ │ └── updatePaymentStatus.js
│ │ │
│ │ ├── authController.js
│ │ ├── aiController.js
│ │ ├── cartController.js
│ │ ├── placeOrder.js
│ │ └── productController.js
│ │
│ ├── middleware/
│ │ ├── authMiddleware.js
│ │ └── roleMiddleware.js
│ │
│ ├── models/
│ │ ├── cart.js
│ │ ├── order.js
│ │ ├── productModel.js
│ │ └── Users.js
│ │
│ ├── routes/
│ │ ├── authRoutes.js
│ │ ├── aiRoutes.js
│ │ ├── cartRoutes.js
│ │ ├── orderRoutes.js
│ │ └── productsRoutes.js
│ │
│ ├── services/
│ │ ├── aiService.js
│ │ ├── emailService.js
│ │ ├── orderEmail.js
│ │ └── orderStatusEmail.js
│ │
│ └── utils/
│ └── generateToken.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js

## Project structure function

```
src/
├── server.js # starts the server after connecting to MongoDB
├── config/ # environment variables and database connection
├── models/ # Mongoose schemas (4 collections)
├── routes/ # one file per area; all mounted under /api
├── controllers/ # one file per endpoint, grouped by area
├── services/ # shared logic: email, OTP, order, aiAction, paymentProcess
├── middleware/ # auth/roles, validation,
└── utils/ # tokens generation

```

Installation and Setup

Prerequisites
Before running the application, ensure you have:

- Node.js installed.
- npm installed.
- MongoDB database.
- Git installed.
- Groq API key.
- Resend account and API key.

1. Clone the Repository
   git clone https://github.com/Taiwotaiwo1/House_hold_goods_ordering_system.git House_hold_goods_ordering_system

2. Navigate to the Project Directory

cd House_hold_goods_ordering_system

3. Install Dependencies

npm install

4. Configure Environment Variables

Create a ".env" file in the project's root directory.

Add the required environment variables as described below.

5. Start the Application

Development mode:

npm run dev

Production mode:

npm start

The application runs on:

http://localhost:5000

To verify that the backend is running, visit:

GET http://localhost:5000/

Expected response:

{
"message": " Backend API is running"
}

---

Environment Variables

The application uses environment variables to manage database connections, authentication credentials, email configuration, and AI integration.

Create a ".env" file with the following structure:

# Server

# The current server.js uses port 5000 directly.

# MongoDB Configuration

MONGO_URI=your_mongodb_connection_string

# JWT Configuration

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

# Resend Email Configuration

RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_verified_sender_email

# Groq AI Configuration

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

Important: Replace the placeholder values with your actual credentials. Never upload your ".env" file to GitHub.

## For MongoDB transactions, use a MongoDB deployment configured to support transactions, such as a replica set.

---

## Conventions

**Success response**

```json
{ "data": {} }
```

Lists also return `pagination: { page, limit, total, pages }`.

**Error response**

```json
{ "error": { "code": "STRING_CODE", "message": "Human-readable message" } }
```

**Authentication:** send `Authorization: Bearer <token>` on protected routes.

**Roles:** `customer`, `admin`.

## API Documentation

The backend exposes REST API endpoints under the following prefixes:

/api/auth
/api/products
/api/cart
/api/orders
/api/ai

1. Authentication Endpoints

Method| Endpoint| Description| Access
POST| "/api/auth/register"| Register a new customer| Public
POST| "/api/auth/login"| Login an existing user| Public

2. Product Endpoints

Method| Endpoint| Description| Access
GET| "/api/products/"| Retrieve and filter products| Public
GET| "/api/products/search"| Search products| Public
GET| "/api/products/:id"| Retrieve a product by ID| Public
POST| "/api/products/"| Create a product| Admin
PUT| "/api/products/:id"| Update a product| Admin
DELETE| "/api/products/:id"| Delete a product| Admin

Product filtering supports:

- Category
- Minimum price
- Maximum price

Example:

GET /api/products/?category=Kitchen&minPrice=1000&maxPrice=50000

Product search example:

GET /api/products/search?search=Blender

3. Shopping Cart Endpoints

Method| Endpoint| Description| Access
POST| "/api/cart/add"| Add product to cart| Authenticated
GET| "/api/cart/"| Retrieve shopping cart| Authenticated
PATCH| "/api/cart/item/:productId"| Update cart item quantity| Authenticated
DELETE| "/api/cart/item/:productId"| Remove an item from cart| Authenticated
DELETE| "/api/cart/clear"| Clear shopping cart| Authenticated
GET| "/api/cart/test"| Test cart route| Public

4. Order Endpoints

Method| Endpoint| Description| Access
POST| "/api/orders/"| Place a new order| Authenticated
GET| "/api/orders/my-orders"| Retrieve personal order history| Authenticated
GET| "/api/orders/:id"| Retrieve an individual order| Authenticated owner
PATCH| "/api/orders/:id/cancel"| Cancel an eligible order| Authenticated owner
GET| "/api/orders/"| Retrieve all customer orders| Admin
GET| "/api/orders/summary"| Retrieve order summary and analytics| Admin
PATCH| "/api/orders/:id/status"| Update order status| Admin
PATCH| "/api/orders/:id/payment"| Update payment status| Admin

Order Status Values

pending
confirmed
processing
shipped
delivered
cancelled

Payment Status Values

pending
paid
failed
refunded

Supported Payment Methods

cash_on_delivery
bank_transfer
card

5. Groq AI Endpoints

Method| Endpoint| Description| Access
POST| "/api/ai/chat"| Chat with the AI shopping assistant| Authenticated

Example Request

POST /api/ai/chat

Headers:

Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN

Request body:

{
"message": "Hello, can you help me choose household products?",
"history": []
}

Example Response

{
"success": true,
"message": "AI response generated successfully.",
"data": {
"userMessage": "Hello, can you help me choose household products?",
"aiResponse": "Hello! I'd be happy to help you with your household shopping."
}
}

The AI response will vary depending on the submitted message.

The conversation history accepts previous user and assistant messages to maintain conversational context.

---

Authentication and Authorization

The application uses JSON Web Tokens (JWT) to secure protected API endpoints.

Authentication Process

1. A customer registers or logs in.
2. The server validates the credentials.
3. Passwords are hashed using bcryptjs.
4. A JWT is generated for the authenticated user.
5. The token is supplied when accessing protected endpoints.
6. The authentication middleware verifies the token and retrieves the user.

Using a Bearer Token

Include the JWT in the Authorization header:

Authorization: Bearer YOUR_JWT_TOKEN

Role-Based Access Control

The system supports two user roles:

## Role| Description

"customer"| Can browse products, manage carts, place orders, and access personal order information
"admin"| Can manage products, retrieve all orders, update order and payment statuses, and view order summaries

The "authorizeRoles()" middleware controls access based on the authenticated user's role.

---

## Database Models

The application uses MongoDB with Mongoose schemas.

1. User Model

Stores customer and administrator account information.

Important fields:

- "name"
- "email"
- "password"
- "role"

Passwords are excluded from normal query results.

2. Product Model

Stores household product information.

Important fields:

- "name"
- "description"
- "price"
- "quantity"
- "category"
- "image"

3. Cart Model

Stores each customer's shopping cart.

Important fields:

- "user"
- "items"
- "product"
- "quantity"

Each cart is associated with a user.

4. Order Model

Stores customer order information.

Important fields:

- "user"
- "items"
- "shippingAddress"
- "paymentMethod"
- "paymentStatus"
- "orderStatus"
- "totalAmount"

Each order contains product information, delivery details, payment information, and order status.

The models use timestamps to track record creation and updates.

---

Groq AI Integration

The project uses the Groq API to power its AI shopping assistant.

## Integration Structure

src/
│
├── config/
│ └── groq.js
│
├── controllers/
│ └── aiController.js
│
├── routes/
│ └── aiRoutes.js
│
└── services/
└── aiService.js

Responsibilities of Each File

File| Responsibility
"groq.js"| Initializes and provides the Groq API client
"aiService.js"| Handles communication with the Groq model and generates responses
"aiController.js"| Receives customer messages and returns AI responses
"aiRoutes.js"| Defines the AI chat endpoint and protects it with authentication

How the Integration Works

1. An authenticated customer sends a message to "/api/ai/chat".
2. The AI controller validates the message.
3. The AI service receives the message and conversation history.
4. The Groq API processes the request using the configured language model.
5. The generated response is returned to the customer.

The Groq API key is stored securely in the environment variables.

---

Email Notification System

The application uses Resend to send transactional emails.

Email Service Files

File| Responsibility
"emailService.js"| Handles email delivery through Resend
"orderEmail.js"| Generates order confirmation emails
"orderStatusEmail.js"| Generates order status notification emails

Email Notifications

Customers receive notifications when:

- An order is successfully placed.
- An order is confirmed.
- An order is being processed.
- An order is shipped.
- An order is delivered.
- An order is cancelled.

Email delivery failures are handled separately so that a successful database operation is not automatically reversed because of an email failure.

---

Error Handling

The application implements HTTP status codes to communicate request outcomes.

Status Code| Description
200| Request successful
201| Resource successfully created
400| Invalid request or validation error
401| Authentication required or invalid token
403| Insufficient permissions
404| Requested resource not found
409| Conflict, such as duplicate registration or inventory issue
500| Internal server error
502| AI service request failure

API responses generally include a "success" property and a descriptive message.

---

## Testing

API endpoints can be tested using tools such as:

- Postman
- Thunder Client

## Recommended Testing Sequence

1. Register a customer.
2. Log in and obtain a JWT.
3. Retrieve available products.
4. Add products to the shopping cart.
5. Retrieve and update the cart.
6. Place an order.
7. Retrieve personal order history.
8. Test order cancellation.
9. Log in with an administrator account.
10. Test product management.
11. Retrieve all orders.
12. Update order and payment statuses.
13. Retrieve order summaries.
14. Test the Groq AI chat endpoint and its product recommendations.

Use valid authentication tokens when testing protected endpoints.

---

## Security Considerations

The following security practices should be observed:

- Store API keys and database credentials in environment variables.
- Never commit ".env" to GitHub.
- Use ".env.example" to show required environment variable names without exposing actual credentials.
- Use strong JWT secrets.
- Hash passwords before storing them.
- Protect restricted endpoints with authentication middleware.
- Enforce role-based authorization.
- Validate incoming request data.
- Avoid exposing sensitive information in API responses.
- Keep API keys private and rotate any credentials that become exposed.

---

Future Improvements

Potential improvements to extend the system include:

- Implement intelligent product recommendations based on customer budgets and preferences.
- Add automated testing.
- Integrate payment gateway processing.
- Add order tracking functionality.
- Implement product reviews and ratings.
- Add inventory notifications.
- Implement rate limiting for API endpoints.
- Introduce API documentation using Swagger.
- Add conversation persistence for the AI assistant.

---

Contribution

Contributions and suggestions for improving the project are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Commit your changes.
5. Submit a pull request.

---

License

This project is licensed under the ISC License, as specified in "package.json".

---

Developed as a team project.

Project: Household Goods Ordering and Management System

Backend: Node.js, Express.js, MongoDB

AI Integration: Groq API

# HOUSE_HOLD_GOODS_ORDER_MANAGEMENT_SYSTEM

REST API for **HOUSE_HOLD_GOODS_ORDERING**, an Online Shopping platform: verified customers, goods added to carts, ordered goods as well as tracking the payment and delivery processing, instant message for goods ordered and payments made py customers.

- **Stack:** Node.js, Express 5, MongoDB (Mongoose), JWT, bcryptjs, express-validator, Nodemailer (Gmail), node-cron
- **Base URL:** `http://localhost:5000/api/`

## Getting started

1. **Install** Node.js 20 or newer, and MongoDB (local) or use the team's MongoDB Atlas connection string.
2. **Install packages**
   ```bash
   npm install
   ```
3. **Create your `.env`**
   ```
4. **Database**
    mongoDB
5. **Start the server**
   ```bash
   npm run dev
   ```
   Check it: `GET http://localhost:5000/api`

## API docs (Swagger)

Every built endpoint is documented in [`docs/openapi.yaml`]:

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

## Project structure function
```
src/
├── server.js        # starts the server after connecting to MongoDB
├── config/          # environment variables and database connection
├── models/          # Mongoose schemas (4 collections)
├── routes/          # one file per area; all mounted under /api
├── controllers/     # one file per endpoint, grouped by area
├── services/        # shared logic: email, OTP, order, aiAction, paymentProcess
├── middleware/      # auth/roles, validation,
└── utils/           # tokens generation
```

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

**Roles:** `customer`(must be approved by an admin before using customeer features), `admin`.

## Endpoints 
                                                                                                             AREA                                 METHOD AND PATH                     ACCESS                   
| ----------|------------------------------------------------------------|-----------|   
|  Auth     |         POST:   /api/auth/login                            |  PUBLIC   |
|           |         POST:   /api/auth/register                         |           |
|           |                                                            |           |
|------------------------------------------------------------------------------------|
| Admin     |         POST:   /api/products                              |  ADMIN    |
|           |         GET:    /api/products                              |           |
|           |         PUT:    /api/products_id                           |           |
|           |         DELETE: /api/products_id                           |           |
|           |         PATCH:  /api/orders/order_id/status                |           |
|           |         PATCH:  /api/orders/order_id/payment               |           |
|           |         PATCH:  /api/orders/summary                        |           |
|           |                                                            |           |                   |-----------|------------------------------------------------------------|-----------|             
|   Cart    |        POST:    /api/cart/add                              | PUBLIC    |
|           |        GET:     /api/cart                                  |           |
|           |        PATCH:   /api/cart/product_id                       |           |
|           |        DELETE:  /api/cart/item/product_id                  |           |
|           |        DELETE:  /api/cart/clear                            |           |
|-----------|------------------------------------------------------------|-----------|
|   Order   |       POST:	   /api/add                                   | PUBBLIC   |
|           |       POST:	   /api/orders                                |           |
|           |       GET:	   /api/orders/my-orders                      |           | 
|           |       PATCH     /api/orders/order_id/cancel                |           |
|-----------|------------------------------------------------------------|-----------|
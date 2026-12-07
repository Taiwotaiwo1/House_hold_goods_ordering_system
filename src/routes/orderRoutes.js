import express from 'express';
import {protect} from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import {placeOrder} from '../controllers/placeOrder.js';
import {getMyOrders} from '../controllers/orders/getMyOrders.js';
import {getOrderById} from '../controllers/orders/getOrderbyId.js';
import {cancelOrder} from '../controllers/orders/cancelOrder.js';
import {getAllOrders} from '../controllers/orders/getAllOrders.js';
import {updateOrderStatus} from '../controllers/orders/updateOrderStatus.js';
import {updatePaymentStatus} from '../controllers/orders/updatePaymentStatus.js';
import {getOrderSummary} from '../controllers/orders/getOrderSummary.js';

const router = express.Router();

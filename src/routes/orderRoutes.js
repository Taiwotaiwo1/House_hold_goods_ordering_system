import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { placeOrder } from "../controllers/placeOrder.js";
import { getMyOrders } from "../controllers/orders/getMyOrders.js";
import { getOrderById } from "../controllers/orders/getOrderbyId.js";
import { cancelOrder } from "../controllers/orders/cancelOrder.js";
import { getAllOrders } from "../controllers/orders/getAllOrders.js";
import { updateOrderStatus } from "../controllers/orders/updateOrderStatus.js";
import { updatePaymentStatus } from "../controllers/orders/updatePaymentStatus.js";
import { getOrderSummary } from "../controllers/orders/getOrderSummary.js";

const router = express.Router();

//Get logged-in customer's orders
router.get("/my-orders", protect, getMyOrders);

// Admin: retrieve all others
router.get("/", protect, authorizeRoles("admin"), getAllOrders);

//place a new order
router.post("/", protect, placeOrder);

// admin summarise the orders
router.get("/summary", protect, authorizeRoles("admin"), getOrderSummary);

//get a single order by Id:
router.get("/:id", protect, getOrderById);

// cancel an order
router.patch("/:id/cancel", protect, cancelOrder);

// admin update the order status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  updateOrderStatus,
);

// admin update the payment status
router.patch(
  "/:id/payment",
  protect,
  authorizeRoles("admin"),
  updatePaymentStatus,
);

export default router;

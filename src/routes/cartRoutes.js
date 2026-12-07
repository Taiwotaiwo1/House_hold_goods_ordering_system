import express from "express";
import { 
    addToCart,
    getCart, 
    updateCartItem,
    removeCartItem, 
    clearCart} from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";
 
const router = express.Router();

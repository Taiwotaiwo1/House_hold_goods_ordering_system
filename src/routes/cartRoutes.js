import express from "express";
import { 
    addToCart,
    getCart, 
    updateCartItem,
    removeCartItem, 
    clearCart} from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";
 
const router = express.Router();

 // add product to cart after login 
 router.post('/add', protect, addToCart);

 //get customer's cart
 router.get("/", protect, getCart);

 //update cart items quantity
 router.patch(
    "/item/:productId",
    protect,
    updateCartItem,
    clearCart
 );

 // delete individual product from cart
 router.delete(
    "/item/:productId",
    protect,
    removeCartItem
 );

 router.delete(
    "/clear", protect, clearCart
 );

 router.get('/test', (req, res) =>{
    res.status(200).json({
        success: true,
        message: 'Cart route is working'
    });
 });


 export default router;

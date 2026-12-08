import express from "express";
import{
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    searchProducts,
    getAllProducts
} from '../controllers/productController.js';

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();


// Public routes
router.get("/search", searchProducts);
router.get("/", getAllProducts);
router.get("/", getProducts); //read all products;
router.get("/:id", getProductById);

// Admin-only routes
router.post("/",
    protect, 
    authorizeRoles('admin'),
    createProduct);

//update

router.put("/:id", 
    protect,
    authorizeRoles('admin'),
    updateProduct);

// delete
router.delete(
    "/:id",
    protect,
    authorizeRoles('admin'),
    deleteProduct);
export default router;



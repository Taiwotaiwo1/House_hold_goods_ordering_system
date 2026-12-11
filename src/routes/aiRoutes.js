import express from "express";
import { chatWithAI } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
//import {aiRoutes} from './src/routes/aiRoutes.js';

const router = express.Router();

//app.use('/api/ai', aiRoutes);

// AI shopping assistant
router.post("/chat", protect, chatWithAI);

export default router;

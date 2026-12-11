import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./src/config/database.js";
import productsRoutes from './src/routes/productsRoutes.js'
import authRoutes  from './src/routes/authRoutes.js' 
import cartRoutes from "./src/routes/cartRoutes.js";
import orderRoutes from "./src/routes/orderRoutes.js"
import aiRoutes from "./src/routes/aiRoutes.js"

dotenv.config();

console.log("Resend API key loaded",
    Boolean(process.env.RESEND_API_KEY)
)

const PORT = 5000;

const app = express();
// middleware
app.use(express.json());

// databaseConnection

await connectDB();

// middleWare
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes)
app.use('/api/ai', aiRoutes);


app.get('/api', (req, res)=>{
    res.status(200).json({
        message: " Backend API is running",
    })
})


app.listen(PORT, (req, res)=>{
    console.log(`Server is runnig on port: ${PORT}`)
});
import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import {connectDB} from "./config/database.js";
import {productsRoutes} from './routes/productsRoutes.js'
import {authRoutes} from './routes/authRoutes.js' 
import {cartRoutes} from "./routes/cartRoutes.js";
import {orderRoutes} from "./routes/orderRoutes.js"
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
app.use("/api/orders", orderRoutes)

app.get("/", (req, res)=>{
    res.status(200).json({
        message: " Backend API is running",
    })
})


app.listen(PORT, (req, res)=>{
    console.log(`Server is runnig on port: ${PORT}`)
});
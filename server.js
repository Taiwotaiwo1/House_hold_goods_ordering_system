import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

console.log("Resend API key loaded",
    Boolean(process.env.RESEND_API_KEY)
)

const PORT = 5000;

const app = express();
// middleware

app.get("/", (req, res)=>{
    res.status(200).json({
        message: " Backend API is running",
    })
})


app.listen(PORT, (req, res)=>{
    console.log(`Server is runnig on port: ${PORT}`)
});
import mongoose from "mongoose";
const {Schema} = mongoose;
const productSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true 
        },
        description:{
            type: String,
            required: true
        },
        price:{
            type: Number,
            required: true,
            min: 0 },
        quantity:{
            type:Number,
            required: true,
            default:0 
        },
        category:{
            type: String,
            required: true 
        },
        image:{
            type: String
        }
    },
    {
        timestamps: true
    },
);

export const Product = mongoose.model('Product', productSchema);

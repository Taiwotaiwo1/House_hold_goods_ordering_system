import mongoose from "mongoose";
const {Schema} = mongoose;
// schema for individual cart items
const cartItemSchema = new Schema(
    {
    product:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'Product',
        required: true
    },

    quantity:{
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
        default: 1
    }
},
{
    _id: false
}
);

// Main cart schema
const cartSchema = new Schema(
    {
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique:true
        },

        items:{
            type:[cartItemSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// create cart model
export const Cart = mongoose.model('Cart', cartSchema);


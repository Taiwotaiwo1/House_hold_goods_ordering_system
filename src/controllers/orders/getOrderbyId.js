import mongoose from "mongoose";
import { Order } from "../../models/order.js";

// Get a single order belonging to the logged-in customer
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    //  Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    //  Find the order and verify ownership
    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    });

    //  Check whether the order exists
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    //  Return order details
    return res.status(200).json({
      success: true,
      message: "Order retrieved successfully.",
      order,
    });
  } catch (error) {
    console.error("Get order by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order.",
    });
  }
};

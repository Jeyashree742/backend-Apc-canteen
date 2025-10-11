// backend/models/Order.js
import mongoose from "mongoose";

/* -------------------- ORDER SCHEMA -------------------- */
const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    email: { type: String, required: true },

    items: {
      type: [
        {
          _id: { type: String, required: true },
          name: { type: String, required: true },
          price: { type: Number, required: true },
          quantity: { type: Number, required: true, default: 1 }, // default quantity 1
        },
      ],
      required: true,
      default: [], // default empty array
      validate: {
        validator: (arr) => arr.length > 0,
        message: "Order must contain at least one item",
      },
    },

    total: { type: Number, required: true, default: 0 }, // default total 0
    paymentMethod: { type: String, default: "Cash on Delivery" }, // optional

    // ✅ Added this new field safely
    orderType: { type: String, default: "Not Specified" },

    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

/* -------------------- ORDER MODEL -------------------- */
// ✅ Keep existing model if already defined
const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;

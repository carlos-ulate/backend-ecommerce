import mongoose from "mongoose"
const { Schema } = mongoose

const orderSchema = new Schema({
    total: {
        type: Number,
        required: true
    },
    products: [
        {
            product: {
                type: Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },
            price: {
                type: Number,
                required: true,
                min: 0
            },
            quantity: {
                type: Number,
                min: 1,
                required: true
            }
        }
    ],
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "inprogress", "completed", "delivered", "shipped", "cancelled"],
        default: "pending"

    },
    paymentMethod: {
        type: String,
        required: true,
        enum: [
            "cash", "card", "transfer", "onvo"
        ]
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending"
    },
    onvoSessionId: {
        type: String
    },
    onvoPaymentIntentId: {
        type: String
    },
    paidAt: {
        type: Date
    },


}, { timestamps: true })

export default mongoose.model("Order", orderSchema)
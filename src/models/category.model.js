import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        unique: true,
        index: true,
        trim: true,
        minLength: 2,
        maxLength: 100,
    },
    description: {
        type: String,
        trim: true,
        maxLength: 500
    },
    active: {
        type: Boolean,
        default: true,
    }


}, { timestamps: true })

export default mongoose.model("Category", categorySchema)
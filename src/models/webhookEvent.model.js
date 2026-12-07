import mongoose from "mongoose"
const { Schema } = mongoose

// Guarda cada evento recibido de ONVO para procesarlo una sola vez (idempotencia)
const webhookEventSchema = new Schema({
    onvoEventId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    type: {
        type: String,
        required: true
    },
    payload: {
        type: Schema.Types.Mixed
    },
    processedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true })

export default mongoose.model("WebhookEvent", webhookEventSchema)

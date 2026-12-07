import Order from "../models/order.model.js"
import Product from "../models/product.model.js"
import User from "../models/user.model.js"
import WebhookEvent from "../models/webhookEvent.model.js"
import { createCheckoutSession, getPaymentReturnUrl, retrieveCheckoutSession, verifyOnvoSignature } from "../services/onvo.service.js"

const CURRENCY = "USD"

// Formato firmado nuevo usa guion bajo; el anterior usa guion
const SUCCEEDED_EVENTS = new Set([
    "checkout_session.succeeded",
    "checkout-session.succeeded",
    "payment_intent.succeeded",
    "payment-intent.succeeded"
])

const FAILED_EVENTS = new Set([
    "checkout_session.failed",
    "checkout-session.failed",
    "payment_intent.failed",
    "payment-intent.failed",
    "payment_intent.canceled",
    "payment-intent.canceled"
])

// Crea la sesion de Checkout de ONVO para un pedido pendiente del usuario
export async function createCheckout(req, res) {
    try {
        const { id } = req.params

        const order = await Order.findById(id).populate("products.product")

        if (!order) {
            return res.status(404).send({
                success: false,
                message: "Pedido no encontrado"
            })
        }

        const isOwner = String(order.user) === String(req.user._id)

        if (!isOwner) {
            return res.status(403).send({
                success: false,
                message: "No tiene permiso para pagar este pedido"
            })
        }

        if (order.paymentStatus === "paid") {
            return res.status(400).send({
                success: false,
                message: "El pedido ya fue pagado"
            })
        }

        if (order.status === "cancelled") {
            return res.status(400).send({
                success: false,
                message: "El pedido esta cancelado"
            })
        }

        const lineItems = order.products.map((item) => ({
            quantity: item.quantity,
            unitAmount: Math.round(item.price * 100),
            currency: CURRENCY,
            description: item.product?.name || "Producto"
        }))

        const user = await User.findById(order.user)

        const backendUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get("host")}`
        const returnUrl = `${backendUrl}/api/payments/return/${order._id}`

        const session = await createCheckoutSession({
            lineItems,
            customerEmail: user?.email,
            orderId: order._id,
            returnUrl
        })

        order.onvoSessionId = session.id
        await order.save()

        return res.status(200).send({
            success: true,
            message: "Sesion de pago creada correctamente",
            url: session.url
        })

    } catch (error) {
        console.log(error)

        if (error.name === "CastError") {
            return res.status(400).send({
                success: false,
                message: "Id invalido"
            })
        }

        return res.status(500).send({
            success: false,
            message: "Error al crear la sesion de pago"
        })
    }
}

// Redirige al frontend con el estado correcto del pago (fallback por si no llega el webhook)
export async function handlePaymentReturn(req, res) {
    try {
        const { id } = req.params

        const order = await Order.findById(id)

        if (!order) {
            return res.redirect(getPaymentReturnUrl(id, "failure"))
        }

        let status = "pending"

        if (order.paymentStatus === "paid") {
            status = "success"
        } else if (order.paymentStatus === "failed") {
            status = "failure"
        } else if (order.onvoSessionId) {
            try {
                const session = await retrieveCheckoutSession(order.onvoSessionId)
                const sessionStatus = session?.status
                const paymentStatus = session?.paymentStatus

                if (paymentStatus === "paid" || sessionStatus === "complete" || sessionStatus === "succeeded") {
                    status = "success"
                } else if (sessionStatus === "expired" || sessionStatus === "canceled" || sessionStatus === "failed") {
                    status = "failure"
                }
            } catch (error) {
                console.log("No se pudo consultar la sesion de ONVO al regresar", error)
            }
        }

        // Si el comprador cancelo el checkout y no hay pago, mostramos failure
        if (status === "pending" && req.query.canceled) {
            status = "failure"
        }

        return res.redirect(getPaymentReturnUrl(id, status))
    } catch (error) {
        console.log(error)
        return res.redirect(getPaymentReturnUrl(req.params.id, "failure"))
    }
}

// Recibe los webhooks firmados de ONVO
export async function handleOnvoWebhook(req, res) {
    const signature = req.get("X-Onvo-Signature") || ""

    if (!Buffer.isBuffer(req.body) || !verifyOnvoSignature(req.body, signature)) {
        return res.sendStatus(400)
    }

    let event
    try {
        event = JSON.parse(req.body.toString("utf8"))
    } catch {
        return res.sendStatus(400)
    }

    if (!event?.id) {
        return res.sendStatus(400)
    }

    // Respondemos 2xx rapido y procesamos en segundo plano
    res.sendStatus(200)

    try {
        await processOnvoEvent(event)
    } catch (error) {
        console.log("Error procesando webhook de ONVO", error)
    }
}

async function processOnvoEvent(event) {
    const eventId = event.id

    const existing = await WebhookEvent.findOne({ onvoEventId: eventId })

    if (existing?.processedAt) {
        return
    }

    let record = existing
    if (!record) {
        try {
            record = await WebhookEvent.create({
                onvoEventId: eventId,
                type: event.type,
                payload: event
            })
        } catch (error) {
            // Otro intento concurrente ya lo guardo
            if (error.code === 11000) {
                return
            }
            throw error
        }
    }

    const type = event.type || ""
    const data = event?.data?.object || event?.data || {}

    if (SUCCEEDED_EVENTS.has(type)) {
        await markOrderPaid(data, type)
    } else if (FAILED_EVENTS.has(type)) {
        await markOrderFailed(data, type)
    }

    record.processedAt = new Date()
    await record.save()
}

function getOrderId(data) {
    return data?.metadata?.orderId || data?.clientReferenceId || null
}

async function markOrderPaid(data, type) {
    const orderId = getOrderId(data)

    if (!orderId) {
        console.log("Webhook de ONVO sin orderId en metadata", data)
        return
    }

    const order = await Order.findById(orderId)

    if (!order) {
        console.log(`Pedido no encontrado para el webhook: ${orderId}`)
        return
    }

    if (order.paymentStatus === "paid") {
        return
    }

    order.paymentStatus = "paid"
    order.paidAt = new Date()

    if (type.startsWith("checkout_session") || type.startsWith("checkout-session")) {
        if (data.id) order.onvoSessionId = data.id
        if (data.paymentIntentId) order.onvoPaymentIntentId = data.paymentIntentId
    } else if (data.id) {
        order.onvoPaymentIntentId = data.id
    }

    if (order.status === "pending") {
        order.status = "inprogress"
    }

    await order.save()
}

async function markOrderFailed(data, type) {
    const orderId = getOrderId(data)

    if (!orderId) {
        console.log("Webhook de ONVO sin orderId en metadata", data)
        return
    }

    const order = await Order.findById(orderId)

    if (!order) {
        console.log(`Pedido no encontrado para el webhook: ${orderId}`)
        return
    }

    if (order.paymentStatus === "paid" || order.paymentStatus === "failed") {
        return
    }

    order.paymentStatus = "failed"

    if (type.startsWith("checkout_session") || type.startsWith("checkout-session")) {
        if (data.paymentIntentId) order.onvoPaymentIntentId = data.paymentIntentId
    } else if (data.id) {
        order.onvoPaymentIntentId = data.id
    }

    // Restauramos el stock solo si la orden no habia sido cancelada ya
    if (order.status !== "cancelled") {
        for (const item of order.products) {
            await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
        }
        order.status = "cancelled"
    }

    await order.save()
}

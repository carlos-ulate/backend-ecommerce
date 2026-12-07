import { createHmac, timingSafeEqual } from "node:crypto"

function getApiUrl() {
    return process.env.ONVO_API_URL || "https://api.onvopay.com"
}

function getSecretKey() {
    const key = process.env.ONVO_SECRET_KEY
    if (!key) {
        throw new Error("ONVO_SECRET_KEY no esta definida")
    }
    return key
}

function getFrontendUrl() {
    return (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "")
}

export function getPaymentReturnUrl(orderId, status) {
    const base = getFrontendUrl()
    return `${base}/payment/${status}?orderId=${orderId}`
}

// Crea una sesion de Checkout hospedado de ONVO para un pedido
export async function createCheckoutSession({ lineItems, customerEmail, orderId, returnUrl }) {
    const body = {
        lineItems,
        metadata: { orderId: String(orderId) }
    }

    if (customerEmail) body.customerEmail = customerEmail

    // Preferimos volver por nuestro backend para resolver el estado real (success/pending/failure)
    const successUrl = returnUrl || process.env.FRONTEND_SUCCESS_URL || getPaymentReturnUrl(orderId, "success")
    const cancelUrl = returnUrl
        ? `${returnUrl}?canceled=1`
        : (process.env.FRONTEND_CANCEL_URL || getPaymentReturnUrl(orderId, "failure"))

    body.redirectUrl = successUrl
    body.cancelUrl = cancelUrl

    const response = await fetch(`${getApiUrl()}/v1/checkout/sessions/one-time-link`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${getSecretKey()}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        const message = data?.message || data?.code || `ONVO respondio con estado ${response.status}`
        throw new Error(`No se pudo crear la sesion de Checkout: ${message}`)
    }

    return { id: data.id, url: data.url, raw: data }
}

// Obtiene una sesion de Checkout (util para reconciliar si no llega el webhook)
export async function retrieveCheckoutSession(sessionId) {
    const response = await fetch(`${getApiUrl()}/v1/checkout/sessions/one-time-link/${sessionId}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${getSecretKey()}`
        }
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        const message = data?.message || data?.code || `ONVO respondio con estado ${response.status}`
        throw new Error(`No se pudo obtener la sesion de Checkout: ${message}`)
    }

    return data
}

// Verifica la firma X-Onvo-Signature (formato t=...,v1=...)
export function verifyOnvoSignature(
    rawBody,
    signatureHeader,
    secret = process.env.ONVO_WEBHOOK_SECRET,
    now = Date.now()
) {
    if (!rawBody || !signatureHeader || !secret) {
        return false
    }

    const parts = signatureHeader
        .split(",")
        .map((part) => part.trim().split("=", 2))

    const timestamp = Number(parts.find(([key]) => key === "t")?.[1])
    const signatures = parts
        .filter(([key]) => key === "v1")
        .map(([, value]) => value)

    if (!Number.isSafeInteger(timestamp) || Math.abs(Math.floor(now / 1000) - timestamp) > 300) {
        return false
    }

    const expected = createHmac("sha256", secret)
        .update(`${timestamp}.`)
        .update(rawBody)
        .digest()

    return signatures.some((candidate) => {
        if (!/^[0-9a-f]{64}$/i.test(candidate)) return false
        const received = Buffer.from(candidate, "hex")
        return received.length === expected.length && timingSafeEqual(received, expected)
    })
}

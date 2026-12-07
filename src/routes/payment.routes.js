import { Router } from "express"
import { createCheckout, handlePaymentReturn } from "../controllers/payment.controller.js"
import { authenticate } from "../middleware/auth.js"

const router = Router()

// Crea la sesion de Checkout hospedado de ONVO para un pedido (usuario autenticado)
router.post("/orders/:id/pay", authenticate, createCheckout)

// Redireccion de retorno desde ONVO hacia el frontend con el estado del pago
router.get("/payments/return/:id", handlePaymentReturn)

export default router

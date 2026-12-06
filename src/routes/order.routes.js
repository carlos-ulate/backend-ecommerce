import { Router } from "express";
import { createOrder, updateOrderStatus, getOrderById, getOrders, deleteOrder } from "../controllers/order.controller.js";
import { authenticate, isAdmin } from "../middleware/auth.js";

const router = Router()

//crear pedido (ususario autenticado)
router.post("/orders", authenticate, createOrder)

//Mostrar pedidos, admmin muestra todos, usuarios solo los suyos 
router.get("/orders", authenticate, getOrders)

//Obtener pedido por el ID

router.get("/orders/:id", authenticate, getOrderById)

//Actualizar productos, el admin pued actualizar a cualquier estado,  dueñ solo a cancelled
router.patch("/orders/:id/status", authenticate, updateOrderStatus)

//Eliminar pedidos, solo el admin lo puede hacer 
router.delete("/orders/:id", authenticate, isAdmin, deleteOrder)

export default router
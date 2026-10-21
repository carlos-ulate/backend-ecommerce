import { Router } from "express";
import { getProducts, createProduct, deleteProduct, getProductById, updateProduct } from "../controllers/product.controller.js";

const router = Router()

//obtener todos los products
router.get('/products', getProducts)

// obtener producto especifico por su ID
router.get("/products/:id",  getProductById)

//Crear un nuevo producto 
router.post("/products", createProduct)

//actualizar un producto en especifico por su ID
router.put("/products/:id", updateProduct)

//Eliminar un producto especifico por su ID
router.delete("/products/:id", deleteProduct)


export default router
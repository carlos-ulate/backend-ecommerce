import { Router } from "express";
import { getProducts, createProduct, deleteProduct, getProductById, updateProduct } from "../controllers/product.controller.js";

import { authenticate, isAdmin } from "../middleware/auth.js";
import upload from "../middleware/upload.js";
 

const router = Router()

//obtener todos los products
// #Vamos a proteger la lectura de productos solo para usuarios autenticados 

router.get('/products', getProducts)

// obtener producto especifico por su ID
router.get("/products/:id", getProductById)

//Crear un nuevo producto 
router.post("/products", authenticate, isAdmin, upload,  createProduct)

//actualizar un producto en especifico por su ID
router.put("/products/:id", authenticate, isAdmin, upload, updateProduct)

//Eliminar un producto especifico por su ID
router.delete("/products/:id", authenticate, isAdmin, upload, deleteProduct)


export default router
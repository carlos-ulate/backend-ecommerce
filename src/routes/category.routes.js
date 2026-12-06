import { Router  } from "express";
import { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from "../controllers/category.controller.js";
import { authenticate, isAdmin } from "../middleware/auth.js";

const router = Router()

//obtenemos las categorias 
router.get("/categories", getCategories)

//obtenemos la categoria por ID 
router.get("/categories/:id", getCategoryById)

// Ruta para crear la categoria, solo admin crea 
router.post("/categories", authenticate, isAdmin, createCategory)

//ruta para actualizar, tambien solo admin 
router.put("/categories/:id", authenticate, isAdmin, updateCategory)

//ruta para eliminar categoria, igual solo admin 
router.delete("/categories/:id", authenticate, isAdmin, deleteCategory)

export default router
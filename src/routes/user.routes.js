import { Router } from "express";
import { createUser, deleteUserById, getUserById, login, updateUserById, getAllUsers } from "../controllers/user.controller.js";
import { authenticate, isAdmin } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = Router()

// Crear usuario(Register)
router.post("/users", upload, createUser)
//Login
router.post("/users/login", login)

// Obtener usuario por ID
router.get("/users/:id", authenticate, getUserById)

// Actualizar usuario por ID
router.put("/users/:id", authenticate, isAdmin, upload, updateUserById)

// Borrar usuario por ID
router.delete("/users/:id", authenticate, isAdmin, deleteUserById)

// Obtener todos los usuarios 
router.get("/users", authenticate, getAllUsers)

//TODO - authentication -login




// logout


export default router
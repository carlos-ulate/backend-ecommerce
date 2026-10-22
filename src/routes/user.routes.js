import { Router } from "express";
import { createUser } from "../controllers/user.controller.js";

const router = Router()

// Crear usuario(Register)
router.post("/users", createUser)
//Login
//TODO - authentication -login


// Borrar usuario por ID
// Actualizar usuario por ID
// Obtener usuario por ID
// Obtener todos los usuarios 
// logout


export default router
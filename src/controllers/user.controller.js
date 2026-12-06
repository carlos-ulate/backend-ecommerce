import User from "../models/user.model.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { v2 as cloudinary } from "cloudinary"

const SALT_ROUNDS = 10

//clave secreta para firmar los tokens JWT - SECRET - SEMILLA - SEED



async function createUser(req, res) {


    try {
        const imageUrl = req.file ? await uploadUserImage(req) : undefined

        const { name, lastName, password, email, image, zipCode, address, role, bornDate } = req.body

        if (!name || !email || !password) {
            return res.status(400).send({
                success: false,
                message: "Faltan campos obligatorios"
            })
        }

        const passwHashed = await bcrypt.hash(password, SALT_ROUNDS)
        const newUser = await User.create({
            name,
            lastName,
            password: passwHashed,
            role: role?.toLowerCase(),
            email,
            address,
            zipCode,
            bornDate,
            image: imageUrl || image
        });

        newUser.password = undefined

        return res.status(201).send({
            success: true,
            message: "Usuario creado correctamente",
            user: newUser
        })

    } catch (error) {

        console.log(error)
        if (error.code === 11000) {
            return res.status(400).send({
                success: false,
                message: "El email ya está registrado"
            })
        }
        if (error.name === "ValidationError") {
            return res.status(400).send({
                success: false,
                message: error.message
            })
        }
        return res.status(500).send({
            success: false,
            message: "Error al crear el usuario"
        })
    }








}


async function login(req, res) {

    try {
        console.log(req.body)
        //necesitamos obtener el email y la contraseña del body que envia el cliente 
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).send({
                success: false,
                message: "Faltan campos obligatorios"
            })
        }

        //buscar el usuario en  la base de datos por su email
        const user = await User.findOne({ email });

        // si findOne no encuentra un usuario con ese email, me devuelve null y por lo tanto debemos manejar ese caso devolviendo un error 
        if (!user) {
            return res.status(400).send({
                success: false,
                message: "Credenciales incorrectas"
            })
        }

        // comparar la contrasña oproporcionada con la contraseña almacenada en la base de datos 
        const isValidPassword = await bcrypt.compare(password, user.password)

        if (!isValidPassword) {
            return res.status(400).send({
                success: false,
                message: "Credenciales incorrectas"
            })
        }

        user.password = undefined;
        // las  variables  se inyectan desde el archivo .env en el momento que se inicia la aplicacion y se cargan en process.env
        const SECRET = process.env.JWT_SECRET

        // para que la data original del ususario no pueda ser adulterada, nosotros vamos a crear un toker de autenticacion (JWT "Json web token")
        const token = jwt.sign(user.toObject(), SECRET, { expiresIn: "24h", algorithm: "HS256" })

        return res.send({
            success: true,
            message: "Login exitoso",
            user: user,
            token
        })
    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al hacer login"
        })
    }
}

async function getUserById(req, res) {
    //Obtener usuario por ID
    try {

        //req.user._id -> cual es el usuario actual autenticado


        const { id } = req.params

        const authUserId = req.user._id;

        if (id !== authUserId && req.user.role !== "admin") {
            return res.status(403).send({
                success: false,
                message: "No tiene permiso para acceder a este usuario"
            })
        }

        const user = await User.findById(id).select("-password")


        return res.status(200).send({
            success: true,
            message: "Usuario obtenido correctamente",
            user
        })

    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener usuario"
        })
    }

}

async function updateUserById(req, res) {



    try {

        const imageUrl = req.file ? await uploadUserImage(req) : undefined

        const updateData = { ...req.body }

        if (imageUrl) updateData.image = imageUrl;
        if (updateData.role) updateData.role = updateData.role.toLowerCase()
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, SALT_ROUNDS)
        } else {
            delete updateData.password
        }
        delete updateData.createdAt
        delete updateData.updatedAt

        const { id } = req.params

        const authUserId = req.user._id;

        if (id !== authUserId && req.user.role !== "admin") {
            return res.status(403).send({
                success: false,
                message: "No tiene permiso para acceder a este usuario"
            })
        }

        const user = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).select("-password")

        return res.status(200).send({
            success: true,
            message: "Usuario actualizado correctamente",
            user
        })

    } catch (error) {
        console.log(error)
        if (error.code === 11000) {
            return res.status(400).send({
                success: false,
                message: "El email ya está registrado"
            })
        }
        if (error.name === "ValidationError") {
            return res.status(400).send({
                success: false,
                message: error.message
            })
        }
        return res.status(500).send({
            success: false,
            message: "Error al actualizar usuario"
        })
    }
}

async function deleteUserById(req, res) {
    try {

        const { id } = req.params

        const authUserId = req.user._id;

        if (id !== authUserId && req.user.role !== "admin") {
            return res.status(403).send({
                success: false,
                message: "No tiene permiso para acceder a este usuario"
            })
        }


        const user = await User.findByIdAndDelete(id)

        return res.status(200).send({
            success: true,
            message: "Usuario borrado correctamente",
            user
        })


    } catch (error) {

        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al borrar usuario"
        })

    }
}

async function getAllUsers(req, res) {
    try {

        if (req.user.role !== "admin") {
            return res.status(403).send({
                success: false,
                message: "No tiene permiso para acceder a este recurso"
            })

        }

        const users = await User.find().select("-password")

        return res.status(200).send({

            success: true,
            message: "Usuarios obtenidos correctamente",
            users
        }

        )

    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener usuarios"
        })
    }
}

async function uploadUserImage(req) {
    const file = req.file

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_KEY,
        api_secret: process.env.CLOUDINARY_SECRET
    })

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(

            {
                folder: "ecommerce-users",

            }

            ,
            function (error, result) {

                if (error) {
                    return reject(error)
                }

                return resolve(result.secure_url)
            })
        stream.end(file.buffer);
    })
}
export { createUser, login, getUserById, updateUserById, deleteUserById, getAllUsers }
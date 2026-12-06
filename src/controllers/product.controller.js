import Product from "../models/product.model.js"
import { v2 as cloudinary } from "cloudinary"
// const { CLOUDINARY_SECRET, CLOUDINARY_CLOUD_NAME, CLOUDINARY_KEY } =   process.env


//Funcion para obtener todos los productos
export async function getProducts(req, res) {
    //  TODO: Implementar filtros, ordenamientso y paginas

    try {
        //obtener todos los productos desde la base de datos

        const productos = await Product.find().populate("category")

        return res.status(200).send({
            productos
        })

    }
    catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener los productos"
        }
        )


    }

}

export async function getProductById(req, res) {

    try {

        // Primero que debemos obtener el Id del producto que la persona que hace la solicitud esta buscando 
        const id = req.params.id;

        const product = await Product.findById(id).populate("category")


        if (!product) {
            return res.status(404).send({
                success: false,
                message: "Producto no encontrado"
            })
        }
        console.log(req.params.id)
        return res.send({
            success: true,
            product,
            message: "Producto Obtenido correctamente "
        })

    }


    catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener los productos"
        }
        )

    }
}


export async function createProduct(req, res) {
    try {
        const imageUrl = req.file ? await uploadProductImage(req, res) : undefined
        if (!req.body.category || req.body.category === "undefined") {
            delete req.body.category
        }
        //req.body.createdAt = '2020-01-01T00:00:00.00Z'
        req.body.createdAt = undefined

        //Aqui normalmente se recibiran los datos del producto desde req.body
        // const producto = req.body

        const nuevoProducto = Product({
            ...req.body,
            image: imageUrl
        });

        console.log(nuevoProducto)

        //Guardar el nuevo producto en la base de datos
        await nuevoProducto.save()

        //! SIEMPRE:  Hay que devolver una respuesta al cliente.  

        return res.status(201).send({
            success: true,
            product: nuevoProducto,
            message: "Producto  creado correctamente"
        })


    } catch (error) {
        console.log(error) // Hacemos console.log  para depurar el codigo


        if (error.name === 'ValidationError') {
            return res.status(400).send({
                success: false,
                message: "Error de validacion"
            })

        }

        return res.status(500).send({
            success: false,
            message: "Error al crear el producto"
        }) // Al usuario le dejamos un mensaje generico, sin exponer detalles internos

    }




}

export async function updateProduct(req, res) {
    try {
        // Primero obtenemos el id del producto  desde los parametros de la URL 
        const id = req.params.id;
        if (!req.body.category || req.body.category === "undefined") {
            delete req.body.category
        }
        // Actualizar el producto
        const updatedProduct = await Product.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
        console.log(updatedProduct)
        //a. El producto exista y se actualice
        //b. El producto no exista y se devueva un error 404

        // Dar una respuesta
        if (!updatedProduct) {
            return res.status(404).send({
                success: false,
                message: " Producto no encontrado"
            })
        }

        return res.status(200).send({
            success: true,
            product: updatedProduct,
            message: "Producto actualizado correctamente "

        })

    } catch (error) {
        console.log(error)
        return res.status(400).send({
            success: false,
            message: "Error al actualizar el producto"
        })
    }
}


export async function deleteProduct(req, res) {
    try {

        const id = req.params.id

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).send({
                success: false,
                message: "producto no encontrado"
            })
        }

        return res.status(200).send({
            success: true,
            message: "Producto eliminado correctamente"
        })




    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al eliminar el producto "
        })

    }




}

async function uploadProductImage(req) {
    const file = req.file

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_KEY,
        api_secret: process.env.CLOUDINARY_SECRET
    })

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(

            {
                folder: "ecommerce",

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







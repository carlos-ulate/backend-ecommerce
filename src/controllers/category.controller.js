import Category from "../models/category.model.js"
import Product from "../models/product.model.js"

export async function getCategories(req, res) {
    try {

        const filter = req.query.active ? { active: req.query.active === "true" } : {}
        const categories = await Category.find(filter).sort({ name: 1 })

        return res.status(200).send({
            success: true
            , categories
        })

    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener las categorias"
        })

    }
}

export async function getCategoryById(req, res) {

    try {
        const { id } = req.params
        const category = await Category.findById(id)
        if (!category) {
            return res.status(404).send({
                success: false,
                message: "No se puedo encontrar la categoría "
            })
        }
        return res.status(200).send({
            success: true,
            category
        })



    } catch (error) {
        console.log(error)
        if (error.name === "CastError") {
            return res.status(400).send({
                success: false,
                message: "Id invalido"
            })
        }

        return res.status(500).send({
            success: false,
            message: "No se pudo obtener la categoría"
        })

    }
}

export async function createCategory(req, res) {

    try {
        const { name, description, active } = req.body

        const category = await Category.create({ name, description, active })
        return res.status(201).send({
            success: true,
            message: "Categoria creada correctamente",
            category
        })

    } catch (error) {
        console.log(error)
        if (error.code === 11000) {
            return res.status(400).send({
                success: false,
                message: "La categoría ya existe"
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
            message: "Error al crear la categoría"
        })
    }
}

export async function updateCategory(req, res) {


    try {
        const { id } = req.params
        const updateData = { ...req.body }
        delete updateData.createdAt
        delete updateData.updatedAt

        const category = await Category.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })

        if (!category) {
            return res.status(404).send({
                success: false,
                message: "Categoría no encontrada"
            })

        }

        return res.status(200).send({
            success: true,
            message: "Categoría actualizada correctamente"
        })

    } catch (error) {
        console.log(error)

        if (error.code === 11000) {
            return res.status(400).send({
                success: false,
                message: "La categoría ya existe"
            })

        }
        if (error.name === "ValidationError"){
            return res.status(400).send({
                success: false,
                message: error.message
            })
        }

        if(error.name === "CastError"){
            return res.status(400).send({
                success: false, 
                message: "Id invalido "
            })
        }

            return res.status(500).send({
                success: false,
                message: "No se pudo actualizar la categoría"
            })

    }
}

export async function deleteCategory(req, res) {
    try {
        const { id } = req.params
        const productsCount = await Product.countDocuments({ category: id })

        if (productsCount > 0) {
            return res.status(400).send({
                success: false,
                message: `No se puede eliminar: hay ${productsCount} producto(s) con esta  categoría`
            })
        }
        const category = await Category.findByIdAndDelete(id)
        if (!category) {
            return res.status(404).send({
                success: false,
                message: "No se encontro la categoría"
            })
        }
        return res.status(200).send({
            success: true,
            message: "Categoría eliminada correctamente"
        })






    } catch (error) {
        console.log(error)
        if (error.name === "CastError") {
            return res.status(400).send({
                success: false,
                message: "Id invalido"
            })
        }

        return res.status(500).send({
            success: false,
            message: "No se pudo eliminar la categoría"
        })

    }
}
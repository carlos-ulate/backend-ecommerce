import Order from "../models/order.model.js";
import Product from "../models/product.model.js";

const VALID_STATUSES = ["pending", "inprogress", "completed", "delivered", "shipped", "cancelled"]

export async function createOrder(req, res) {

    try {
        const userId = req.user._id
        const { products, paymentMethod } = req.body

        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).send({
                success: false,
                message: "El pedido debe tener al menos un producto"
            })
        }
        if (!paymentMethod) {
            return res.status(400).send({
                success: false,
                message: "El método de pago es obligatorio"
            })
        }

        //se arma el pedido, validando stock y calculando el total de la compra 
        const orderProducts = []
        let total = 0

        for (const item of products) {
            const { product: productId, quantity } = item
            if (!productId || !quantity || quantity < 1) {
                return res.status(400).send({
                    success: false,
                    message: "El producto necesita un Id y la cantidad debe ser al menos 1"
                })
            }




            const product = await Product.findById(productId)
            if (!product) {
                return res.status(404).send({
                    success: false,
                    message: `Producto no encontrado: ${productId}`
                })
            }
            if (product.stock < quantity) {
                return res.status(400).send({
                    success: false,
                    message: `Stock insuficiente para: ${product.name}`
                })
            }

            orderProducts.push({
                product: product._id,
                price: product.price,
                quantity
            })
            total += product.price * quantity
        }
        // linea para descontar el stock
        for (const item of orderProducts) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity }
            })
        }

        //Aca creamos el pedido/orden
        const order = await Order.create({
            user: userId,
            products: orderProducts,
            total,
            paymentMethod,
            status: "pending"
        })

        return res.status(201).send({
            success: true,
            message: "Pedido creado correctamente",
            order
        })

    } catch (error) {
        console.log(error)
        if (error.name === "ValidationError") {
            return res.status(400).send({
                success: false,
                message: error.message
            })

        }
        if (error.name === "CastError") {
            return res.status(400).send({
                success: false,
                message: "Id invalido"
            })
        }

        return res.status(500).send({
            success: false,
            message: "Error al crear el pedido "

        })


    }
}

export async function getOrders(req, res) {
    try {
        const filter = req.user.role === "admin" ? {} : { user: req.user._id }

        if (req.query.status) filter.status = req.query.status

        const orders = await Order.find(filter).populate("products.product").populate("user", "-password").sort({ createdAt: -1 })

        return res.status(200).send({
            success: true,
            message: "Pedidos obtenidos correctamente",
            orders
        })



    } catch (error) {
        console.log(error)
        return res.status(500).send({
            success: false,
            message: "Error al obtener los pedidos "
        })
    }

}

export async function getOrderById(req, res) {
    try {

        const { id } = req.params

        const order = await Order.findById(id).populate("products.product").populate("user", "-password")

        if (!order) {
            return res.status(400).send({
                success: false,
                message: "Pedido no encontrado"
            })
        }

        const isOwner = String(order.user._id) === String(req.user._id)

        const isAdmin = req.user.role === "admin"

        if (!isOwner && !isAdmin) {
            return res.status(403).send({
                success: false,
                message: "No tiene permiso para ver este pedido"
            })
        }

        return res.status(200).send({
            success: true,
            message: "Pedido obtenido correctamente",
            order
        })

    } catch (error) {
        console.log(error)
        if (error.name === "CastError") {
            return res.status(400).send({
                success: false,
                message: "Id invalido "
            })
        }
        return res.status(500).send({
            success: false,
            message: " Error al obtener el pedido "
        })
    }
}

export async function updateOrderStatus(req, res) {
    // Aca nos aseguramos que solo el Admin pueda cambiar el status de la orden y que el dueño (perfil iniciado) solo pueda cambiar de pending a cancelado 

    try {
        const { id } = req.params
        const { status } = req.body

        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).send({
                success: false,
                message: "Estado de la orden invalido"
            })
        }

        const order = await Order.findById(id)
        if(!order){
            return res.status(404).send({
                success: false, 
                message:"Pedido no encontrado"
            })
        }

        const isAdmin = req.user.role === "admin"
        const isOwner = String(order.user) === String(req.user._id)

        if (!isAdmin) {
            if (!isOwner || order.status !== "pending" || status !== "cancelled") {
                return res.status(403).send({
                    success: false, message: "No tiene los permisos para cambiar este pedido"
                })
            }
        }

        // Si el pedido se cancela, regresamos el stock 
        if (status === "cancelled" && order.status !== "cancelled") {
            for (const item of order.products) {
                await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
            }
        }

        order.status = status
        await order.save()
        return res.status(200).send({
            success: true, message: "Estado del pedido actualizado",
            order
        })

    } catch (error) {
        console.log(error)
        if(error.name === "CastError"){
            return res.status(400).send({
                success: false,
                message:"Id invalido"
            })
        }
        return res.status(500).send({
            success: false, 
            message: "Error al actualizar el pedido"
        })
    }

}

export async function deleteOrder(req, res){


    try {
    
     const { id} = req.params
     
     const order = await Order.findByIdAndDelete(id)

     if(!order){
        return res.status(400).send({
            success: false, 
            message: "Pedido no encontrado "
        })
     }

     return res.status(200).send({
        success: true, 
        message: "Pedido eliminado correctamente"
     })

    } catch (error) {
        console.log(error)
        if(error.name === "CastError"){
            return res.status(400).send({
                success: false, 
                message: "Id invalido"
            })
        }
        return res.status(500).send({
            success: false,
            message:"Error al eliminar el pedido "
        })
    }
}
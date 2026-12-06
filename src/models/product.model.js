//En el modelo vamos a definir la estructura de los documentos de products en la base de datos


import mongoose from "mongoose";



const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        minLength: 3,
        maxLength: 100,
        trim: true,
        
    },
    price: {
        type: Number,
        required: true,
        min: 0,

    },
    description: {
        type: String,
        required: true,
        minLength: 4,
        maxLength: 1000,
        trim: true,
    },

    stock: {
        type: Number,
        min: 0,
        default: 0,

    },
    image: {
        type: String,
        trim: true,
    },

    category:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
    }
    // createdAt:{
    //     type: Date,
    //     default: Date.now  // Para que se registre automaticamente la fecha de creacion del producto hacemos uso de Date.now sin los parentesis ya que sino se ejecutaria inmediatamente y no al crear cada producto
    // }


}, {timestamps: true})

//El modelo nos va a permitir vincularnos con nuestra coleccion de productos de base de datos 
const Product = mongoose.model("Product", productSchema)
//Dentro de  nuestra db al definir este modelo, se creara una coleccion llamada "products" (plural de "Product") si no existe 

export default Product;
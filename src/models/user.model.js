import mongoose from "mongoose";
const { Schema, model } = mongoose

const userSchema = new Schema({


    name: {
        type: String,
        required: true,
        trim: true,
        minLength: 2,
        maxLength: 100
    },

    email: {
        type: String,
        unique: true, //  Garantiza que no haya dos usuarios con el mismo mail 
        index: true, //  El indice nos sirve para mejorar la velodicad de las consultas por email
        required: true,
        minLength: 2,
        maxLength: 150,
        trim: true,
        lowercase: true,
        match: [/^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/, "Por favor ingresa un email válido"]
    },

    password: {
        type: String,
        required: true,
        minLength: 4,
        

    },

    role: {
        type: String,
        default: "user",
        enum: ["user", "client", "admin", "god"],
    },

    bornDate: {
        type: Date,
        // required: true,


        validate: {
            validator: function (valorEnviado) {
                if (!valorEnviado) return true;
                return valorEnviado < new Date();
            },
            message: "La fecha de nacimiento debe ser menor a la fecha actual "
        }
    },

    image: {
        type: String

    }

}, { timestamps: true })


const User = model ("User", userSchema )

export default User

// schema
/*
name
email
password
passwordConfirmation
role
bornDate
createdAt
updatedAt
image
*/
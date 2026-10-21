//importamos express framework
import dotenv from "dotenv"
dotenv.config();

import app from "./app.js"
import mongoose from "mongoose";
import dns from "dns"

dns.setServers(["8.8.8.8" , "8.8.4.4"])

const MONGODB_URI = process.env.MONGODB_URI;


 


const PORT = process.env.PORT || 3000; // http://localhost:3000

 





mongoose.connect(MONGODB_URI).then(() => {
    console.log("Conectados a MongoDB correctamente!");

    // Iniciar el servidor y poerlo a escuchar en el puerto especifico 
    app.listen(PORT, () => {
        console.log(`Server funcionando en puerto ${PORT}`);
    })

}).catch((error) => {
    console.log(error)
})


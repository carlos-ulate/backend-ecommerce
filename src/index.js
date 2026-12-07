//importamos express framework
import dotenv from "dotenv"
dotenv.config();

import app from "./app.js"
import mongoose from "mongoose";
import dns from "dns"

// Solo en desarrollo: algunos DNS locales no resuelven los registros SRV de Atlas.
// En produccion (Render) se usa el resolver del sistema.
if (process.env.NODE_ENV !== "production") {
    dns.setServers(["8.8.8.8", "8.8.4.4"])
}

const MONGODB_URI = process.env.MONGODB_URI;


 


const PORT = process.env.PORT || 3000; // http://localhost:3000

if (!process.env.FRONTEND_URL) {
    console.warn("FRONTEND_URL no esta definida: las redirecciones de pago usaran http://localhost:5173. Configurala con la URL publica del frontend.")
}

 





mongoose.connect(MONGODB_URI).then(() => {
    console.log("Conectados a MongoDB correctamente!");

    // Iniciar el servidor y poerlo a escuchar en el puerto especifico 
    app.listen(PORT, () => {
        console.log(`Server funcionando en puerto ${PORT}`);
    })

}).catch((error) => {
    console.log(error)
})


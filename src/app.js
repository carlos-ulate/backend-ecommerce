// en el archivo app se configura toda la aplicacion express y luego se exporta 

import express from "express";
import productRoutes from "./routes/product.routes.js"
import userRoutes from  "./routes/user.routes.js"
import cors from "cors"
import orderRoutes from "./routes/order.routes.js"
import categoryRoutes from "./routes/category.routes.js"
import paymentRoutes from "./routes/payment.routes.js"
import { handleOnvoWebhook } from "./controllers/payment.controller.js"

const app = express();

// Detras de un proxy (Render) para leer correctamente el protocolo https al construir URLs de retorno
app.set("trust proxy", 1)

//CORS
app.use( cors())

// Webhook de ONVO: debe recibir el body crudo ANTES de express.json() para validar la firma
app.post("/webhooks/onvo", express.raw({ type: "application/json" }), handleOnvoWebhook)

//Middleware para parsear el body de las solicitudes como JSON
app.use(  express.json() )

 

// Endpoints de la app bajo /api (el webhook de ONVO queda fuera, en /webhooks/onvo)
app.use("/api", [userRoutes, productRoutes, orderRoutes, categoryRoutes, paymentRoutes])


export default app;

// en el archivo app se configura toda la aplicacion express y luego se exporta 

import express from "express";
import productRoutes from "./routes/product.routes.js"
import userRoutes from  "./routes/user.routes.js"

const app = express();

//Middleware para parsear el body de las solicitudes como JSON
app.use(  express.json() )

app.use(productRoutes); // Endpoints para las rutas de productos

app.use(userRoutes)
 
export default app;
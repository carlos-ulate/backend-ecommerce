// en el archivo app se configura toda la aplicacion express y luego se exporta 

import express from "express";
import productRoutes from "./routes/product.routes.js"
import userRoutes from  "./routes/user.routes.js"
import cors from "cors"
import orderRoutes from "./routes/order.routes.js"
import categoryRoutes from "./routes/category.routes.js"

const app = express();

//CORS
app.use( cors())


//Middleware para parsear el body de las solicitudes como JSON
app.use(  express.json() )

 

app.use([userRoutes ,productRoutes, orderRoutes, categoryRoutes])// Endpoints para todas las rutas 


export default app;
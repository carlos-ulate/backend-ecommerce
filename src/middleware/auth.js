//Middleware de autenticacion para verificar el token JWT
//  Vamos a tener 2 funcionalidades principales: 
//1. Verificar que el usuario este autenticado mediante el token JWT
//2. Permitir el accesso a rutas de mayor privilegio solo si el usuario tiene los roles necesarios 
import jwt from "jsonwebtoken"

function authenticate(req, res, next) {

    const SECRET = process.env.JWT_SECRET;


    // Se recibe  en authot
    // const token = req.headers?.authorization?.split(" ")[1];
    const token = req.headers?.authorization

    if (!token) {
        //[401]Unauthorized: no token provided
        return res.status(401).send({

            message: "Token no proporcionado"

        })
    }

    try {
        // Verificamos el token y obtenemos el payload
        const payload = jwt.verify(token, SECRET)
        // Guardamos el payload en req.user para ver que este disponible en las siguientes funciones  (middlewares o controladores)
        req.user = payload
        // Continuamos con la ejecucion del siguiente middleware o controlador
        next()

    } catch (error) {
        console.log(error)

        return res.status(401).send({
            message: "Token invalido"
        })
    }


}


function isAdmin(req, res, next) {
    //En la funcion authenticate guardamos el payload del token en req.user

    const role = req.user?.role;

    if (role !== "admin") {

        return res.status(403).send({

            message: "Acceso denegado:  se requieren privilegios de administrador"
        })

    }
    return next()
}


export { authenticate, isAdmin }
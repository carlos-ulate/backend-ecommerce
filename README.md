# ecommerce-backend

## Descripción

**Ecommerce-backend** es la API REST de comercio electrónico desarrollada con Node.js, Express y MongoDB. El proyecto implementa una arquitectura modular organizada en controladores, modelos, rutas, middlewares y servicios para gestionar usuarios, categorías, productos, órdenes de compra y pagos.

Incluye autenticación y autorización mediante JWT con control de roles (`admin`), almacenamiento de imágenes en la nube con Cloudinary y la integración de **ONVO Pay** como pasarela de pago en entorno de pruebas, con confirmación de compras mediante webhooks firmados.

## Despliegue
El backend se encuentra desplegado en **Render**:

- **URL base:** https://backend-ecommerce-oca0.onrender.com

## Tecnologías utilizadas

- **Node.js + JavaScript (ESM):** entorno de ejecución con módulos ES (`"type": "module"`) y APIs nativas (`fetch`, `node:crypto`, `node:dns`, `Buffer`).
- **Express 5:** framework para el servidor HTTP, manejo de rutas, `express.json()`, `express.raw()` para webhooks y `CORS`.
- **MongoDB Atlas + Mongoose:** base de datos NoSQL, modelado de esquemas, relaciones (`populate`) e índice único para idempotencia de webhooks.
- **JWT + bcrypt:** encriptación de contraseñas y autenticación basada en tokens (`HS256`, 24 h) con middleware de roles.
- **Multer + Cloudinary:** carga en memoria de imágenes (límite de 5 MB) y subida mediante streams a la nube.
- **ONVO Pay API:** generación de sesiones de pago único (`one-time-link`) y validación de webhooks (`X-Onvo-Signature` con `HMAC-SHA256`).
- **Herramientas de desarrollo y despliegue:** `dotenv`, `nodemon`, `ESLint`, `npm` y despliegue en **Render**.

## Módulos de la API

- **Usuarios (`user.routes.js`):** registro, inicio de sesión y gestión de usuarios.
- **Categorías (`category.routes.js`):** creación, consulta y administración de categorías.
- **Productos (`product.routes.js`):** gestión del catálogo de productos y carga de imágenes.
- **Órdenes (`order.routes.js`):** creación y seguimiento de órdenes de compra.
- **Pagos y Webhooks (`payment.routes.js`):**
  - **Checkout Session:** generación de enlaces de pago único en ONVO Pay con retorno (`success`, `pending`, `failure`).
  - **Webhook ONVO:** recepción y verificación de eventos para confirmar el pago (`payment-intent.succeeded`).

## Características principales

- Autenticación y autorización de usuarios con contraseñas encriptadas (`bcrypt`) y tokens JWT.
- Control de acceso por roles (`admin`) mediante middlewares personalizados.
- Gestión completa de productos, categorías y órdenes en MongoDB Atlas.
- Subida y validación de imágenes (máximo 5 MB) conectada con Cloudinary.
- Integración de pagos con ONVO Pay (modo prueba) y confirmación automática de órdenes al recibir `payment-intent.succeeded`.
- Seguridad e idempotencia en webhooks mediante verificación `HMAC-SHA256` (`timingSafeEqual`) y registro único en base de datos.

## Próximas mejoras

- Implementación de recuperación de contraseña por correo electrónico.
- Manejo de reembolsos y eventos adicionales de pago en entorno de producción.
 

## Instalación y uso

1. Clona el repositorio:

```bash
git clone [https://github.com/carlos-ulate/ecommerce-backend.git](https://github.com/carlos-ulate/ecommerce-backend.git)
```
2.Entra a la carpeta del proyecto:

 ```Bash
cd ecommerce-backend
```
3.Instala las dependencias:
```Bash
npm install
```
4.Inicia el servidor de desarrollo:
```Bash
npm run dev
```
## Autor
Carlos Ulate: [@carlos-ulate](https://github.com/carlos-ulate)




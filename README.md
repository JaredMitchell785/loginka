# LOGINKA v1.0 · Logística de almacén Inkaterra

Stack: **React + Vite + Tailwind** · **Node + Express** · **SQL Server + Prisma**

## Puesta en marcha

```bash
# 1) SQL Server (Express/Developer o Docker) con TCP/IP habilitado en el puerto 1433.
#    No hace falta crear la BD: Prisma crea "loginka" en la primera migración.
#    Docker: docker run -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD="TuClave#2026" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest

# 2) Backend
cd backend
cp .env.example .env          # completa DATABASE_URL (usuario/clave de SQL Server) y JWT_SECRET (>= 32 caracteres)
npm install                   # ejecuta prisma generate
npx prisma migrate dev --name init   # crea tablas (carpeta prisma/migrations)
npm run db:seed               # datos de prueba
npm run dev                   # http://localhost:4000

# 3) Frontend
cd ../frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

Usuarios de prueba (contraseña `Inkaterra2026*`):

| Rol | Correo |
|---|---|
| Almacenero | carlos.medina@inkaterra.pe |
| Coordinador de Logística | luis.paredes@inkaterra.pe |
| Administrador | claudia.mendoza@inkaterra.pe |
| Responsable de otro almacén | rosa.huaman@inkaterra.pe |

Flujo para probar: Almacenero registra OC → Coordinador la revisa → Administrador la aprueba → Almacenero registra la nota de entrada (sube el stock).
Rosa crea un requerimiento → Coordinador revisa → Administrador aprueba (correo simulado) → Almacenero genera la guía (transfiere el stock).

## 3.1 Frontend (`frontend/src`)
- **Estructura:** `api/` (Axios + servicios), `context/` (Auth, Toast), `components/` (ui, Layout, ProtectedRoute, AccionesDoc), `pages/` (una por pantalla), `lib/` (workflow, useFetch).
- **Estado:** Context API (sesión y notificaciones) + estado local con hooks; `useFetch` para datos del servidor.
- **APIs:** Axios con interceptores (adjunta JWT, cierra sesión ante 401).
- **Formularios:** React Hook Form + Zod (validación en cliente con mensajes por campo, listas dinámicas de productos).
- **Librerías:** React Router, Tailwind CSS 4, Axios, React Hook Form, Zod.
- **Rutas:** protegidas por sesión y por rol (`ProtectedRoute`); el menú lateral cambia según el rol.

## 3.2 Backend (`backend/src`)
- **Capas por módulo:** `routes → controller → service → repository` (en `modules/*`).
- **Dominio:** `domain/workflow.js` concentra las reglas del flujo Registrado → Revisado → Aprobado (sin depender de Express ni Prisma).
- **Prisma ORM** en los repositories; transacciones (`$transaction`) en operaciones que mueven stock o escriben historial.
- **JWT** (HS256, expiración configurable) + verificación de usuario activo en cada petición.
- **Middlewares:** CORS, Helmet, rate-limit en login, validación Zod, manejo centralizado de errores.

## 3.3 Base de datos (`backend/prisma`)
- `schema.prisma` (provider `sqlserver`): 13 modelos; rol/estado/prioridad como texto (SQL Server no soporta enums en Prisma) validado por Zod y por la capa de dominio, relaciones con `onDelete: NoAction`/`Cascade`, índices y claves únicas.
- Migraciones con `prisma migrate dev`; datos de prueba en `seed.js`.
- Integridad: stock sin negativos (descuento atómico condicionado), una nota por OC y una guía por requerimiento (`@unique`).

## 3.4 Seguridad
- Contraseñas con **bcrypt** (12 rondas); nunca se devuelven en las respuestas.
- Validación de entradas con Zod en todas las rutas (body, query, params).
- Autorización por rol en backend (RN-10); el frontend solo oculta, el servidor decide.
- Login con mensaje genérico y tiempo constante (anti-enumeración) + límite de intentos.
- Variables sensibles en `.env` (ignorado por git), validadas al arrancar (`config/env.js`).

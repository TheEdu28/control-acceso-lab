# Sistema de Control de Acceso - Laboratorio

Sistema de control de acceso con backend en Node.js/Express y app movil en React Native (Expo), con autenticacion de dos factores y trazabilidad de eventos.

## Stack

- Backend: Node.js, Express, Mongoose, JWT, bcrypt, Speakeasy, QRCode
- Base de datos: MongoDB Atlas
- Frontend: React Native (Expo), React Navigation, Axios, AsyncStorage

## Novedades recientes

- Integracion frontend/backend con token JWT en formato Bearer para rutas protegidas.
- Nuevo endpoint de perfil `GET /auth/me` para mostrar usuario, correo y rol en dashboard.
- Registro con validaciones reforzadas de username y password.
- Regla de username: 3 a 30 caracteres (`a-z`, `A-Z`, `0-9`, `.`, `_`, `-`).
- Regla de password: 8 a 72 caracteres con mayuscula, minuscula y numero.
- Login con proteccion anti fuerza bruta por usuario e IP.
- Bloqueo temporal por usuario tras 3 intentos fallidos.
- Bloqueo temporal por IP tras intentos fallidos de usuario inexistente.
- Logout con revocacion de token (blacklist con expiracion automatica por TTL).
- Rate limiting en autenticacion (`/auth/login`, `/auth/verify-2fa` y `/auth/*`).
- Mejoras de UX en app movil para pantallas de Login/Register/2FA con `KeyboardAvoidingView` y `ScrollView`.
- 2FA con pegado de codigo completo y mejor manejo de borrado.
- Modales de dashboard adaptados a pantallas compactas.

## Estructura del proyecto

```
/
|- backend/
|- lab-access-app/
|- .env.example
`- README.md
```

## Requisitos

- Node.js 18+
- npm
- MongoDB Atlas (o una URI de Mongo valida)
- Expo Go o emulador (para pruebas moviles)

## Instalacion y ejecucion

### 1) Clonar repositorio

```bash
git clone <URL_DEL_REPO>
cd laboratorio-backend
```

### 2) Backend

```bash
cd backend
npm install
```

Crear `backend/.env` usando `.env.example`:

```env
MONGO_URI=tu_uri_aqui
JWT_SECRET=tu_secret_aqui
```

Iniciar servidor:

```bash
node server.js
```

Servidor en `http://localhost:3000` (escuchando en `0.0.0.0`).

### 3) Frontend (Expo)

```bash
cd ../lab-access-app
npm install
npm start
```

Opciones:

- `npm run android`
- `npm run ios`
- `npm run web`

## Configuracion importante del frontend

Actualizar `lab-access-app/src/api/api.js`:

- En web local: `http://localhost:3000`
- En dispositivo fisico: `http://<IP_LOCAL_DE_TU_PC>:3000`

Si la IP cambia, se debe actualizar este archivo.

## Flujo funcional

1. Registro (`/auth/register`) -> responde QR para configurar TOTP.
2. Login (`/auth/login`) -> valida credenciales.
3. Verificacion 2FA (`/auth/verify-2fa`) -> entrega JWT.
4. Dashboard -> consulta perfil en `/auth/me`, permite registrar entrada/salida y muestra historial o panel admin segun rol.
5. Logout (`/auth/logout`) -> revoca token en blacklist.

## Endpoints principales

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/verify-2fa`
- `POST /auth/logout` (protegido)
- `GET /auth/me` (protegido)

### Acceso

- `POST /access/entrada` (protegido)
- `POST /access/salida` (protegido)
- `GET /access/historial` (protegido)

### Admin

- `GET /admin/logs` (protegido + rol admin)

## Seguridad implementada

- Password hasheado con bcrypt.
- JWT firmado con expiracion.
- 2FA TOTP (Google Authenticator/Authy).
- Middleware que exige header `Authorization: Bearer <token>`.
- Revocacion de token en logout con coleccion de blacklist.
- Bloqueo temporal por intentos fallidos (usuario e IP).
- Control de rol para rutas administrativas.
- Logs de auditoria (login, 2FA, entrada, salida, logout, errores).
- Rate limiting en rutas de autenticacion.

## Roles

| Rol | Permisos |
| --- | --- |
| user | Acceso personal, entrada/salida, historial propio |
| admin | Acceso total a logs y panel administrativo |

## Problemas comunes

### 1) No conecta el frontend con el backend

- Revisar `baseURL` en `lab-access-app/src/api/api.js`.
- Verificar que backend este corriendo en puerto 3000.
- Si usas celular fisico, ambos dispositivos deben estar en la misma red.

### 2) Error `Formato Bearer invalido`

- Confirmar que se envie header con formato exacto:
- `Authorization: Bearer <token>`

### 3) Usuario o IP bloqueados temporalmente

- Esperar el tiempo de bloqueo (actualmente 60 segundos) y reintentar.

### 4) No aparece QR en registro

- Verificar que el backend responda correctamente en `/auth/register`.

## Variables de entorno

Ejemplo:

```env
MONGO_URI=mongodb+srv://...
JWT_SECRET=clave_super_secreta
```

No subir archivos `.env` al repositorio.

## Licencia

Uso academico.

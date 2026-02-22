# 🔐 Sistema de Control de Acceso — Laboratorio

Sistema de control de acceso con autenticación segura usando:

* Node.js + Express (Backend)
* MongoDB Atlas
* React Native (Expo) — App móvil
* Autenticación en dos factores (Google Authenticator)
* JWT
* Control de roles (admin / user)
* Registro de entradas y salidas
* Panel administrativo
* Logs de auditoría
* Bloqueo por intentos fallidos

---

# 📂 Estructura del Proyecto

```
/
├── backend/
├── lab-access-app/
├── .env.example
└── README.md
```

---

# ⚙️ Requisitos

Instalar:

* Node.js (v18+ recomendado)
* npm
* MongoDB Atlas (o conexión válida)
* Expo CLI (opcional)

---

# 🚀 Instalación

## 1️⃣ Clonar repositorio

```
git clone <URL_DEL_REPO>
cd laboratorio-backend
```

---

## 2️⃣ Configurar Backend

```
cd backend
npm install
```

Crear archivo `.env` basado en `.env.example`:

```
MONGO_URI=tu_uri_mongodb
JWT_SECRET=tu_secret
```

Ejecutar servidor:

```
node server.js
```

Servidor correrá en:

```
http://localhost:3000
```

---

## 3️⃣ Configurar Frontend

```
cd ../lab-access-app
npm install
npm start
```

Abrir en:

* Android emulator
* Expo Go
* Navegador

---

# 🔑 Funcionalidades

## Usuario

* Registrarse
* Login con 2FA
* Registrar entrada
* Registrar salida
* Ver historial propio
* Cerrar sesión

---

## Administrador

* Ver todos los registros
* Panel admin
* Auditoría completa

---

# 👤 Roles

| Rol   | Permisos        |
| ----- | --------------- |
| user  | Acceso personal |
| admin | Acceso completo |

---

# 🔒 Seguridad implementada

* Password hasheado con bcrypt
* 2FA con TOTP
* JWT firmado
* Bloqueo tras intentos fallidos
* Validación de estado de acceso
* Control de roles en backend
* Logs de auditoría

---

# 🧠 Flujo del sistema

```
Registro → Login → 2FA → Dashboard
          ↓
    Entrada / Salida
          ↓
      Logs
```

---

# 🛠 Variables de entorno

Ejemplo `.env`:

```
MONGO_URI=mongodb+srv://...
JWT_SECRET=clave_super_secreta
```

⚠️ Nunca subir `.env` a GitHub

---

# 📋 Reglas de trabajo en equipo

* No modificar `.env`
* Ejecutar `git pull` antes de trabajar
* Hacer commits claros
* No subir `node_modules`
* Probar antes de hacer push

---

# 🧪 Endpoints principales

```
POST /auth/register
POST /auth/login
POST /auth/verify-2fa
POST /auth/logout

POST /access/entrada
POST /access/salida
GET /access/historial

GET /admin/logs
```

---

# 🧩 Problemas comunes

## Error conexión backend

Verificar IP en frontend:

```
src/api/api.js
```

Debe apuntar a la IP local.

---

## Mongo no conecta

Revisar `.env`

---

## No aparece QR

Revisar endpoint register.

---

# 🎓 Propósito académico

Proyecto desarrollado como sistema de control de acceso con enfoque en:

* Seguridad
* Autenticación fuerte
* Auditoría
* Control de sesiones

---

# 👨‍💻 Autoría

Equipo de desarrollo — Control de Acceso Lab.

---

# 📜 Licencia

Uso académico.

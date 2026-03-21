require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");


const app = express();
app.set("trust proxy", 1);
app.use(cors());  
app.use(express.json());

// Conexión Mongo
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo conectado"))
  .catch(err => console.log(err));

// Modelo
const User = require("./models/User");


const authRoutes = require("./routes/auth");
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 10, // 10 requests
  standardHeaders: true,
  legacyHeaders: false,
  message: "Demasiadas solicitudes, intenta más tarde"
});

app.use("/auth/login", limiter);
app.use("/auth/verify-2fa", limiter);

const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Demasiadas solicitudes de autenticacion, intenta mas tarde"
});
app.use("/auth", authLimiter, authRoutes);

const authMiddleware = require("./middleware/authMiddleware");

app.get("/secure", authMiddleware, (req, res) => {
  res.json({
    message: "Acceso autorizado",
    user: req.user
  });
});

const accessRoutes = require("./routes/access");
app.use("/access", accessRoutes);

const adminRoutes = require("./routes/admin");
app.use("/admin", adminRoutes);

// Servidor
app.listen(3000, "0.0.0.0", () => {
  console.log("Servidor corriendo en puerto 3000");
});
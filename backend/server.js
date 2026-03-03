require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());  
app.use(express.json());

// Conexión Mongo
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo conectado"))
  .catch(err => console.log(err));

// Modelo
const User = require("./models/User");

// Ruta prueba
app.get("/test-db", async (req, res) => {
  const user = new User({
    username: "test",
    password: "1234"
  });

  await user.save();

  res.send("Usuario guardado");
});

const authRoutes = require("./routes/auth");
app.use("/auth", authRoutes);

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
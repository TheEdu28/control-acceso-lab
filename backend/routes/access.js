const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const Log = require("../models/Log");
const User = require("../models/User");

// Registrar entrada
router.post("/entrada", authMiddleware, async (req, res) => {

  const user = await User.findOne({ username: req.user.username });

  if (user.estadoAcceso === "dentro") {
    return res.status(400).json({ error: "Ya tienes una entrada registrada" });
  }

  user.estadoAcceso = "dentro";
  await user.save();

  await Log.create({
    username: user.username,
    action: "ENTRADA"
  });

  res.json({ message: "Entrada registrada" });

});

// Registrar salida
router.post("/salida", authMiddleware, async (req, res) => {

  const user = await User.findOne({ username: req.user.username });

  if (user.estadoAcceso === "fuera") {
    return res.status(400).json({ error: "No puedes salir sin registrar entrada" });
  }

  user.estadoAcceso = "fuera";
  await user.save();

  await Log.create({
    username: user.username,
    action: "SALIDA"
  });

  res.json({ message: "Salida registrada" });

});

// Historial
router.get("/historial", authMiddleware, async (req, res) => {

  if (req.user.role === "admin") {
    const logs = await Log.find().sort({ date: -1 });
    return res.json(logs);
  }

  const logs = await Log.find({ username: req.user.username }).sort({ date: -1 });
  res.json(logs);
});

module.exports = router;
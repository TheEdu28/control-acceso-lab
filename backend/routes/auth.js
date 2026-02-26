const express = require("express");
const router = express.Router();

const speakeasy = require("speakeasy");
const QRCode = require("qrcode");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const Log = require("../models/Log");

// REGISTRO
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.status(400).json({ error: "El usuario ya existe" });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Email inválido" });
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generar secreto TOTP
    const secret = speakeasy.generateSecret({ length: 20 });

    // Crear usuario
    const user = new User({
      username,
      email,
      password: hashedPassword,
      secret: secret.base32
    });

    await user.save();

    // Generar QR
    const qr = await QRCode.toDataURL(secret.otpauth_url);

    res.json({
      message: "Usuario registrado",
      qr
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) return res.status(400).json({ error: "Usuario no existe" });

    // Verificar que el email coincida con el del usuario en la base de datos
    if (user.email !== email) {
      return res.status(400).json({ error: "Correo electrónico incorrecto" });
    }

    if (user.bloqueadoHasta && user.bloqueadoHasta > new Date()) {
      return res.status(403).json({ error: "Usuario bloqueado temporalmente" });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      user.intentosFallidos += 1;

      if (user.intentosFallidos >= 3) {
        user.bloqueadoHasta = new Date(Date.now() + 60 * 1000); // 60 segundos
        user.intentosFallidos = 0;
      }

      await user.save();

      return res.status(400).json({ error: "Password incorrecta" });
    }

    user.intentosFallidos = 0;
    user.bloqueadoHasta = null;
    await user.save();

    res.json({ message: "Password correcta, ingresar código 2FA" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/verify-2fa", async (req, res) => {
  try {
    const { username, token } = req.body;

    const user = await User.findOne({ username });

    const verified = speakeasy.totp.verify({
      secret: user.secret,
      encoding: "base32",
      token,
      window: 1
    });

    if (!verified)
      return res.status(400).json({ error: "Código incorrecto" });

    const jwtToken = jwt.sign(
      { username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Acceso concedido",
      token: jwtToken
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/logout", authMiddleware, async (req, res) => {
  try {
    await Log.create({
      username: req.user.username,
      action: "LOGOUT"
    });

    res.json({ message: "Logout registrado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
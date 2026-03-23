const express = require("express");
const router = express.Router();
const { randomUUID } = require("crypto");

const speakeasy = require("speakeasy");
const QRCode = require("qrcode");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const Log = require("../models/Log");
const BlacklistedToken = require("../models/BlacklistedToken");
const FailedLoginIp = require("../models/FailedLoginIp");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_.-]{3,30}$/;
const totpRegex = /^\d{6}$/;

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function extractBearerToken(authorizationHeader) {
  if (!authorizationHeader || typeof authorizationHeader !== "string") {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (!scheme || !token || scheme.toLowerCase() !== "bearer") {
    return null;
  }

  return token.trim();
}

function isStrongPassword(password) {
  if (typeof password !== "string") return false;
  if (password.length < 8 || password.length > 72) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  return hasUpper && hasLower && hasNumber;
}

// REGISTRO
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!usernameRegex.test(username || "")) {
      return res.status(400).json({ error: "Usuario invalido" });
    }

    if (!emailRegex.test(email || "")) {
      return res.status(400).json({ error: "Email invalido" });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({ error: "Password debil" });
    }

    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.status(400).json({ error: "El usuario ya existe" });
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
    const clientIp = getClientIp(req);

    if (!usernameRegex.test(username || "")) {
      return res.status(400).json({ error: "Usuario invalido" });
    }

    if (!emailRegex.test(email || "")) {
      return res.status(400).json({ error: "Email invalido" });
    }

    if (typeof password !== "string" || password.length === 0) {
      return res.status(400).json({ error: "Password invalida" });
    }

    const user = await User.findOne({ username });

    if (!user) {
      let ipAttempt = await FailedLoginIp.findOne({ ip: clientIp });

      if (!ipAttempt) {
        ipAttempt = new FailedLoginIp({ ip: clientIp });
      }

      if (ipAttempt.bloqueadoHasta && ipAttempt.bloqueadoHasta > new Date()) {
        await Log.create({
          username,
          action: "LOGIN",
          ip: clientIp,
          result: "IP_TEMPORARILY_BLOCKED"
        });
        return res.status(403).json({ error: "IP bloqueada temporalmente" });
      }

      ipAttempt.intentosFallidos += 1;
      if (ipAttempt.intentosFallidos >= 3) {
        ipAttempt.bloqueadoHasta = new Date(Date.now() + 60 * 1000); // 60 segundos
        ipAttempt.intentosFallidos = 0;
      }
      await ipAttempt.save();

      await Log.create({
        username,
        action: "LOGIN",
        ip: clientIp,
        result: "USER_NOT_FOUND"
      });

      if (ipAttempt.bloqueadoHasta && ipAttempt.bloqueadoHasta > new Date()) {
        return res.status(403).json({ error: "IP bloqueada temporalmente" });
      }

      return res.status(400).json({ error: "Usuario no existe" });
    }

    if (user.bloqueadoHasta && user.bloqueadoHasta > new Date()) {
      await Log.create({
        username,
        action: "LOGIN",
        ip: clientIp,
        result: "TEMPORARILY_BLOCKED"
      });
      return res.status(403).json({ error: "Usuario bloqueado temporalmente" });
    }

    // Verificar que el email coincida con el del usuario en la base de datos
    if (user.email !== email) {
      user.intentosFallidos += 1;

      if (user.intentosFallidos >= 3) {
        user.bloqueadoHasta = new Date(Date.now() + 60 * 1000); // 60 segundos
        user.intentosFallidos = 0;
      }

      await user.save();

      await Log.create({
        username,
        action: "LOGIN",
        ip: clientIp,
        result: "INVALID_EMAIL"
      });
      return res.status(400).json({ error: "Correo electrónico incorrecto" });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      user.intentosFallidos += 1;

      if (user.intentosFallidos >= 3) {
        user.bloqueadoHasta = new Date(Date.now() + 60 * 1000); // 60 segundos
        user.intentosFallidos = 0;
      }

      await user.save();

      await Log.create({
        username,
        action: "LOGIN",
        ip: clientIp,
        result: "INVALID_PASSWORD"
      });

      return res.status(400).json({ error: "Password incorrecta" });
    }

    user.intentosFallidos = 0;
    user.bloqueadoHasta = null;
    await user.save();

    await Log.create({
      username,
      action: "LOGIN",
      ip: clientIp,
      result: "PASSWORD_OK"
    });

    res.json({ message: "Password correcta, ingresar código 2FA" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/verify-2fa", async (req, res) => {
  try {
    const { username, token } = req.body;

    if (!usernameRegex.test(username || "")) {
      return res.status(400).json({ error: "Usuario invalido" });
    }

    if (!totpRegex.test(token || "")) {
      return res.status(400).json({ error: "Token 2FA invalido" });
    }

    const user = await User.findOne({ username });

    if (!user) {
      await Log.create({
        username,
        action: "VERIFY_2FA",
        ip: getClientIp(req),
        result: "USER_NOT_FOUND"
      });
      return res.status(400).json({ error: "Usuario no existe" });
    }

    const verified = speakeasy.totp.verify({
      secret: user.secret,
      encoding: "base32",
      token,
      window: 1
    });

    if (!verified) {
      await Log.create({
        username,
        action: "VERIFY_2FA",
        ip: getClientIp(req),
        result: "INVALID_2FA_CODE"
      });
      return res.status(400).json({ error: "Código incorrecto" });
    }

    const jwtToken = jwt.sign(
      { username, role: user.role, jti: randomUUID() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    await Log.create({
      username,
      action: "VERIFY_2FA",
      ip: getClientIp(req),
      result: "SUCCESS"
    });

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
    const rawToken = extractBearerToken(req.headers.authorization);

    if (!rawToken) {
      return res.status(400).json({ error: "Formato Bearer invalido" });
    }

    const decoded = jwt.decode(rawToken);
    const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 60 * 60 * 1000);

    await BlacklistedToken.updateOne(
      { token: rawToken },
      { $setOnInsert: { token: rawToken, expiresAt } },
      { upsert: true }
    );

    await Log.create({
      username: req.user.username,
      action: "LOGOUT",
      ip: getClientIp(req),
      result: "SUCCESS"
    });

    res.json({ message: "Logout registrado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.user.username }).select("username email role");

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
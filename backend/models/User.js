const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  email: { type: String, unique: true },
  password: String,
  secret: String,
  role: { type: String, default: "user" },
  intentosFallidos: { type: Number, default: 0 },
  bloqueadoHasta: { type: Date, default: null },
  estadoAcceso: { type: String, default: "fuera" }
});

module.exports = mongoose.model("User", userSchema);
const mongoose = require("mongoose");

const failedLoginIpSchema = new mongoose.Schema({
  ip: { type: String, unique: true, index: true },
  intentosFallidos: { type: Number, default: 0 },
  bloqueadoHasta: { type: Date, default: null }
});

module.exports = mongoose.model("FailedLoginIp", failedLoginIpSchema);

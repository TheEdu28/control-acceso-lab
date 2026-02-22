const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
  username: String,
  action: String,
  ip: String,
  result: String,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Log", logSchema);
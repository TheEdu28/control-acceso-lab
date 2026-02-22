const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const Log = require("../models/Log");

// Ver todos los logs
router.get("/logs", authMiddleware, roleMiddleware(["admin"]), async (req, res) => {
  const logs = await Log.find().sort({ date: -1 });
  res.json(logs);
});

module.exports = router;
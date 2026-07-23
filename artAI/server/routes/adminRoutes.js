const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../controllers/adminController");
const { requireLogin, requireAdmin } = require("../middleware/authMiddleware");

router.get("/dashboard", requireLogin, requireAdmin, getDashboardStats);

module.exports = router;

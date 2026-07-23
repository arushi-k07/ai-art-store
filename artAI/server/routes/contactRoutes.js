const express = require("express");
const router = express.Router();
const { submitMessage, getAllMessages } = require("../controllers/contactController");
const { requireLogin, requireAdmin } = require("../middleware/authMiddleware");

router.post("/", submitMessage); // anyone can send a message
router.get("/admin/all", requireLogin, requireAdmin, getAllMessages);

module.exports = router;

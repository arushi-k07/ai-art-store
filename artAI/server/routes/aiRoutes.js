const express = require("express");
const router = express.Router();
const { generateDescription, chatbotStream, getRecommendations } = require("../controllers/aiController");
const { requireLogin, requireAdmin } = require("../middleware/authMiddleware");

router.post("/generate-description", requireLogin, requireAdmin, generateDescription);
router.post("/chatbot/stream", chatbotStream); // open to all shoppers, logged in or not — streams the reply live
router.get("/recommendations/:productId", getRecommendations);

module.exports = router;
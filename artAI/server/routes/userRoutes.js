const express = require("express");
const router = express.Router();
const { getProfile, updateProfile } = require("../controllers/userController");
const { requireLogin } = require("../middleware/authMiddleware");

router.use(requireLogin);
router.get("/", getProfile);
router.put("/", updateProfile);

module.exports = router;

const { ContactMessage } = require("../models");

// POST /contact — anyone can send a message, no login required
exports.submitMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email and message are all required" });
    }
    const saved = await ContactMessage.create({ name, email, message });
    res.status(201).json({ message: "Thanks! Your message has been sent.", saved });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// GET /contact/admin/all — admin only, view every message
exports.getAllMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.findAll({ order: [["created_at", "DESC"]] });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

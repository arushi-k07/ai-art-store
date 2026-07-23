const { Wishlist, Product, ProductImage } = require("../models");

// GET /wishlist
exports.getWishlist = async (req, res) => {
  try {
    const items = await Wishlist.findAll({
      where: { user_id: req.user.userId },
      include: [{ model: Product, include: [ProductImage] }],
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// POST /wishlist
exports.addToWishlist = async (req, res) => {
  try {
    const { product_id } = req.body;
    const userId = req.user.userId;

    const existing = await Wishlist.findOne({ where: { user_id: userId, product_id } });
    if (existing) return res.status(200).json(existing); // already saved, nothing to do

    const item = await Wishlist.create({ user_id: userId, product_id });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// DELETE /wishlist/:id
exports.removeFromWishlist = async (req, res) => {
  try {
    const deleted = await Wishlist.destroy({
      where: { wishlist_id: req.params.id, user_id: req.user.userId },
    });
    if (!deleted) return res.status(404).json({ message: "Wishlist item not found" });
    res.json({ message: "Removed from wishlist" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

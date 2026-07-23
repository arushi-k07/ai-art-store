const { CartItem, Product, ProductImage } = require("../models");

// GET /cart — everything in the logged-in user's cart
exports.getCart = async (req, res) => {
  try {
    const items = await CartItem.findAll({
      where: { user_id: req.user.userId },
      include: [{ model: Product, include: [ProductImage] }],
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// POST /cart — add a product, or increase quantity if it's already there
exports.addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const userId = req.user.userId;

    const existing = await CartItem.findOne({ where: { user_id: userId, product_id } });
    if (existing) {
      existing.quantity += quantity || 1;
      await existing.save();
      return res.json(existing);
    }

    const item = await CartItem.create({ user_id: userId, product_id, quantity: quantity || 1 });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// PUT /cart/:id — change quantity of one cart row
exports.updateCartItem = async (req, res) => {
  try {
    const item = await CartItem.findOne({
      where: { cart_item_id: req.params.id, user_id: req.user.userId },
    });
    if (!item) return res.status(404).json({ message: "Cart item not found" });

    item.quantity = req.body.quantity;
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// DELETE /cart/:id — remove one item from the cart
exports.removeCartItem = async (req, res) => {
  try {
    const deleted = await CartItem.destroy({
      where: { cart_item_id: req.params.id, user_id: req.user.userId },
    });
    if (!deleted) return res.status(404).json({ message: "Cart item not found" });
    res.json({ message: "Removed from cart" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

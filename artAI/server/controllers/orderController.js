const sequelize = require("../config/db");
const { Order, OrderItem, CartItem, Product } = require("../models");

// POST /orders — turns the user's cart into a real order (checkout)
exports.createOrder = async (req, res) => {
  const t = await sequelize.transaction(); // if anything fails, undo everything
  try {
    const userId = req.user.userId;
    const { shipping_address, payment_method } = req.body;

    const cartItems = await CartItem.findAll({ where: { user_id: userId }, include: [Product] });
    if (cartItems.length === 0) {
      await t.rollback();
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Check stock and calculate total before creating anything
    let total = 0;
    for (const item of cartItems) {
      if (item.Product.stock < item.quantity) {
        await t.rollback();
        return res.status(400).json({ message: `Not enough stock for "${item.Product.title}"` });
      }
      total += Number(item.Product.price) * item.quantity;
    }

    const order = await Order.create(
      {
        user_id: userId,
        total_price: total,
        status: "processing",
        payment_method: payment_method || "Cash on Delivery",
        shipping_address,
      },
      { transaction: t }
    );

    for (const item of cartItems) {
      await OrderItem.create(
        {
          order_id: order.order_id,
          product_id: item.product_id,
          quantity: item.quantity,
          price_at_purchase: item.Product.price,
        },
        { transaction: t }
      );

      // reduce stock
      item.Product.stock -= item.quantity;
      await item.Product.save({ transaction: t });
    }

    // empty the cart now that it's turned into an order
    await CartItem.destroy({ where: { user_id: userId }, transaction: t });

    await t.commit();
    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// GET /orders — the logged-in user's own order history
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { user_id: req.user.userId },
      include: [{ model: OrderItem, include: [Product] }],
      order: [["created_at", "DESC"]],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// GET /orders/:id — one order's detail (only if it belongs to this user)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { order_id: req.params.id, user_id: req.user.userId },
      include: [{ model: OrderItem, include: [Product] }],
    });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// GET /orders/admin/all — admin only, every order from every customer
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{ model: OrderItem, include: [Product] }],
      order: [["created_at", "DESC"]],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// PUT /orders/:id/status — admin only, e.g. mark as "completed"
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = req.body.status;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

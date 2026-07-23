const { Op, fn, col } = require("sequelize");
const { Order, Product, User } = require("../models");

// GET /admin/dashboard — quick stats for the admin home screen
exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.count();
    const totalProducts = await Product.count();
    const totalCustomers = await User.count({ where: { role: "customer" } });

    const revenueResult = await Order.findOne({
      where: { status: { [Op.ne]: "cancelled" } },
      attributes: [[fn("SUM", col("total_price")), "revenue"]],
      raw: true,
    });

    // New customers in the last 7 days
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const newCustomers = await User.count({
      where: { role: "customer", created_at: { [Op.gte]: oneWeekAgo } },
    });

    res.json({
      totalOrders,
      totalProducts,
      totalCustomers,
      newCustomers,
      revenue: Number(revenueResult?.revenue || 0),
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

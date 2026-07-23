const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { requireLogin, requireAdmin } = require("../middleware/authMiddleware");

router.use(requireLogin);

// IMPORTANT: specific routes like "/admin/all" must come before "/:id"
// or Express will think "admin" is an :id value.
router.get("/admin/all", requireAdmin, getAllOrders);
router.put("/:id/status", requireAdmin, updateOrderStatus);

router.post("/", createOrder);
router.get("/", getMyOrders);
router.get("/:id", getOrderById);

module.exports = router;

const express = require("express");
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { requireLogin, requireAdmin } = require("../middleware/authMiddleware");

router.get("/", getAllProducts);           // anyone can browse
router.get("/:id", getProductById);        // anyone can view details
router.post("/", requireLogin, requireAdmin, createProduct);
router.put("/:id", requireLogin, requireAdmin, updateProduct);
router.delete("/:id", requireLogin, requireAdmin, deleteProduct);

module.exports = router;

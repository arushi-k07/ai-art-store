const { Product, ProductImage } = require("../models");
const { Op } = require("sequelize");

// GET /products — list all products, with search, filtering and sorting
exports.getAllProducts = async (req, res) => {
  try {
    const { category, sort, search } = req.query;
    const where = {};
    if (category) where.category = category;
    if (search) where.title = { [Op.like]: `%${search}%` };

    let order = [["created_at", "DESC"]]; // default: newest first
    if (sort === "price_low") order = [["price", "ASC"]];
    if (sort === "price_high") order = [["price", "DESC"]];

    const products = await Product.findAll({
      where,
      order,
      include: [{ model: ProductImage }], // pulls in each product's images too
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// GET /products/:id — one product's full details
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ProductImage }],
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// POST /products — admin only, add a new product
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, category, stock, size, materials, imageUrls } = req.body;

    const product = await Product.create({ title, description, price, category, stock, size, materials });

    // imageUrls is expected to be an array of S3 links, e.g. ["https://...jpg", "https://...jpg"]
    if (Array.isArray(imageUrls)) {
      for (const url of imageUrls) {
        await ProductImage.create({ product_id: product.product_id, image_url: url });
      }
    }

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// PUT /products/:id — admin only, edit an existing product
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const { title, description, price, category, stock, size, materials } = req.body;
    Object.assign(product, {
      title: title ?? product.title,
      description: description ?? product.description,
      price: price ?? product.price,
      category: category ?? product.category,
      stock: stock ?? product.stock,
      size: size ?? product.size,
      materials: materials ?? product.materials,
    });
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

// DELETE /products/:id — admin only
exports.deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.destroy({ where: { product_id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

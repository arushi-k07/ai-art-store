// This file wires up the relationships between tables.
// Think of it as translating the arrows in the ER diagram into code.

const User = require("./User");
const Product = require("./Product");
const ProductImage = require("./ProductImage");
const CartItem = require("./CartItem");
const Wishlist = require("./Wishlist");
const Order = require("./Order");
const OrderItem = require("./OrderItem");
const ContactMessage = require("./ContactMessage");

// Product <-> ProductImage
Product.hasMany(ProductImage, { foreignKey: "product_id" });
ProductImage.belongsTo(Product, { foreignKey: "product_id" });

// User <-> CartItem <-> Product
User.hasMany(CartItem, { foreignKey: "user_id" });
CartItem.belongsTo(User, { foreignKey: "user_id" });
Product.hasMany(CartItem, { foreignKey: "product_id" });
CartItem.belongsTo(Product, { foreignKey: "product_id" });

// User <-> Wishlist <-> Product
User.hasMany(Wishlist, { foreignKey: "user_id" });
Wishlist.belongsTo(User, { foreignKey: "user_id" });
Product.hasMany(Wishlist, { foreignKey: "product_id" });
Wishlist.belongsTo(Product, { foreignKey: "product_id" });

// User <-> Order <-> OrderItem <-> Product
User.hasMany(Order, { foreignKey: "user_id" });
Order.belongsTo(User, { foreignKey: "user_id" });
Order.hasMany(OrderItem, { foreignKey: "order_id" });
OrderItem.belongsTo(Order, { foreignKey: "order_id" });
Product.hasMany(OrderItem, { foreignKey: "product_id" });
OrderItem.belongsTo(Product, { foreignKey: "product_id" });

module.exports = {
  User,
  Product,
  ProductImage,
  CartItem,
  Wishlist,
  Order,
  OrderItem,
  ContactMessage,
};

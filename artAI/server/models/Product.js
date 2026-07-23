const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Product = sequelize.define(
  "Product",
  {
    product_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    category: DataTypes.STRING,
    stock: { type: DataTypes.INTEGER, defaultValue: 0 },
    size: DataTypes.STRING,
    materials: DataTypes.STRING,
  },
  {
    tableName: "products",
    timestamps: false,
  }
);

module.exports = Product;

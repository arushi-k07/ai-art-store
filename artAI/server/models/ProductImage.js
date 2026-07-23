const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ProductImage = sequelize.define(
  "ProductImage",
  {
    image_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    image_url: { type: DataTypes.STRING, allowNull: false },
    is_primary: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    tableName: "product_images",
    timestamps: false,
  }
);

module.exports = ProductImage;

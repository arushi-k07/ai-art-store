const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

// This maps directly to the `users` table in schema.sql
const User = sequelize.define(
  "User",
  {
    user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING, allowNull: false },
    phone: DataTypes.STRING,
    address: DataTypes.STRING,
    role: { type: DataTypes.ENUM("customer", "admin"), defaultValue: "customer" },
  },
  {
    tableName: "users",
    timestamps: false, // we manage created_at ourselves in SQL
  }
);

module.exports = User;

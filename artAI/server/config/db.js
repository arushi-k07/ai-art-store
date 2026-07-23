// This file connects our Node.js app to the MySQL database using Sequelize.
// Sequelize is an "ORM" — it lets us write JavaScript instead of raw SQL
// for everyday things (find, create, update, delete), while still letting
// us run raw SQL when we need to.
console.log("DB_USER is:", JSON.stringify(process.env.DB_USER));
console.log("DB_PASSWORD is:", JSON.stringify(process.env.DB_PASSWORD));

const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",
    logging: false, // set to console.log if you want to see every SQL query
  }
);

module.exports = sequelize;

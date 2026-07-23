const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
require("./models"); // loads models + their relationships

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const contactRoutes = require("./routes/contactRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

app.use(cors());          // allows your React app (running on a different port) to call this API
app.use(express.json());  // lets Express understand JSON request bodies

app.use("/", authRoutes);            // POST /signup, POST /login
app.use("/products", productRoutes); // GET/POST/PUT/DELETE /products
app.use("/cart", cartRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/orders", orderRoutes);
app.use("/contact", contactRoutes);
app.use("/profile", userRoutes);
app.use("/admin", adminRoutes);
app.use("/ai", aiRoutes);

app.get("/", (req, res) => {
  res.send("Art store API is running");
});

const PORT = process.env.PORT || 5000;

// Test the DB connection, then start listening for requests
sequelize
  .authenticate()
  .then(() => {
    console.log("Connected to MySQL successfully");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("Unable to connect to the database:", error.message);
  });

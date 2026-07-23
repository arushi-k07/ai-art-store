-- ============================================================
-- Lipan & Mandala Art Store — Database Schema (MySQL Workbench)
-- ============================================================
-- HOW TO USE:
-- 1. Open MySQL Workbench, connect to your local server.
-- 2. Open this file (File > Open SQL Script).
-- 3. Click the lightning bolt icon to run the whole script.
-- This will create a new database called `art_store` and all its tables.

CREATE DATABASE IF NOT EXISTS art_store;
USE art_store;

-- ---------------------------------------------
-- USERS: customers and the admin (artist)
-- ---------------------------------------------
CREATE TABLE users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone         VARCHAR(20),
    address       VARCHAR(255),
    role          ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------
-- PRODUCTS: the artwork for sale
-- ---------------------------------------------
CREATE TABLE products (
    product_id   INT AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(150) NOT NULL,
    description  TEXT,
    price        DECIMAL(10,2) NOT NULL,
    category     VARCHAR(50),        -- e.g. 'Lipan Art', 'Mandala Art'
    stock        INT NOT NULL DEFAULT 0,
    size         VARCHAR(50),        -- e.g. '12x12 inch'
    materials    VARCHAR(150),
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------
-- PRODUCT_IMAGES: one product can have MANY images
-- (this replaces the "array of image URLs" you'd use in Mongo)
-- ---------------------------------------------
CREATE TABLE product_images (
    image_id    INT AUTO_INCREMENT PRIMARY KEY,
    product_id  INT NOT NULL,
    image_url   VARCHAR(500) NOT NULL,  -- the AWS S3 link
    is_primary  BOOLEAN DEFAULT FALSE,  -- true = show this as the main thumbnail
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ---------------------------------------------
-- CART_ITEMS: each row = one product sitting in one user's cart
-- ---------------------------------------------
CREATE TABLE cart_items (
    cart_item_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT NOT NULL,
    product_id   INT NOT NULL,
    quantity     INT NOT NULL DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ---------------------------------------------
-- WISHLIST: each row = one product saved by one user
-- ---------------------------------------------
CREATE TABLE wishlist (
    wishlist_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    product_id  INT NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ---------------------------------------------
-- ORDERS: one row per checkout
-- ---------------------------------------------
CREATE TABLE orders (
    order_id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id          INT NOT NULL,
    total_price      DECIMAL(10,2) NOT NULL,
    status           ENUM('processing', 'completed', 'cancelled') DEFAULT 'processing',
    payment_method   VARCHAR(50) DEFAULT 'Cash on Delivery',
    shipping_address VARCHAR(255) NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- ---------------------------------------------
-- ORDER_ITEMS: which products were in each order
-- (this replaces the "array of products" you'd use in Mongo)
-- ---------------------------------------------
CREATE TABLE order_items (
    order_item_id     INT AUTO_INCREMENT PRIMARY KEY,
    order_id          INT NOT NULL,
    product_id        INT NOT NULL,
    quantity          INT NOT NULL,
    price_at_purchase DECIMAL(10,2) NOT NULL, -- price when bought, in case price changes later
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

-- ---------------------------------------------
-- CONTACT MESSAGES: from the Contact page
-- ---------------------------------------------
CREATE TABLE contact_messages (
    contact_id INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    message    TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------
-- Quick test data (optional, delete if you don't want it)
-- ---------------------------------------------
INSERT INTO products (title, description, price, category, stock, size, materials)
VALUES
('Peacock Mandala', 'Hand-painted mandala with peacock motif', 1200.00, 'Mandala Art', 5, '12x12 inch', 'Canvas, acrylic'),
('Lipan Mirror Frame', 'Traditional Lipan art mirror frame', 1800.00, 'Lipan Art', 3, '10x10 inch', 'Clay, mirror, thread');

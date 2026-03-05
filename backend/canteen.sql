CREATE DATABASE IF NOT EXISTS canteen_db;
USE canteen_db;

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- MENU ITEMS TABLE
CREATE TABLE IF NOT EXISTS menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category ENUM('snacks', 'meals', 'drinks', 'desserts') NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    rating DECIMAL(2, 1) DEFAULT 4.5,
    image_url TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    order_mode ENUM('Dine In', 'Take Away') NOT NULL,
    table_no VARCHAR(50),
    pickup_token VARCHAR(50),
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'preparing', 'ready', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- SEED DATA FOR MENU ITEMS
INSERT INTO menu_items (name, description, category, price, rating, image_url) VALUES
('Nebula Burger', 'Double patty with stellar sauce and asteroid cheese.', 'snacks', 180.00, 4.8, 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800'),
('Cosmic Pizza', 'A galaxy of Mediterranean toppings and neon peppers.', 'meals', 250.00, 4.9, 'https://images.unsplash.com/photo-1548365328-9f547fb09505?w=800'),
('Quantum Pasta', 'White sauce loops through black pepper dimensions.', 'meals', 210.00, 4.6, 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800'),
('Gravity Fries', 'Zero-G crispy fries with truffle stardust.', 'snacks', 90.00, 4.5, 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800'),
('Supernova Coffee', 'Hyper-caffeinated cold brew with cream swirls.', 'drinks', 120.00, 4.7, 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800'),
('Void Brownie', 'Deep dark chocolate with liquid gold caramel.', 'desserts', 150.00, 4.9, 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800');

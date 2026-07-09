const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All order routes require a logged-in user
router.use(authenticateToken);

// ---------- CREATE ORDER (checkout) ----------
router.post('/', (req, res) => {
  const { items, shipping_address } = req.body;
  // items: [{ product_id, quantity }, ...]

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item.' });
  }
  if (!shipping_address) {
    return res.status(400).json({ error: 'Shipping address is required.' });
  }

  const getProduct = db.prepare('SELECT * FROM products WHERE id = ?');
  const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
  const insertOrder = db.prepare(
    'INSERT INTO orders (user_id, total_amount, status, shipping_address) VALUES (?, ?, ?, ?)'
  );
  const insertItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
  );

  const placeOrder = db.transaction((items) => {
    let total = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = getProduct.get(item.product_id);
      if (!product) {
        throw new Error(`Product with id ${item.product_id} not found.`);
      }
      if (item.quantity < 1) {
        throw new Error(`Invalid quantity for product "${product.name}".`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Not enough stock for "${product.name}". Only ${product.stock} left.`);
      }
      total += product.price * item.quantity;
      validatedItems.push({ product, quantity: item.quantity });
    }

    const orderResult = insertOrder.run(req.user.id, total, 'pending', shipping_address);
    const orderId = orderResult.lastInsertRowid;

    for (const { product, quantity } of validatedItems) {
      insertItem.run(orderId, product.id, quantity, product.price);
      updateStock.run(quantity, product.id);
    }

    return orderId;
  });

  try {
    const orderId = placeOrder(items);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db
      .prepare('SELECT * FROM order_items WHERE order_id = ?')
      .all(orderId);

    res.status(201).json({ message: 'Order placed successfully.', order, items: orderItems });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'Failed to place order.' });
  }
});

// ---------- GET LOGGED-IN USER'S ORDERS ----------
router.get('/', (req, res) => {
  try {
    const orders = db
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
      .all(req.user.id);

    const itemsStmt = db.prepare(`
      SELECT order_items.*, products.name, products.image_url
      FROM order_items
      JOIN products ON products.id = order_items.product_id
      WHERE order_id = ?
    `);

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemsStmt.all(order.id)
    }));

    res.json(ordersWithItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// ---------- GET SINGLE ORDER ----------
router.get('/:id', (req, res) => {
  try {
    const order = db
      .prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const items = db
      .prepare(
        `SELECT order_items.*, products.name, products.image_url
         FROM order_items
         JOIN products ON products.id = order_items.product_id
         WHERE order_id = ?`
      )
      .all(order.id);

    res.json({ ...order, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch order.' });
  }
});

module.exports = router;

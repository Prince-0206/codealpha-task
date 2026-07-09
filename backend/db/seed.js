const db = require('./database');

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Over-ear wireless headphones with active noise cancellation, 30-hour battery life, and deep bass sound.',
    price: 2499,
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    category: 'Electronics',
    stock: 25
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Track your heart rate, steps, sleep, and workouts. Water resistant with a 7-day battery life.',
    price: 3299,
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    category: 'Electronics',
    stock: 40
  },
  {
    name: 'Cotton Casual T-Shirt',
    description: 'Soft, breathable 100% cotton t-shirt available in multiple colors. Perfect for everyday wear.',
    price: 499,
    image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
    category: 'Clothing',
    stock: 100
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with breathable mesh upper and cushioned sole for maximum comfort.',
    price: 2199,
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    category: 'Footwear',
    stock: 60
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Double-wall vacuum insulated bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 799,
    image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
    category: 'Home & Kitchen',
    stock: 80
  },
  {
    name: 'Mechanical Gaming Keyboard',
    description: 'RGB backlit mechanical keyboard with blue switches, ideal for gaming and typing.',
    price: 3499,
    image_url: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500',
    category: 'Electronics',
    stock: 30
  },
  {
    name: 'Backpack for Laptops',
    description: 'Water-resistant backpack with padded laptop compartment, fits up to 15.6 inch laptops.',
    price: 1299,
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
    category: 'Accessories',
    stock: 50
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 ceramic mugs, microwave and dishwasher safe, 350ml capacity each.',
    price: 899,
    image_url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500',
    category: 'Home & Kitchen',
    stock: 45
  }
];

const insert = db.prepare(`
  INSERT INTO products (name, description, price, image_url, category, stock)
  VALUES (@name, @description, @price, @image_url, @category, @stock)
`);

const clearAndSeed = db.transaction((items) => {
  db.prepare('DELETE FROM products').run();
  for (const item of items) insert.run(item);
});

clearAndSeed(products);

console.log(`Seeded ${products.length} products successfully.`);

const cartRoot = document.getElementById('cart-root');

function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartRoot.innerHTML = `
      <div class="empty-state">
        Your cart is empty. <br/>
        <a href="index.html" class="btn btn-primary" style="margin-top:12px; display:inline-block;">Browse Products</a>
      </div>`;
    return;
  }

  const itemsHtml = cart
    .map(
      (item) => `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.image_url || 'https://via.placeholder.com/80'}" alt="${escapeHtml(item.name)}" />
        <div class="info">
          <h4>${escapeHtml(item.name)}</h4>
          <span class="unit-price">${formatPrice(item.price)} each</span>
        </div>
        <div class="qty-controls">
          <button class="qty-dec" type="button">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-inc" type="button">+</button>
        </div>
        <span class="line-total">${formatPrice(item.price * item.quantity)}</span>
        <button class="remove-btn" type="button">Remove</button>
      </div>
    `
    )
    .join('');

  const total = getCartTotal();

  cartRoot.innerHTML = `
    <div class="cart-layout">
      <div>${itemsHtml}</div>
      <div class="cart-summary">
        <h3 style="margin-bottom:14px;">Order Summary</h3>
        <div class="row"><span>Items (${getCartCount()})</span><span>${formatPrice(total)}</span></div>
        <div class="row"><span>Shipping</span><span>Free</span></div>
        <div class="total-row"><span>Total</span><span>${formatPrice(total)}</span></div>

        <div id="checkout-form-area">
          <div class="form-group">
            <label>Shipping Address</label>
            <textarea id="shipping-address" rows="3" placeholder="House no, street, city, state, PIN"></textarea>
          </div>
          <div id="checkout-error" class="form-error"></div>
          <div id="checkout-success" class="form-success"></div>
          <button id="checkout-btn" class="btn btn-accent btn-block">Proceed to Checkout</button>
        </div>
      </div>
    </div>
  `;

  wireCartEvents();
}

function wireCartEvents() {
  document.querySelectorAll('.cart-item').forEach((el) => {
    const id = Number(el.dataset.id);

    el.querySelector('.qty-inc').addEventListener('click', () => {
      const cart = getCart();
      const item = cart.find((i) => i.id === id);
      if (item && item.quantity < item.stock) {
        updateCartItemQty(id, item.quantity + 1);
        renderCart();
      }
    });

    el.querySelector('.qty-dec').addEventListener('click', () => {
      const cart = getCart();
      const item = cart.find((i) => i.id === id);
      if (item && item.quantity > 1) {
        updateCartItemQty(id, item.quantity - 1);
        renderCart();
      }
    });

    el.querySelector('.remove-btn').addEventListener('click', () => {
      removeFromCart(id);
      renderCart();
    });
  });

  const checkoutBtn = document.getElementById('checkout-btn');
  checkoutBtn.addEventListener('click', handleCheckout);
}

async function handleCheckout() {
  const errorBox = document.getElementById('checkout-error');
  const successBox = document.getElementById('checkout-success');
  errorBox.style.display = 'none';
  successBox.style.display = 'none';

  if (!isLoggedIn()) {
    window.location.href = `login.html?redirect=cart.html`;
    return;
  }

  const address = document.getElementById('shipping-address').value.trim();
  if (!address) {
    errorBox.textContent = 'Please enter a shipping address.';
    errorBox.style.display = 'block';
    return;
  }

  const cart = getCart();
  const items = cart.map((item) => ({ product_id: item.id, quantity: item.quantity }));

  const checkoutBtn = document.getElementById('checkout-btn');
  checkoutBtn.disabled = true;
  checkoutBtn.textContent = 'Placing order...';

  try {
    const result = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({ items, shipping_address: address })
    });

    clearCart();
    successBox.textContent = `Order #${result.order.id} placed successfully! Redirecting...`;
    successBox.style.display = 'block';
    setTimeout(() => (window.location.href = 'orders.html'), 1500);
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.style.display = 'block';
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = 'Proceed to Checkout';
  }
}

renderCart();

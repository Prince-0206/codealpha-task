const ordersRoot = document.getElementById('orders-root');

async function loadOrders() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=orders.html';
    return;
  }

  ordersRoot.innerHTML = `<div class="loader">Loading your orders...</div>`;

  try {
    const orders = await apiRequest('/orders');

    if (orders.length === 0) {
      ordersRoot.innerHTML = `
        <div class="empty-state">
          You haven't placed any orders yet.<br/>
          <a href="index.html" class="btn btn-primary" style="margin-top:12px; display:inline-block;">Start Shopping</a>
        </div>`;
      return;
    }

    ordersRoot.innerHTML = orders.map(renderOrderCard).join('');
  } catch (err) {
    ordersRoot.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
  }
}

function renderOrderCard(order) {
  const date = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const itemsHtml = order.items
    .map(
      (item) => `
      <div class="order-item-row">
        <img src="${item.image_url || 'https://via.placeholder.com/40'}" alt="${escapeHtml(item.name)}" />
        <span>${escapeHtml(item.name)} × ${item.quantity}</span>
        <span style="margin-left:auto;">${formatPrice(item.price * item.quantity)}</span>
      </div>
    `
    )
    .join('');

  return `
    <div class="order-card">
      <div class="order-head">
        <div>
          <strong>Order #${order.id}</strong>
          <span style="color:var(--muted); font-size:13px;"> · ${date}</span>
        </div>
        <span class="status-badge">${escapeHtml(order.status)}</span>
      </div>
      <div style="font-size:13px; color:var(--muted); margin-bottom:8px;">
        Shipping to: ${escapeHtml(order.shipping_address)}
      </div>
      ${itemsHtml}
      <div style="text-align:right; font-weight:700; margin-top:10px;">
        Total: ${formatPrice(order.total_amount)}
      </div>
    </div>
  `;
}

loadOrders();

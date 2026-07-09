const root = document.getElementById('product-detail-root');
const params = new URLSearchParams(window.location.search);
const productId = params.get('id');

let currentProduct = null;

async function loadProduct() {
  if (!productId) {
    root.innerHTML = `<div class="empty-state">No product specified.</div>`;
    return;
  }

  try {
    currentProduct = await apiRequest(`/products/${productId}`);
    renderProduct(currentProduct);
  } catch (err) {
    root.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
  }
}

function renderProduct(p) {
  const outOfStock = p.stock <= 0;

  root.innerHTML = `
    <div class="product-detail">
      <img src="${p.image_url || 'https://via.placeholder.com/500x400?text=No+Image'}" alt="${escapeHtml(p.name)}" />
      <div>
        <span class="category-tag">${escapeHtml(p.category || 'General')}</span>
        <h1>${escapeHtml(p.name)}</h1>
        <p class="price">${formatPrice(p.price)}</p>
        <p class="description">${escapeHtml(p.description || 'No description available.')}</p>
        <p class="stock-info">${outOfStock ? 'Out of stock' : `${p.stock} units available`}</p>

        <div class="qty-selector">
          <button id="qty-minus" type="button">-</button>
          <input type="number" id="qty-input" value="1" min="1" max="${p.stock}" />
          <button id="qty-plus" type="button">+</button>
        </div>

        <button id="add-to-cart-btn" class="btn btn-accent" ${outOfStock ? 'disabled' : ''}>
          ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
        <p id="add-msg" style="margin-top:10px; color: var(--success); display:none;">Added to cart!</p>
      </div>
    </div>
  `;

  const qtyInput = document.getElementById('qty-input');
  document.getElementById('qty-minus').addEventListener('click', () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
  });
  document.getElementById('qty-plus').addEventListener('click', () => {
    qtyInput.value = Math.min(p.stock, Number(qtyInput.value) + 1);
  });

  document.getElementById('add-to-cart-btn').addEventListener('click', () => {
    const qty = Math.max(1, Math.min(p.stock, Number(qtyInput.value) || 1));
    addToCart(p, qty);
    const msg = document.getElementById('add-msg');
    msg.style.display = 'block';
    setTimeout(() => (msg.style.display = 'none'), 1800);
  });
}

loadProduct();

const grid = document.getElementById('product-grid');
const categoryFilter = document.getElementById('category-filter');
const clearFiltersBtn = document.getElementById('clear-filters');

async function loadCategories() {
  try {
    const categories = await apiRequest('/products/categories');
    categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  } catch (err) {
    console.error('Failed to load categories', err);
  }
}

function renderProducts(products) {
  if (products.length === 0) {
    grid.innerHTML = `<div class="empty-state">No products found. Try a different search or filter.</div>`;
    return;
  }

  grid.innerHTML = products
    .map(
      (p) => `
      <a href="product.html?id=${p.id}" class="product-card">
        <img src="${p.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" alt="${escapeHtml(p.name)}" />
        <div class="card-body">
          <span class="category-tag">${escapeHtml(p.category || 'General')}</span>
          <h3>${escapeHtml(p.name)}</h3>
          <span class="stock-info">${p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>
          <span class="price">${formatPrice(p.price)}</span>
        </div>
      </a>
    `
    )
    .join('');
}

async function loadProducts() {
  const params = new URLSearchParams(window.location.search);
  const search = params.get('search') || '';
  const category = categoryFilter.value || '';

  const query = new URLSearchParams();
  if (search) query.set('search', search);
  if (category) query.set('category', category);

  grid.innerHTML = `<div class="loader">Loading products...</div>`;

  try {
    const products = await apiRequest(`/products?${query.toString()}`);
    renderProducts(products);
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">Failed to load products: ${escapeHtml(err.message)}</div>`;
  }
}

categoryFilter.addEventListener('change', loadProducts);
clearFiltersBtn.addEventListener('click', () => {
  categoryFilter.value = '';
  window.location.href = 'index.html';
});

loadCategories();
loadProducts();

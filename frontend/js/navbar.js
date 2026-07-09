// Renders the header/navbar into #navbar-root on every page, and wires up search + logout.
function renderNavbar() {
  const root = document.getElementById('navbar-root');
  if (!root) return;

  const user = getCurrentUser();

  root.innerHTML = `
    <div class="nav-wrap">
      <a href="index.html" class="logo">Shop<span>Easy</span></a>

      <form class="search-box" id="navbar-search-form">
        <input type="text" id="navbar-search-input" placeholder="Search products..." />
        <button type="submit">Search</button>
      </form>

      <nav class="nav-links">
        <a href="index.html">Home</a>
        <a href="cart.html">🛒 Cart<span class="cart-badge" id="cart-count">0</span></a>
        ${
          user
            ? `<a href="orders.html">My Orders</a>
               <span>Hi, ${escapeHtml(user.name.split(' ')[0])}</span>
               <button id="logout-btn">Logout</button>`
            : `<a href="login.html">Login</a>
               <a href="register.html">Register</a>`
        }
      </nav>
    </div>
  `;

  updateCartBadge();

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  const searchForm = document.getElementById('navbar-search-form');
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = document.getElementById('navbar-search-input').value.trim();
    window.location.href = `index.html${query ? `?search=${encodeURIComponent(query)}` : ''}`;
  });

  // Pre-fill search box if we're already on a search results view
  const params = new URLSearchParams(window.location.search);
  if (params.get('search')) {
    document.getElementById('navbar-search-input').value = params.get('search');
  }
}

document.addEventListener('DOMContentLoaded', renderNavbar);

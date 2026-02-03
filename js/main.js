/**
 * Product Listing Page - Mini E-Commerce
 * Handles: render products, category filter, search, add to cart, theme, cart count
 */

(function () {
  'use strict';

  const CART_KEY = 'miniShopCart';
  const THEME_KEY = 'miniShopTheme';

  // --- Cart helpers (shared with cart.js via localStorage) ---
  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      updateCartCount();
    } catch (e) {
      console.error('Failed to save cart', e);
    }
  }

  function addToCart(productId, quantity = 1) {
    const product = PRODUCTS.find(function (p) { return p.id === productId; });
    if (!product) return;

    const cart = getCart();
    const existing = cart.find(function (item) { return item.id === productId; });

    if (existing) {
      existing.qty = (existing.qty || 1) + quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
        image: product.image,
        qty: quantity,
      });
    }

    saveCart(cart);
  }

  function getCartItemCount() {
    const cart = getCart();
    return cart.reduce(function (sum, item) {
      return sum + (Number(item.qty) || 0);
    }, 0);
  }

  function updateCartCount() {
    const el = document.getElementById('cartCount');
    if (el) el.textContent = getCartItemCount();
  }

  // --- Theme ---
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved === 'dark' || (saved !== 'light' && prefersDark);

    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

    const toggle = document.getElementById('themeToggle');
    if (toggle) {
      toggle.checked = isDark;
      toggle.addEventListener('change', function () {
        const dark = toggle.checked;
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
        localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
      });
    }
  }

  // --- Categories (unique from PRODUCTS) ---
  function getCategories() {
    const set = new Set();
    PRODUCTS.forEach(function (p) {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }

  // --- Render products ---
  function renderProducts(list) {
    const container = document.getElementById('productsList');
    const noResults = document.getElementById('noResults');
    if (!container) return;

    if (!list || list.length === 0) {
      container.innerHTML = '';
      if (noResults) noResults.classList.remove('hidden');
      return;
    }

    if (noResults) noResults.classList.add('hidden');

    container.innerHTML = list
      .map(function (p) {
        const price = typeof p.price === 'number' ? p.price.toFixed(2) : p.price;
        return (
          '<article class="product-card" data-id="' +
          p.id +
          '">' +
          '<div class="product-emoji" aria-hidden="true">' +
          (p.image || '📦') +
          '</div>' +
          '<h2 class="product-name">' +
          escapeHtml(p.name) +
          '</h2>' +
          '<p class="product-category">' +
          escapeHtml(p.category || '') +
          '</p>' +
          '<p class="product-price">$' +
          price +
          '</p>' +
          '<button type="button" class="btn btn-primary add-to-cart" data-id="' +
          p.id +
          '">Add to Cart</button>' +
          '</article>'
        );
      })
      .join('');

    container.querySelectorAll('.add-to-cart').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = parseInt(btn.getAttribute('data-id'), 10);
        if (!isNaN(id)) addToCart(id, 1);
      });
    });
  }

  function escapeHtml(text) {
    if (text == null) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // --- Filter logic ---
  function getFilteredProducts() {
    const search = (document.getElementById('searchInput') && document.getElementById('searchInput').value) || '';
    const category = (document.getElementById('categoryFilter') && document.getElementById('categoryFilter').value) || '';

    const searchLower = search.trim().toLowerCase();
    const hasSearch = searchLower.length > 0;

    return PRODUCTS.filter(function (p) {
      const matchCategory = !category || p.category === category;
      if (!matchCategory) return false;

      if (!hasSearch) return true;
      const name = (p.name || '').toLowerCase();
      const cat = (p.category || '').toLowerCase();
      return name.includes(searchLower) || cat.includes(searchLower);
    });
  }

  function applyFilters() {
    renderProducts(getFilteredProducts());
  }

  // --- Populate category dropdown ---
  function initCategories() {
    const select = document.getElementById('categoryFilter');
    if (!select) return;

    const categories = getCategories();
    categories.forEach(function (cat) {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      select.appendChild(opt);
    });

    select.addEventListener('change', applyFilters);
  }

  // --- Search (debounced) ---
  function initSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    let timeout;
    input.addEventListener('input', function () {
      clearTimeout(timeout);
      timeout = setTimeout(applyFilters, 200);
    });
  }

  // --- Init ---
  function init() {
    initTheme();
    updateCartCount();
    initCategories();
    initSearch();
    applyFilters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

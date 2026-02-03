/**
 * Cart Page - Mini E-Commerce
 * Handles: render cart, quantity update, remove, dynamic total, discount, localStorage
 */

(function () {
  'use strict';

  const CART_KEY = 'miniShopCart';
  const THEME_KEY = 'miniShopTheme';

  // Coupon codes: code -> { type: 'percent'|'fixed', value: number }
  const COUPONS = {
    SAVE10: { type: 'percent', value: 10 },
    SAVE20: { type: 'percent', value: 20 },
    FLAT5: { type: 'fixed', value: 5 },
    FLAT15: { type: 'fixed', value: 15 },
  };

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

  // --- Theme (same as main.js) ---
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

  function escapeHtml(text) {
    if (text == null) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatPrice(num) {
    return '$' + (typeof num === 'number' ? num.toFixed(2) : Number(num).toFixed(2));
  }

  // --- Discount logic ---
  function getDiscount(subtotal, code) {
    if (!code || !subtotal) return { amount: 0, message: '' };
    const upper = String(code).trim().toUpperCase();
    const coupon = COUPONS[upper];
    if (!coupon) return { amount: 0, message: 'Invalid coupon.' };

    let amount = 0;
    if (coupon.type === 'percent') {
      amount = (subtotal * coupon.value) / 100;
    } else if (coupon.type === 'fixed') {
      amount = Math.min(coupon.value, subtotal);
    }
    return { amount, message: 'Coupon applied.' };
  }

  // --- Render cart rows ---
  function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cartItems');
    const emptyEl = document.getElementById('emptyCart');
    const layout = document.querySelector('.cart-layout');

    if (!container) return;

    if (!cart.length) {
      container.innerHTML = '';
      if (emptyEl) emptyEl.classList.remove('hidden');
      if (layout) layout.classList.add('hidden');
      updateSummary(0, 0, null);
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');
    if (layout) layout.classList.remove('hidden');

    container.innerHTML = cart
      .map(function (item) {
        const id = item.id;
        const qty = Math.max(1, parseInt(item.qty, 10) || 1);
        const price = typeof item.price === 'number' ? item.price : parseFloat(item.price) || 0;
        const lineTotal = (price * qty).toFixed(2);
        return (
          '<div class="cart-row" data-id="' +
          id +
          '">' +
          '<span class="cart-row-emoji" aria-hidden="true">' +
          (item.image || '📦') +
          '</span>' +
          '<div class="cart-row-details">' +
          '<p class="cart-row-name">' +
          escapeHtml(item.name) +
          '</p>' +
          '<p class="cart-row-price">' +
          formatPrice(price) +
          ' each</p>' +
          '</div>' +
          '<div class="cart-row-actions">' +
          '<div class="qty-control">' +
          '<button type="button" class="qty-minus" data-id="' +
          id +
          '" aria-label="Decrease quantity">−</button>' +
          '<span class="qty-value">' +
          qty +
          '</span>' +
          '<button type="button" class="qty-plus" data-id="' +
          id +
          '" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="btn-remove" data-id="' +
          id +
          '">Remove</button>' +
          '</div>' +
          '<p class="cart-row-total">' +
          formatPrice(lineTotal) +
          '</p>' +
          '</div>'
        );
      })
      .join('');

    // Quantity and remove handlers
    container.querySelectorAll('.qty-minus').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = parseInt(btn.getAttribute('data-id'), 10);
        updateQty(id, -1);
      });
    });
    container.querySelectorAll('.qty-plus').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = parseInt(btn.getAttribute('data-id'), 10);
        updateQty(id, 1);
      });
    });
    container.querySelectorAll('.btn-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = parseInt(btn.getAttribute('data-id'), 10);
        removeItem(id);
      });
    });

    updateSummaryFromCart();
  }

  function updateQty(productId, delta) {
    const cart = getCart();
    const item = cart.find(function (i) { return i.id === productId; });
    if (!item) return;

    const current = Math.max(0, parseInt(item.qty, 10) || 1);
    const next = Math.max(0, current + delta);
    if (next === 0) {
      const idx = cart.indexOf(item);
      cart.splice(idx, 1);
    } else {
      item.qty = next;
    }
    saveCart(cart);
    renderCart();
  }

  function removeItem(productId) {
    const cart = getCart().filter(function (i) { return i.id !== productId; });
    saveCart(cart);
    renderCart();
  }

  // --- Summary and discount ---
  let appliedCoupon = null;

  function getSubtotal() {
    const cart = getCart();
    return cart.reduce(function (sum, item) {
      const price = typeof item.price === 'number' ? item.price : parseFloat(item.price) || 0;
      const qty = parseInt(item.qty, 10) || 1;
      return sum + price * qty;
    }, 0);
  }

  function updateSummary(subtotal, discountAmount, couponMessage) {
    const subtotalEl = document.getElementById('subtotal');
    const discountLine = document.getElementById('discountLine');
    const discountAmountEl = document.getElementById('discountAmount');
    const totalEl = document.getElementById('total');
    const messageEl = document.getElementById('couponMessage');

    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    const total = Math.max(0, subtotal - (discountAmount || 0));
    if (totalEl) totalEl.textContent = formatPrice(total);

    if (discountAmount > 0 && discountLine && discountAmountEl) {
      discountLine.style.display = 'flex';
      discountAmountEl.textContent = '-' + formatPrice(discountAmount);
    } else if (discountLine) {
      discountLine.style.display = 'none';
    }

    if (messageEl) {
      messageEl.textContent = couponMessage || '';
      messageEl.className = 'coupon-message' + (couponMessage ? (couponMessage.indexOf('Invalid') !== -1 ? ' error' : ' success') : '');
    }
  }

  function updateSummaryFromCart() {
    const subtotal = getSubtotal();
    const discount = appliedCoupon ? getDiscount(subtotal, appliedCoupon) : { amount: 0, message: '' };
    updateSummary(subtotal, discount.amount, appliedCoupon ? discount.message : '');
  }

  function initCoupon() {
    const input = document.getElementById('couponInput');
    const btn = document.getElementById('applyCoupon');
    const messageEl = document.getElementById('couponMessage');

    if (!btn || !input) return;

    btn.addEventListener('click', function () {
      const code = input.value.trim();
      appliedCoupon = code || null;
      const subtotal = getSubtotal();
      const result = getDiscount(subtotal, code);

      if (code && !result.amount && result.message) {
        messageEl.textContent = result.message;
        messageEl.className = 'coupon-message error';
        appliedCoupon = null;
      } else {
        messageEl.textContent = result.message;
        messageEl.className = 'coupon-message success';
      }
      updateSummary(subtotal, result.amount, result.message);
    });
  }

  // --- Init ---
  function init() {
    initTheme();
    updateCartCount();
    initCoupon();
    renderCart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

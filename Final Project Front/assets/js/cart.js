/* ============================================================
   Cart Drawer — production implementation
   Storage key : 'zen_cart'
   Cart item   : { id, name, price, image, qty }
   Public API  : window.ZenCart.addToCart(product)
   ============================================================ */

(function () {
  'use strict';

  const CART_KEY    = 'zen_cart';
  const TOAST_MS    = 3000;

  /* ── STORAGE ──────────────────────────────────────────── */

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (_) { return []; }
  }

  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
    catch (_) { console.warn('[ZEN Cart] localStorage unavailable.'); }
  }


  /* ── DATA OPERATIONS ─────────────────────────────────── */

  /**
   * Add product to cart. If already present → increment qty.
   * product must have: { id, name, price, images: [url, ...] }
   */
  function addToCart(product) {
    const cart     = getCart();
    const existing = cart.find(i => i.id == product.id);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id:    product.id,
        name:  product.name,
        price: Number(product.price),
        image: product.images[0],
        qty:   1,
      });
    }

    saveCart(cart);
    syncUI();
    showToast(product.name + ' added to cart!');
  }

  /** Remove item by id — animates row out first */
  function removeFromCart(id) {
    const el = document.querySelector(`.cart-item[data-id="${id}"]`);
    if (el) {
      el.classList.add('is-removing');
      el.addEventListener('animationend', () => {
        saveCart(getCart().filter(i => i.id != id));
        syncUI();
      }, { once: true });
    } else {
      saveCart(getCart().filter(i => i.id != id));
      syncUI();
    }
  }

  /** Change qty by delta (+1 / -1). Removes item if qty hits 0. */
  function updateQty(id, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id == id);
    if (!item) return;

    item.qty += delta;

    if (item.qty <= 0) {
      removeFromCart(id);
      return;
    }

    saveCart(cart);
    syncUI();
  }


  /* ── RENDER ──────────────────────────────────────────── */

  function itemHTML(item) {
    const linePrice = (item.price * item.qty).toFixed(2).replace(/\.00$/, '');
    return `
      <li class="cart-item" data-id="${item.id}">
        <div class="cart-item__img-wrap">
          <img class="cart-item__img"
               src="${item.image}"
               alt="${item.name}"
               loading="lazy">
        </div>
        <div class="cart-item__info">
          <button class="cart-item__remove"
                  data-id="${item.id}"
                  aria-label="Remove ${item.name}">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2 2L10 10M10 2L2 10"
                    stroke="white" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__price">$${linePrice}</p>
          <div class="cart-item__qty" role="group" aria-label="Quantity">
            <button class="cart-item__qty-btn"
                    data-id="${item.id}" data-action="decrease"
                    aria-label="Decrease quantity">−</button>
            <span class="cart-item__qty-value" aria-live="polite">${item.qty}</span>
            <button class="cart-item__qty-btn"
                    data-id="${item.id}" data-action="increase"
                    aria-label="Increase quantity">+</button>
          </div>
        </div>
      </li>`;
  }

  function renderDrawer() {
    const cart       = getCart();
    const elEmpty    = document.getElementById('cartEmpty');
    const elItems    = document.getElementById('cartItems');
    const elFooter   = document.getElementById('cartDrawerFooter');
    const elCount    = document.getElementById('cartDrawerCount');
    const elTotQty   = document.getElementById('cartTotalCount');
    const elTotPrice = document.getElementById('cartTotalPrice');
    if (!elEmpty || !elItems || !elFooter) return;

    const totalQty    = cart.reduce((s, i) => s + i.qty, 0);
    const totalAmount = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const priceStr    = '$' + totalAmount.toFixed(2).replace(/\.00$/, '');

    if (elCount)    elCount.textContent    = totalQty;
    if (elTotQty)   elTotQty.textContent   = totalQty;
    if (elTotPrice) elTotPrice.textContent = priceStr;

    if (cart.length === 0) {
      elEmpty.classList.add('is-visible');
      elItems.classList.remove('is-visible');
      elFooter.classList.remove('is-visible');
      elFooter.setAttribute('aria-hidden', 'true');
      elItems.innerHTML = '';
    } else {
      elEmpty.classList.remove('is-visible');
      elItems.classList.add('is-visible');
      elFooter.classList.add('is-visible');
      elFooter.removeAttribute('aria-hidden');
      elItems.innerHTML = cart.map(itemHTML).join('');
      bindItemEvents();
    }
  }

  function bindItemEvents() {
    document.querySelectorAll('.cart-item__remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
    });
    document.querySelectorAll('.cart-item__qty-btn').forEach(btn => {
      btn.addEventListener('click', () =>
        updateQty(btn.dataset.id, btn.dataset.action === 'increase' ? 1 : -1)
      );
    });
  }


  /* ── HEADER BADGE ────────────────────────────────────── */

  function updateHeaderBadge() {
    const cart  = getCart();
    const total = cart.reduce((s, i) => s + i.qty, 0);

    /* shared header span: "Cart (N)" */
    const span = document.querySelector('.site-header__cart-btn span');
    if (span) span.textContent = `Cart (${total})`;

    /* home.js badge (#cart-count) */
    const badge = document.getElementById('cart-count');
    if (badge) {
      badge.textContent   = total;
      badge.style.display = total > 0 ? 'flex' : 'none';
    }
  }


  /* ── SYNC (render + badge) ───────────────────────────── */

  function syncUI() {
    renderDrawer();
    updateHeaderBadge();
  }


  /* ── TOAST ───────────────────────────────────────────── */

  let _toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('cartToast');
    if (!toast) return;
    const msg = toast.querySelector('.cart-toast__message');
    if (msg) msg.textContent = message;

    if (_toastTimer) {
      clearTimeout(_toastTimer);
      toast.classList.remove('is-visible');
      setTimeout(() => _show(toast), 50);
    } else {
      _show(toast);
    }
  }

  function _show(toast) {
    toast.classList.add('is-visible');
    _toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      _toastTimer = null;
    }, TOAST_MS);
  }


  /* ── OPEN / CLOSE ────────────────────────────────────── */

  function openDrawer() {
    const drawer  = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (!drawer || !overlay) return;
    syncUI();
    drawer.classList.add('is-open');
    overlay.classList.add('is-open');
    drawer.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const drawer  = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (!drawer || !overlay) return;
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }


  /* ── INJECT DRAWER HTML ──────────────────────────────── */

  function injectDrawer() {
    if (document.getElementById('cartDrawer')) return; /* already injected */

    document.body.insertAdjacentHTML('beforeend', `
      <div class="cart-overlay" id="cartOverlay" aria-hidden="true"></div>

      <aside class="cart-drawer" id="cartDrawer"
             role="dialog" aria-modal="true"
             aria-label="Shopping cart" aria-hidden="true">

        <div class="cart-drawer__header">
          <h2 class="cart-drawer__title">Cart (<span id="cartDrawerCount">0</span>)</h2>
          <button class="cart-drawer__close" id="cartDrawerClose" aria-label="Close cart">
            &#x2715;
          </button>
        </div>

        <div class="cart-drawer__body">

          <div class="cart-empty" id="cartEmpty">
            <div class="cart-empty__icon" aria-hidden="true">
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                <rect x="14" y="28" width="52" height="40" rx="4"
                      stroke="#002E13" stroke-width="2" fill="#eaf2ec"/>
                <path d="M28 28 C28 18 52 18 52 28"
                      stroke="#002E13" stroke-width="2" fill="none" stroke-linecap="round"/>
                <path d="M32 50 Q40 58 48 50"
                      stroke="#002E13" stroke-width="2" fill="none" stroke-linecap="round"/>
                <circle cx="33" cy="44" r="2" fill="#002E13"/>
                <circle cx="47" cy="44" r="2" fill="#002E13"/>
                <line x1="8"  y1="16" x2="8"  y2="22"
                      stroke="#002E13" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="5"  y1="19" x2="11" y2="19"
                      stroke="#002E13" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="68" y1="12" x2="68" y2="16"
                      stroke="#002E13" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="66" y1="14" x2="70" y2="14"
                      stroke="#002E13" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="62" y1="6"  x2="62" y2="8"
                      stroke="#002E13" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="61" y1="7"  x2="63" y2="7"
                      stroke="#002E13" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <p class="cart-empty__title">Your cart is empty</p>
            <p class="cart-empty__sub">Check out our new products.</p>
            <a href="products.html" class="cart-empty__btn">Shop Now</a>
          </div>

          <ul class="cart-items" id="cartItems" aria-label="Cart items"></ul>

        </div>

        <div class="cart-drawer__footer" id="cartDrawerFooter" aria-hidden="true">
          <div class="cart-drawer__total">
            <span class="cart-drawer__total-label">
              Total (<span id="cartTotalCount">0</span> items)
            </span>
            <span class="cart-drawer__total-price" id="cartTotalPrice">$0</span>
          </div>
          <a href="checkout.html" class="cart-drawer__checkout-btn">
            Proceed to Checkout
          </a>
        </div>

      </aside>

      <div class="cart-toast" id="cartToast" role="status" aria-live="polite">
        <svg class="cart-toast__icon" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="8" stroke="white" stroke-width="1.5"/>
          <path d="M5.5 9L7.5 11L12.5 6.5"
                stroke="white" stroke-width="1.5"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="cart-toast__message">Added to cart!</span>
      </div>
    `);
    // ابحثي عن الجزء المسؤول عن الـ Footer في الـ Drawer وضعي هذا الزر
const checkoutBtnHtml = `
  <div class="cart-drawer__footer" style="padding: 20px; border-top: 1px solid #eee;">
    <button onclick="window.location.href='checkout.html'" class="checkout-btn" style="width:100%; background:var(--clr-primary); color:white; padding:15px; border:none; border-radius:4px; cursor:pointer; font-weight:600;">
      Proceed to Checkout
    </button>
  </div>
`;
  }


  /* ── FIX PRODUCT DETAILS ADD-TO-CART BUG ────────────── */
  /*
   * Original productdetails.js onclick saves an empty array to localStorage
   * (it never pushes the product). We completely replace that handler here.
   * cart.js loads BEFORE productdetails.js, so by the time productdetails.js
   * runs and sets its onclick, our zen:ready listener has already wired up
   * the correct behaviour via a MutationObserver fallback below.
   * We use document-level delegation to be timing-independent.
   */
  function fixDetailsAddToCart() {
    /* Guard: only run on the product details page */
    if (!window.location.pathname.includes('productdetails')) return;

    document.addEventListener('click', function handler(e) {
      const btn = e.target.closest('#addCartBtn');
      if (!btn) return;

      /* Collect product data already rendered in the DOM by productdetails.js */
      const name  = document.getElementById('productName')?.textContent?.trim();
      const price = parseFloat(
        document.getElementById('price')?.textContent?.replace('$', '')
      );
      const image = document.getElementById('mainImage')?.src;
      const idRaw = new URLSearchParams(window.location.search).get('id');
      const id    = idRaw ? parseInt(idRaw, 10) : null;

      if (!id || !name || isNaN(price) || !image) return;

      /* Prevent productdetails.js from running its own (broken) onclick */
      e.stopImmediatePropagation();

      addToCart({ id, name, price, images: [image] });
    }, true /* capture phase — fires before productdetails.js bubble handler */);
  }


  /* ── EVENT WIRING ────────────────────────────────────── */

  function initEvents() {
    /* Header cart button → open drawer */
    document.addEventListener('click', e => {
      if (e.target.closest('.site-header__cart-btn')) {
        e.preventDefault();
        openDrawer();
      }
    });

    /* Close button */
    document.addEventListener('click', e => {
      if (e.target.closest('#cartDrawerClose')) closeDrawer();
    });

    /* Overlay click */
    document.addEventListener('click', e => {
      if (e.target.id === 'cartOverlay') closeDrawer();
    });

    /* Escape key */
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeDrawer();
    });

    /* Cross-tab sync */
    window.addEventListener('storage', e => {
      if (e.key === CART_KEY) syncUI();
    });
  }


  /* ── PUBLIC API ──────────────────────────────────────── */

  window.ZenCart = {
    addToCart,
    removeFromCart,
    updateQty,
    openDrawer,
    closeDrawer,
    getCart,
    syncUI,
  };


  /* ── INIT ────────────────────────────────────────────── */

  function init() {
    injectDrawer();
    initEvents();
    fixDetailsAddToCart();
    syncUI();
    
  }

  document.addEventListener('zen:ready', init);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 0);
  }

}());
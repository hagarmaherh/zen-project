/* ZEN — home.js */

const DATA_URL = './assets/data/products.json';

/* ── card HTML template ── */
function cardHTML(p) {
  return `
    <article class="product-card" onclick="location.href='productdetails.html?id=${p.id}'">
      <img class="product-card__img" src="${p.images[0]}" alt="${p.name}">
      <p class="product-card__name">${p.name}</p>
      <p class="product-card__price">$${p.price}</p>
    </article>`;
}

/* ── load & render products ── */
async function loadProducts() {
  try {
    const data = await fetch(DATA_URL).then(r => r.json());

    const newTrack = document.querySelector('[data-track="new-arrivals"]');
    if (newTrack)
      newTrack.innerHTML = data.slice(-7).reverse().map(cardHTML).join('');

    const seasonTrack = document.querySelector('[data-track="season"]');
    if (seasonTrack)
      seasonTrack.innerHTML = data.filter(p => p.category === 'spray').slice(0, 7).map(cardHTML).join('');

    const popularGrid = document.getElementById('popular-grid');
    if (popularGrid)
      popularGrid.innerHTML = [...data].sort((a, b) => b.rating - a.rating).slice(0, 8).map(cardHTML).join('');

    initSliders();
  } catch (e) {
    console.warn('Could not load products:', e);
  }
}

/* ── slider buttons ── */
function initSliders() {
  document.querySelectorAll('.slider-section__wrap').forEach(wrap => {
    const track = wrap.querySelector('.slider-track');
    if (!track) return;

    wrap.querySelectorAll('.slider-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const card  = track.querySelector('.product-card');
        const cardW = card ? card.offsetWidth + 16 : 296;
        const max   = track.scrollWidth - track.clientWidth;
        const cur   = track.scrollLeft;

        if (btn.dataset.dir === 'next') {
          track.scrollTo({ left: cur >= max - 7 ? 0 : cur + cardW, behavior: 'smooth' });
        } else {
          track.scrollTo({ left: cur <= 7 ? max : cur - cardW, behavior: 'smooth' });
        }
      });
    });
  });
}

/* ── hamburger ── */
function initHamburger() {
  const btn = document.getElementById('hamburger-btn');
  const nav = document.querySelector('.site-header__nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.site-header__inner')) {
      btn.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    }
  });
}

/* ── cart count ── */
function updateCartCount() {
  try {
    const cart  = JSON.parse(localStorage.getItem('zen_cart') || '[]');
    const count = cart.reduce((s, i) => s + (i.qty || 1), 0);
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    badge.textContent   = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  } catch (_) {}
}

window.addEventListener('storage', updateCartCount);

/* ── init ── */
function init() {
  loadProducts();
  initHamburger();
  updateCartCount();
}



document.addEventListener('zen:ready', init);
document.addEventListener('DOMContentLoaded', () => setTimeout(init, 100));
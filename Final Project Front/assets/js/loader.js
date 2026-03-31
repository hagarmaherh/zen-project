async function loadLayout(id, path) {
  const container = document.getElementById(id);
  if (!container) return;
  
  try {
    const response = await fetch(path);
    const html = await response.text();
    container.innerHTML = html;
    
    // 
    document.dispatchEvent(new CustomEvent('componentLoaded', { detail: id }));
  } catch (e) {
    console.error(`Failed to load ${path}`, e);
  }
}

// 
loadLayout('header-placeholder', './assets/html/header.html');
loadLayout('footer-placeholder', './assets/html/footer.html');async function inject(id, path) {
  const el = document.getElementById(id);
  if (!el) return;
  try {
    const html = await fetch(path).then(r => r.text());
    const temp = document.createElement('div');
    temp.innerHTML = html;
    el.replaceWith(...temp.childNodes);
  } catch (e) {
    console.error(`Failed to load ${path}`, e);
  }
}

async function init() {
  await Promise.all([
    inject('header-placeholder', './assets/html/header.html'),
    inject('footer-placeholder', './assets/html/footer.html'),
  ]);

  /* light header للصفحات البيضا */
  const lightPages = ['products', 'productdetails', 'aboutus', 'cart', 'signin', 'register','checkout'];
  const header = document.getElementById('site-header');
  if (header && lightPages.some(p => window.location.pathname.includes(p))) {
    header.classList.add('site-header--light');
  }

  document.dispatchEvent(new CustomEvent('zen:ready'));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
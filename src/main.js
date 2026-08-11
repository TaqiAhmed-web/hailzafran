import { PRODUCTS_DATA } from './data/products.js';
import { BLOGS_DATA } from './data/blogs.js';

// Global App State
const state = {
  currentRoute: 'home',
  activeCategory: 'all',
  searchQuery: '',
  selectedProduct: null,
  selectedBlog: null
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initHeaderScroll();
  initRouting();
  initCatalogFilters();
  initBrewingCalculator();
  initModals();
  initContactForms();
  
  // Render Initial Data
  renderFeaturedProducts();
  renderCatalogProducts();
  renderBlogs();
});

/* ==========================================================================
   1. NAVIGATION & ROUTING SYSTEM
   ========================================================================== */
function initNavigation() {
  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerOverlay = document.getElementById('drawer-overlay');

  const openDrawer = () => {
    mobileDrawer.classList.add('open');
    drawerOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    mobileDrawer.classList.remove('open');
    drawerOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (menuToggleBtn) menuToggleBtn.addEventListener('click', openDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  const whatsappBtns = [
    document.getElementById('header-whatsapp-btn'),
    document.getElementById('footer-whatsapp-btn'),
    document.getElementById('mobile-drawer-whatsapp'),
    document.getElementById('cta-whatsapp-direct')
  ];

  whatsappBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        openWhatsAppMessage("السلام عليكم، أود الاستفسار عن منتجات هيل وزعفران للقهوة العربية الملكية.");
      });
    }
  });
}

function initHeaderScroll() {
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function initRouting() {
  document.addEventListener('click', (e) => {
    const routeTrigger = e.target.closest('[data-route]');
    if (routeTrigger) {
      e.preventDefault();
      const route = routeTrigger.getAttribute('data-route');
      const category = routeTrigger.getAttribute('data-category');
      
      navigateTo(route);

      if (category && route === 'products') {
        setCategoryFilter(category);
      }
    }
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (['home', 'products', 'about', 'blog', 'contact'].includes(hash)) {
      navigateTo(hash, false);
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  if (['home', 'products', 'about', 'blog', 'contact'].includes(initialHash)) {
    navigateTo(initialHash, false);
  }
}

function navigateTo(routeName, updateHash = true) {
  state.currentRoute = routeName;
  
  document.querySelectorAll('.page-view').forEach(view => {
    view.classList.remove('active');
  });

  const targetView = document.getElementById(`view-${routeName}`);
  if (targetView) {
    targetView.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    if (link.getAttribute('data-route') === routeName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  if (updateHash) {
    window.history.pushState(null, '', `#${routeName}`);
  }
}

/* ==========================================================================
   2. PRODUCTS RENDERING & CATALOG FILTERS
   ========================================================================== */
function renderFeaturedProducts() {
  const container = document.getElementById('home-featured-products-grid');
  if (!container) return;

  const featured = PRODUCTS_DATA.filter(p => p.isFeatured);
  container.innerHTML = featured.map(p => createProductCardMarkup(p)).join('');
  bindProductCardEvents(container);
}

function renderCatalogProducts() {
  const container = document.getElementById('catalog-products-grid');
  if (!container) return;

  let filtered = PRODUCTS_DATA;

  if (state.activeCategory !== 'all') {
    filtered = filtered.filter(p => p.category === state.activeCategory);
  }

  if (state.searchQuery.trim() !== '') {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.subtitle.toLowerCase().includes(query) ||
      p.shortDescription.toLowerCase().includes(query) ||
      p.categoryName.toLowerCase().includes(query)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: var(--color-white); border-radius: var(--radius-md); border: 1px solid var(--color-beige-subtle);">
        <i class="fa-solid fa-mug-saucer" style="font-size: 3rem; color: var(--color-gold-dark); margin-bottom: 16px;"></i>
        <h3 style="font-family: var(--font-serif); font-size: 1.6rem; color: var(--color-coffee-dark); margin-bottom: 8px;">لم يتم العثور على منتجات مطابقة</h3>
        <p style="color: var(--color-text-muted);">جرب البحث بكلمات أخرى أو اختر تصنيفاً مختلفاً من شريط التصفية.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(p => createProductCardMarkup(p)).join('');
  bindProductCardEvents(container);
}

function createProductCardMarkup(product) {
  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-thumb-wrapper">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <span class="product-category-tag">${product.categoryName}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-short-desc">${product.shortDescription}</p>
        
        <div class="product-meta-list">
          <div class="product-meta-item">
            <i class="fa-solid fa-weight-hanging" style="color: var(--color-gold-dark);"></i>
            <span>${product.defaultWeight}</span>
          </div>
          <div class="product-meta-item">
            <i class="fa-solid fa-location-dot" style="color: var(--color-gold-dark);"></i>
            <span>${product.origin.split('،')[0]}</span>
          </div>
        </div>

        <div class="product-card-footer">
          <button class="btn btn-dark view-details-btn" style="flex: 1; padding: 10px 16px; font-size: 0.9rem;">
            <i class="fa-solid fa-eye"></i>
            <span>عرض التفاصيل</span>
          </button>
          <button class="btn btn-whatsapp quick-wa-btn" title="طلب مباشر عبر الواتساب" style="padding: 10px 14px;">
            <i class="fa-brands fa-whatsapp"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function bindProductCardEvents(container) {
  container.querySelectorAll('.view-details-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      const productId = card.getAttribute('data-id');
      openProductModal(productId);
    });
  });

  container.querySelectorAll('.quick-wa-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      const productId = card.getAttribute('data-id');
      const product = PRODUCTS_DATA.find(p => p.id === productId);
      if (product) {
        openWhatsAppMessage(`السلام عليكم، أود طلب أو الاستفسار عن منتج (${product.name} - ${product.defaultWeight}).`);
      }
    });
  });
}

function initCatalogFilters() {
  const searchInput = document.getElementById('catalog-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderCatalogProducts();
    });
  }

  const filterPills = document.querySelectorAll('.filter-pill');
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const category = pill.getAttribute('data-filter');
      setCategoryFilter(category);
    });
  });
}

function setCategoryFilter(category) {
  state.activeCategory = category;
  
  document.querySelectorAll('.filter-pill').forEach(pill => {
    if (pill.getAttribute('data-filter') === category) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });

  renderCatalogProducts();
}

/* ==========================================================================
   3. PRODUCT MODAL VIEWER & INQUIRY GENERATOR
   ========================================================================== */
function openProductModal(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  state.selectedProduct = product;
  const modalContent = document.getElementById('product-modal-content');

  modalContent.innerHTML = `
    <div class="product-detail-layout">
      <div class="product-gallery">
        <div class="main-image-frame">
          <img id="modal-main-img" src="${product.image}" alt="${product.name}">
        </div>
        <div class="thumbs-row">
          ${product.gallery.map((img, idx) => `
            <div class="thumb-item ${idx === 0 ? 'active' : ''}" data-src="${img}">
              <img src="${img}" alt="${product.name}">
            </div>
          `).join('')}
        </div>
      </div>

      <div class="product-detail-info">
        <span class="detail-category">${product.categoryName}</span>
        <h2 class="detail-title">${product.name}</h2>
        <p class="detail-desc">${product.description}</p>

        <div class="spec-list">
          <div class="spec-row">
            <span class="spec-key">الأوزان المتاحة:</span>
            <span class="spec-val">${product.weightOptions.join(' / ')}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">درجة التحميص:</span>
            <span class="spec-val">${product.roastLevel}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">بلد المنشأ:</span>
            <span class="spec-val">${product.origin}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">المكونات:</span>
            <span class="spec-val">${product.ingredients.join(' ، ')}</span>
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          <h4 style="font-family: var(--font-serif); font-size: 1.1rem; color: var(--color-coffee-dark); margin-bottom: 8px;">طريقة التحضير الموصى بها:</h4>
          <ol style="padding-right: 20px; font-size: 0.92rem; color: var(--color-text-muted); line-height: 1.7;">
            ${product.brewingInstructions.map(step => `<li>${step}</li>`).join('')}
          </ol>
        </div>

        <div class="detail-actions">
          <button class="btn btn-whatsapp" id="modal-order-wa-btn" style="width: 100%; padding: 14px; font-size: 1.05rem;">
            <i class="fa-brands fa-whatsapp" style="font-size: 1.3rem;"></i>
            <span>طلب المنتج عبر الواتساب المباشر (+966 53 737 2147)</span>
          </button>
          <button class="btn btn-outline-gold" id="modal-inquiry-btn" style="width: 100%; padding: 14px; font-size: 1rem;">
            <i class="fa-solid fa-envelope-open-text"></i>
            <span>إرسال طلب معلومات / استفسار خاص</span>
          </button>
        </div>
      </div>
    </div>
  `;

  modalContent.querySelectorAll('.thumb-item').forEach(thumb => {
    thumb.addEventListener('click', () => {
      modalContent.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const src = thumb.getAttribute('data-src');
      document.getElementById('modal-main-img').src = src;
    });
  });

  document.getElementById('modal-order-wa-btn').addEventListener('click', () => {
    openWhatsAppMessage(`السلام عليكم، أود الاستفسار والطلب لمنتج (${product.name}). أرجو تزويدي بالخيارات المتاحة وطريقة التوصيل.`);
  });

  document.getElementById('modal-inquiry-btn').addEventListener('click', () => {
    closeModal('product-detail-modal');
    openInquiryModal(product);
  });

  openModal('product-detail-modal');
}

function openInquiryModal(product) {
  const title = document.getElementById('inquiry-modal-product-title');
  const inputId = document.getElementById('inquiry-product-id');

  if (title) title.textContent = `طلب استفسار عن: ${product.name}`;
  if (inputId) inputId.value = product.id;

  openModal('inquiry-modal');
}

/* ==========================================================================
   4. BLOG RENDERING & READER MODAL
   ========================================================================== */
function renderBlogs() {
  const homeContainer = document.getElementById('home-blogs-grid');
  const allContainer = document.getElementById('all-blogs-grid');

  const markup = BLOGS_DATA.map(blog => `
    <div class="blog-card" data-id="${blog.id}">
      <div class="blog-thumb">
        <img src="${blog.image}" alt="${blog.title}" loading="lazy">
      </div>
      <div class="blog-body">
        <div class="blog-meta">
          <span><i class="fa-regular fa-folder-open"></i> ${blog.category}</span>
          <span><i class="fa-regular fa-clock"></i> ${blog.readTime}</span>
        </div>
        <h3 class="blog-title">${blog.title}</h3>
        <p class="blog-summary">${blog.summary}</p>
        <button class="btn btn-outline-gold read-blog-btn" style="padding: 8px 18px; font-size: 0.88rem; width: 100%;">
          <span>اقرأ المقال الكامل</span>
          <i class="fa-solid fa-book-open"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (homeContainer) {
    homeContainer.innerHTML = BLOGS_DATA.slice(0, 3).map(blog => `
      <div class="blog-card" data-id="${blog.id}">
        <div class="blog-thumb">
          <img src="${blog.image}" alt="${blog.title}" loading="lazy">
        </div>
        <div class="blog-body">
          <div class="blog-meta">
            <span><i class="fa-regular fa-folder-open"></i> ${blog.category}</span>
            <span><i class="fa-regular fa-clock"></i> ${blog.readTime}</span>
          </div>
          <h3 class="blog-title">${blog.title}</h3>
          <p class="blog-summary">${blog.summary}</p>
          <button class="btn btn-outline-gold read-blog-btn" style="padding: 8px 18px; font-size: 0.88rem; width: 100%;">
            <span>اقرأ المقال الكامل</span>
            <i class="fa-solid fa-book-open"></i>
          </button>
        </div>
      </div>
    `).join('');
  }

  if (allContainer) {
    allContainer.innerHTML = markup;
  }

  document.querySelectorAll('.read-blog-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.blog-card');
      const blogId = card.getAttribute('data-id');
      openBlogReaderModal(blogId);
    });
  });
}

function openBlogReaderModal(blogId) {
  const blog = BLOGS_DATA.find(b => b.id === blogId);
  if (!blog) return;

  const content = document.getElementById('blog-reader-content');
  content.innerHTML = `
    <span class="section-tag"><i class="fa-solid fa-newspaper"></i> ${blog.category}</span>
    <h1 style="font-family: var(--font-serif); font-size: 2.2rem; color: var(--color-coffee-dark); margin: 12px 0;">${blog.title}</h1>
    <div style="font-size: 0.88rem; color: var(--color-text-muted); margin-bottom: 20px;">
      <span>نشر بتاريخ: ${blog.date}</span> • <span>${blog.readTime}</span>
    </div>
    <img src="${blog.image}" alt="${blog.title}">
    <div style="font-size: 1.05rem; line-height: 1.8; color: var(--color-text-main);">
      ${blog.content}
    </div>
  `;

  openModal('blog-reader-modal');
}

/* ==========================================================================
   5. INTERACTIVE BREWING CALCULATOR
   ========================================================================== */
function initBrewingCalculator() {
  const rangeInput = document.getElementById('cups-range-input');
  const cupsValDisplay = document.getElementById('cups-count-val');
  const resWater = document.getElementById('res-water');
  const resCoffee = document.getElementById('res-coffee');
  const resCardamom = document.getElementById('res-cardamom');

  if (!rangeInput) return;

  const updateCalc = () => {
    const cups = parseInt(rangeInput.value, 10);
    cupsValDisplay.textContent = `${cups} فناجين`;

    const waterMl = cups * 60;
    const coffeeGrams = Math.round(cups * 2.5);
    const cardamomSpoons = (cups * 0.125).toFixed(1);

    resWater.textContent = `${waterMl} مل`;
    resCoffee.textContent = `${coffeeGrams} جرام`;
    resCardamom.textContent = `${cardamomSpoons} ملعقة`;
  };

  rangeInput.addEventListener('input', updateCalc);
  updateCalc();
}

/* ==========================================================================
   6. CONTACT FORMS & MODAL CONTROL
   ========================================================================== */
function initContactForms() {
  const mainContactForm = document.getElementById('contact-form');
  const productInquiryForm = document.getElementById('product-inquiry-form');

  if (mainContactForm) {
    mainContactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alertSuccess("تم استلام استفسارك بنجاح! سينواصل معك فريق هيل وزعفران في أقرب وقت.");
      mainContactForm.reset();
    });
  }

  if (productInquiryForm) {
    productInquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal('inquiry-modal');
      alertSuccess("تم إرسال طلب المعومات عن المنتج بنجاح. شاطرونك اهتمامك ونعتز بتقديم الخدمة لك.");
      productInquiryForm.reset();
    });
  }
}

function initModals() {
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });

  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      const backdrop = btn.closest('.modal-backdrop');
      if (backdrop) closeModal(backdrop.id);
    });
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function alertSuccess(message) {
  alert(`☕ هيل وزعفران\n\n${message}`);
}

function openWhatsAppMessage(text) {
  const phone = "966537372147";
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

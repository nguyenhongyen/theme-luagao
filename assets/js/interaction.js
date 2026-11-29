import gsap from 'gsap';
import { PRODUCTS, BLOG_POSTS } from './data.js';
import { scrollToTarget } from './lenis.js';

export function initInteractions() {
  initHeaderScroll();
  initMobileDrawer();
  initAnchorLinks();
  initPageTransitions();
  initProductCatalogPage();
  initProductDetailPage();
  initBlogPage();
  initBlogDetailPage();
  initInquiryForm();
  initNewsletterForm();
  initBackToTop();
}

function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const isTransparentMode = header.classList.contains('is-transparent');

  const updateHeader = () => {
    if (window.scrollY > 48) {
      header.classList.add('is-scrolled');
      header.classList.remove('is-transparent');
    } else {
      header.classList.remove('is-scrolled');
      if (isTransparentMode) {
        header.classList.add('is-transparent');
      }
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Active nav highlight based on scroll sections on Home page
  const navLinks = document.querySelectorAll('.header-nav-link[data-section]');
  if (navLinks.length) {
    const sections = Array.from(navLinks)
      .map((link) => ({
        link,
        el: document.getElementById(link.dataset.section || ''),
      }))
      .filter((item) => item.el);

    const onScrollSpy = () => {
      const scrollPos = window.scrollY + 140;
      let currentId = sections[0]?.el?.id || '';
      sections.forEach(({ el }) => {
        if (el && el.offsetTop <= scrollPos) {
          currentId = el.id;
        }
      });
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === currentId);
      });
    };

    window.addEventListener('scroll', onScrollSpy, { passive: true });
    onScrollSpy();
  }
}

function initMobileDrawer() {
  const toggleBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggleBtn || !closeBtn || !drawer) return;

  const drawerLinks = drawer.querySelectorAll('.mobile-drawer-link, .mobile-drawer-cta');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const openMenu = () => {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');

    if (prefersReducedMotion) return;

    gsap.fromTo(drawer, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    gsap.fromTo(
      drawerLinks,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, delay: 0.08, ease: 'power3.out' }
    );
  };

  const closeMenu = () => {
    drawer.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');

    if (prefersReducedMotion) {
      drawer.classList.remove('is-open');
      return;
    }

    gsap.to(drawer, {
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        drawer.classList.remove('is-open');
        gsap.set(drawer, { clearProps: 'opacity' });
      },
    });
  };

  toggleBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  drawerLinks.forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

function initAnchorLinks() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetEl = document.querySelector(href);
      if (targetEl) {
        e.preventDefault();
        scrollToTarget(href);
      }
    });
  });
}

function initPageTransitions() {
  const veil = document.querySelector('.page-transition-veil');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!veil || prefersReducedMotion) return;

  document.querySelectorAll('a[href$=".html"], a[href*=".html?"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || link.target === '_blank') return;
      e.preventDefault();
      gsap.to(veil, {
        scaleY: 1,
        duration: 0.35,
        ease: 'power3.inOut',
        onComplete: () => {
          window.location.href = href;
        },
      });
    });
  });
}

function initProductCatalogPage() {
  const grid = document.getElementById('products-catalog-grid');
  if (!grid) return;

  const filterButtons = document.querySelectorAll('.js-product-filter');

  const renderProducts = (category) => {
    const filtered =
      category === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);

    grid.innerHTML = filtered
      .map(
        (product) => `
        <div class="col-md-6 col-lg-4">
          <article class="product-card w-100 h-100">
            <div class="product-card-media media-frame media-frame--cream">
              <img src="${product.image}" alt="${product.name}" loading="lazy" referrerpolicy="no-referrer" />
            </div>
            <div class="product-card-body">
              <div class="product-meta-line">${product.categoryLabel} · ${product.origin}</div>
              <h2 class="product-card-title">${product.name}</h2>
              <p class="product-card-desc">${product.shortDesc}</p>
              <div class="product-specs-list tabular-nums">
                <div>
                  <span class="product-spec-label">Độ ẩm tối đa</span>
                  <span class="product-spec-val">${product.moisture}</span>
                </div>
                <div>
                  <span class="product-spec-label">Tỷ lệ tấm</span>
                  <span class="product-spec-val">${product.brokenRate}</span>
                </div>
              </div>
              <div class="product-card-actions">
                <a href="product-detail.html?slug=${product.slug}" class="btn-hv btn-hv--green btn-hv--sm flex-grow-1">Xem chi tiết</a>
                <a href="contact.html?product=${encodeURIComponent(product.name)}" class="btn-hv btn-hv--outline-dark btn-hv--sm">Báo giá</a>
              </div>
            </div>
          </article>
        </div>
      `
      )
      .join('');
  };

  renderProducts('all');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderProducts(btn.dataset.filter || 'all');
    });
  });
}

function initProductDetailPage() {
  const container = document.getElementById('product-detail-container');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || 'st25';
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];

  document.title = `${product.name} — Hương Việt Rice`;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('detail-category', `${product.categoryLabel} · ${product.origin}`);
  setText('detail-title', product.name);
  setText('detail-english', product.englishName);
  setText('detail-desc', product.fullDesc);
  setText('spec-moisture', product.moisture);
  setText('spec-broken', product.brokenRate);
  setText('spec-length', product.grainLength);
  setText('spec-purity', product.purity);
  setText('spec-packaging', product.packaging);
  setText('spec-moq', product.moq);

  const imgEl = document.getElementById('detail-image');
  if (imgEl) {
    imgEl.src = product.image;
    imgEl.alt = product.name;
  }

  const quoteBtn = document.getElementById('detail-quote-btn');
  if (quoteBtn) {
    quoteBtn.href = `contact.html?product=${encodeURIComponent(product.name)}`;
  }

  const relatedGrid = document.getElementById('related-products-grid');
  if (relatedGrid) {
    const others = PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 3);
    relatedGrid.innerHTML = others
      .map(
        (item) => `
        <div class="col-md-4">
          <article class="product-card w-100 h-100">
            <div class="product-card-media media-frame media-frame--cream">
              <img src="${item.image}" alt="${item.name}" loading="lazy" referrerpolicy="no-referrer" />
            </div>
            <div class="product-card-body">
              <div class="product-meta-line">${item.categoryLabel}</div>
              <h3 class="product-card-title h5">${item.name}</h3>
              <p class="product-card-desc">${item.shortDesc}</p>
              <a href="product-detail.html?slug=${item.slug}" class="btn-hv btn-hv--outline-dark btn-hv--sm mt-auto">Xem thông số</a>
            </div>
          </article>
        </div>
      `
      )
      .join('');
  }
}

function initBlogPage() {
  const grid = document.getElementById('blog-list-grid');
  if (!grid) return;

  grid.innerHTML = BLOG_POSTS.map(
    (post) => `
      <div class="col-md-6 col-lg-4">
        <article class="blog-sub-card">
          <a href="blog-detail.html?slug=${post.slug}" class="blog-sub-media media-frame">
            <img src="${post.image}" alt="${post.title}" loading="lazy" referrerpolicy="no-referrer" />
          </a>
          <div class="blog-card-body">
            <div class="blog-meta-text">${post.category} · ${post.date} · ${post.readTime}</div>
            <h2 class="blog-card-title">
              <a href="blog-detail.html?slug=${post.slug}">${post.title}</a>
            </h2>
            <p class="text-muted small mb-4">${post.excerpt}</p>
            <a href="blog-detail.html?slug=${post.slug}" class="btn-hv btn-hv--outline-dark btn-hv--sm mt-auto align-self-start">Đọc bài viết</a>
          </div>
        </article>
      </div>
    `
  ).join('');
}

function initBlogDetailPage() {
  const articleEl = document.getElementById('blog-detail-article');
  if (!articleEl) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || BLOG_POSTS[0].slug;
  const post = BLOG_POSTS.find((p) => p.slug === slug) || BLOG_POSTS[0];

  document.title = `${post.title} — Hương Việt Rice`;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('article-meta', `${post.category} · ${post.date} · ${post.readTime}`);
  setText('article-title', post.title);
  setText('article-excerpt', post.excerpt);

  const heroImg = document.getElementById('article-image');
  if (heroImg) {
    heroImg.src = post.image;
    heroImg.alt = post.title;
  }

  const bodyEl = document.getElementById('article-body');
  if (bodyEl) {
    bodyEl.innerHTML = post.content.map((p) => `<p class="mb-4 fs-5 lh-lg">${p}</p>`).join('');
  }
}

function initInquiryForm() {
  const form = document.getElementById('export-inquiry-form');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const preselectedProduct = params.get('product');
  const productSelect = form.querySelector('#inquiry-product');
  if (preselectedProduct && productSelect) {
    Array.from(productSelect.options).forEach((opt) => {
      if (opt.value.toLowerCase() === preselectedProduct.toLowerCase()) {
        opt.selected = true;
      }
    });
  }

  const feedbackEl = document.getElementById('inquiry-feedback');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateField = (field) => {
    const value = field.value.trim();
    let valid = true;

    if (field.hasAttribute('required') && !value) {
      valid = false;
    } else if (field.type === 'email' && value && !emailRegex.test(value)) {
      valid = false;
    }

    field.classList.toggle('is-invalid', !valid);
    return valid;
  };

  const fields = form.querySelectorAll('input, select, textarea');
  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isFormValid = true;
    fields.forEach((field) => {
      if (!validateField(field)) {
        isFormValid = false;
      }
    });

    if (!feedbackEl) return;

    if (!isFormValid) {
      feedbackEl.className = 'hv-form-feedback is-error';
      feedbackEl.textContent =
        'Vui lòng kiểm tra và điền đầy đủ các trường bắt buộc (bao gồm định dạng email hợp lệ).';
      return;
    }

    const name = form.querySelector('#inquiry-name')?.value.trim() || 'Quý đối tác';
    const selectedRice = productSelect?.value || 'Sản phẩm gạo xuất khẩu';
    feedbackEl.className = 'hv-form-feedback is-success';
    feedbackEl.textContent = `Cảm ơn ${name}. Yêu cầu báo giá cho "${selectedRice}" đã được ghi nhận. Bộ phận Xuất khẩu sẽ phản hồi qua email trong vòng 24 giờ làm việc.`;
    form.reset();
    fields.forEach((f) => f.classList.remove('is-invalid'));
  });
}

function initNewsletterForm() {
  const form = document.getElementById('footer-newsletter-form');
  if (!form) return;

  const input = form.querySelector('input[type="email"]');
  const feedback = document.getElementById('newsletter-feedback');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input || !feedback) return;
    const email = input.value.trim();

    if (!emailRegex.test(email)) {
      feedback.textContent = 'Vui lòng nhập địa chỉ email hợp lệ.';
      feedback.className = 'newsletter-feedback is-error';
      return;
    }

    feedback.textContent = 'Đã đăng ký nhận bản tin thị trường gạo định kỳ.';
    feedback.className = 'newsletter-feedback is-success';
    form.reset();
  });
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  btn.addEventListener('click', () => scrollToTarget(0));
}

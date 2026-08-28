/**
 * ARGENT 925 — Main Application Controller
 * Manages Selection Drawer, Quick View Modals, Search, and Micro-interactions (Price-Free Luxury Catalog)
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. PRODUCT DATABASE
  // --------------------------------------------------------------------------
  const PRODUCTS = [
    {
      id: 'chevalier-01',
      title: 'Bague Chevalier Signature',
      category: 'Bagues',
      image: 'assets/products/ring-signet.jpg',
      material: 'Argent 925/1000 Massif & Détails Or',
      finish: 'Poli Miroir & Inset Oxydé',
      weight: '24.5g',
      hallmark: 'Poinçon d\'État & Maître',
      description: 'Une présence sculpturale taillée dans la masse d\'argent 925 pur avec finitions précieuses. Les arêtes biseautées contrastent avec la gravure centrale travaillée à la main dans notre atelier.'
    },
    {
      id: 'anneau-01',
      title: 'Anneau Sculpté Brut',
      category: 'Bagues',
      image: 'assets/products/ring-statement.jpg',
      material: 'Argent 925/1000',
      finish: 'Brossé Artisanal',
      weight: '18.2g',
      hallmark: 'Poinçon de Maître',
      description: 'L\'expression pure de la matière. La texture rugueuse rappelle l\'argent en fusion figé dans la roche, offrant un toucher unique et masculin.'
    },
    {
      id: 'gothic-01',
      title: 'Bague Sceau Gothique',
      category: 'Bagues',
      image: 'assets/products/ring-gothic.jpg',
      material: 'Argent 925/1000 & Patine Noire',
      finish: 'Vieilli & Poli Main',
      weight: '28.0g',
      hallmark: 'Poinçon 925',
      description: 'Inspirée de l\'architecture ogivale sacrée. L\'alliance de l\'argent massif poli et des creux patinés confère une aura d\'héritage intemporel.'
    },
    {
      id: 'cuban-01',
      title: 'Bracelet Gourmette Cuban 925',
      category: 'Bracelets',
      image: 'assets/products/bracelet-cuban.jpg',
      material: 'Argent Sterling 925 Massif',
      finish: 'Maillons Pleins Polis',
      weight: '64.0g',
      hallmark: 'Fermoir Boîte Cliqué 925',
      description: 'Le classique masculin réinventé avec une densité souveraine. Chaque maillon est assemblé et biseauté à la main pour une fluidité parfaite sur le poignet.'
    },
    {
      id: 'pendant-01',
      title: 'Pendentif Croix Architecturale',
      category: 'Pendentifs',
      image: 'assets/products/pendant-cross.jpg',
      material: 'Argent 925 Pur',
      finish: 'Finition Satinée & Arêtes Or',
      weight: '21.0g',
      hallmark: 'Poinçon Certifié',
      description: 'Lignes franches et biseaux acérés. Un talisman géométrique d\'une sobriété absolue livré avec sa bélière invisible renforcée.'
    },
    {
      id: 'chain-01',
      title: 'Chaîne Forçat Biseautée',
      category: 'Chaînes',
      image: 'assets/products/chain-link.jpg',
      material: 'Argent 925/1000',
      finish: 'Finition Diamantée',
      weight: '38.5g',
      hallmark: 'Poinçon Atelier',
      description: 'Chaque facette reflète la lumière avec une rigueur géométrique. Conçue pour être portée seule ou accueillir un pendentif de caractère.'
    },
    {
      id: 'faceted-01',
      title: 'Chevalière Facettée Minimaliste',
      category: 'Bagues',
      image: 'assets/products/ring-sculpted.jpg',
      material: 'Argent 925/1000',
      finish: 'Micro-Sablé & Chanfreins Polis',
      weight: '19.8g',
      hallmark: 'Poinçon 925',
      description: 'L\'architecture contemporaine au service de l\'épure. Des plans inclinés conçus pour capter subtilement la moindre réflexion lumineuse.'
    }
  ];

  // --------------------------------------------------------------------------
  // 2. SELECTION / RESERVATION DRAWER
  // --------------------------------------------------------------------------
  let cart = [
    {
      product: PRODUCTS[0],
      quantity: 1,
      size: '62'
    }
  ];

  const cartDrawer = document.getElementById('cartDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const cartTrigger = document.getElementById('cartTrigger');
  const cartClose = document.getElementById('cartClose');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartCountBadges = document.querySelectorAll('.cart-count');

  function updateCartUI() {
    // Total Count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountBadges.forEach(badge => badge.textContent = totalCount);

    // Render Items
    if (cartItemsContainer) {
      if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
          <div style="text-align: center; padding: 4rem 1rem; color: var(--silver-500);">
            <p style="font-family: var(--font-heading); font-size: 1.5rem; color: var(--gold-200); margin-bottom: 0.5rem;">Votre sélection est vide</p>
            <p style="font-size: 0.85rem;">Découvrez notre collection de haute joaillerie pour homme en argent 925.</p>
          </div>
        `;
        return;
      }

      cartItemsContainer.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
          <img src="${item.product.image}" alt="${item.product.title}" class="cart-item-img">
          <div class="cart-item-info">
            <h4>${item.product.title}</h4>
            <p>Taille: ${item.size} — ${item.product.material}</p>
            <div style="font-size: 0.75rem; color: var(--gold-300); margin-top: 0.3rem; letter-spacing: 0.1em; text-transform: uppercase;">Pièce réservée (${item.quantity})</div>
          </div>
          <button class="cart-item-remove" data-cart-index="${index}" title="Supprimer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      `).join('');

      // Bind Remove Buttons
      cartItemsContainer.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-cart-index'), 10);
          removeFromCart(idx);
        });
      });
    }
  }

  function openCart() {
    cartDrawer.classList.add('active');
    drawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('active');
    drawerBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  function addToCart(productId, size = '60') {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.product.id === productId && item.size === size);
    if (existing) {
      existing.quantity++;
    } else {
      cart.push({ product, quantity: 1, size });
    }

    updateCartUI();
    openCart();
  }

  function removeFromCart(index) {
    if (index >= 0 && index < cart.length) {
      cart.splice(index, 1);
      updateCartUI();
    }
  }

  if (cartTrigger) cartTrigger.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', () => {
      closeCart();
      closeQuickView();
      closeSearch();
    });
  }

  // Bind Add to Selection Buttons across page
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-to-cart]');
    if (addBtn) {
      const pid = addBtn.getAttribute('data-add-to-cart');
      addToCart(pid);
    }
  });

  updateCartUI();

  // --------------------------------------------------------------------------
  // 3. QUICK VIEW MODAL
  // --------------------------------------------------------------------------
  const quickViewModal = document.getElementById('quickViewModal');
  const quickViewContent = document.getElementById('quickViewContent');
  const quickViewClose = document.getElementById('quickViewClose');

  function openQuickView(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product || !quickViewContent) return;

    quickViewContent.innerHTML = `
      <div class="quickview-grid">
        <div class="quickview-media">
          <img src="${product.image}" alt="${product.title}">
        </div>
        <div class="quickview-details">
          <div class="label-gold" style="margin-bottom: 0.5rem;">${product.category} — 925 STERLING SILVER</div>
          <h3 style="font-size: 2.2rem; margin-bottom: 1.2rem; color: var(--silver-100);">${product.title}</h3>
          <p style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.7; margin-bottom: 2rem;">
            ${product.description}
          </p>
          <div class="editorial-specs-grid" style="margin-bottom: 2rem;">
            <div class="spec-item">
              <span class="spec-label">Métal</span>
              <span class="spec-val">${product.material}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Poids indicatif</span>
              <span class="spec-val">${product.weight}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Finition</span>
              <span class="spec-val">${product.finish}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Poinçon officiel</span>
              <span class="spec-val">${product.hallmark}</span>
            </div>
          </div>
          <button class="btn-luxury btn-luxury-solid" data-add-to-cart="${product.id}" style="width: 100%;">
            AJOUTER À MA SÉLECTION
          </button>
        </div>
      </div>
    `;

    quickViewModal.classList.add('active');
    drawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeQuickView() {
    if (quickViewModal) quickViewModal.classList.remove('active');
    if (!cartDrawer.classList.contains('active') && !searchModal.classList.contains('active')) {
      drawerBackdrop.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (quickViewClose) quickViewClose.addEventListener('click', closeQuickView);

  document.addEventListener('click', (e) => {
    const qvBtn = e.target.closest('[data-quick-view]');
    if (qvBtn) {
      const pid = qvBtn.getAttribute('data-quick-view');
      openQuickView(pid);
    }
  });

  // --------------------------------------------------------------------------
  // 4. LIVE SEARCH MODAL
  // --------------------------------------------------------------------------
  const searchModal = document.getElementById('searchModal');
  const searchTrigger = document.getElementById('searchTrigger');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');
  const searchResultsGrid = document.getElementById('searchResultsGrid');

  function openSearch() {
    if (searchModal) {
      searchModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      setTimeout(() => { if (searchInput) searchInput.focus(); }, 150);
    }
  }

  function closeSearch() {
    if (searchModal) {
      searchModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function renderSearchResults(query) {
    if (!searchResultsGrid) return;
    const q = query.trim().toLowerCase();
    const filtered = PRODUCTS.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
      searchResultsGrid.innerHTML = `<p style="grid-column: span 3; text-align: center; color: var(--silver-500); padding: 3rem;">Aucun bijou trouvé pour "${query}".</p>`;
      return;
    }

    searchResultsGrid.innerHTML = filtered.map(p => `
      <div class="search-result-card" style="background: var(--bg-secondary); border: 1px solid var(--gold-border); padding: 1rem; cursor: pointer;" data-quick-view="${p.id}">
        <img src="${p.image}" alt="${p.title}" style="width: 100%; aspect-ratio: 1; object-fit: cover; margin-bottom: 0.8rem;">
        <span class="label-gold" style="font-size: 0.65rem;">${p.category}</span>
        <h4 style="font-family: var(--font-heading); font-size: 1.15rem; color: var(--silver-100); margin: 0.3rem 0;">${p.title}</h4>
        <div style="font-size: 0.75rem; color: var(--gold-200); text-transform: uppercase; letter-spacing: 0.1em;">Découvrir la pièce</div>
      </div>
    `).join('');
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });
  }

  // --------------------------------------------------------------------------
  // 5. CUSTOM CURSOR
  // --------------------------------------------------------------------------
  const cursor = document.getElementById('customCursor');
  const cursorFollower = document.getElementById('customCursorFollower');

  if (cursor && cursorFollower && window.innerWidth > 1024) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    const updateFollower = () => {
      followerX += (mouseX - followerX) * 0.15;
      followerY += (mouseY - followerY) * 0.15;
      cursorFollower.style.transform = `translate(${followerX}px, ${followerY}px)`;
      requestAnimationFrame(updateFollower);
    };
    updateFollower();

    const interactiveSelectors = 'a, button, input, .carousel-3d-card, .category-card, .editorial-media, .hero-viewer-wrapper';
    document.querySelectorAll(interactiveSelectors).forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // --------------------------------------------------------------------------
  // 6. SCROLL NAVIGATION & REVEALS
  // --------------------------------------------------------------------------
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  // Mobile Menu Fullscreen
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      mobileNav.classList.toggle('active');
    });

    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('active');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 7. INITIALIZE 360 FRAME VIEWER & THREE.JS
  // --------------------------------------------------------------------------
  const heroFramesCanvas = document.getElementById('heroFramesCanvas');
  if (heroFramesCanvas && window.Jewelry360Viewer) {
    window.hero360Instance = new window.Jewelry360Viewer({
      canvas: heroFramesCanvas,
      totalFrames: 36,
      framePath: 'assets/hero-frames/ring_360_',
      frameExt: '.jpg',
      autoRotateSpeed: 0.08
    });
  }

  // Featured 3D WebGL Spotlight (Three.js)
  const featuredCanvas = document.getElementById('featured3dCanvas');
  if (featuredCanvas && window.LuxuryRing3DViewer) {
    window.featuredViewerInstance = new window.LuxuryRing3DViewer('featured3dCanvas', {
      autoRotate: true,
      autoRotateSpeed: 0.006,
      interactive: true
    });
  }

  // 3D Carousel Showcase
  const carouselContainer = document.getElementById('productCarousel3D');
  if (carouselContainer && window.Product3DCarousel) {
    window.carouselInstance = new window.Product3DCarousel(carouselContainer);
  }
});

/**
 * ARGENT 925 — 3D Spatial Product Carousel
 * Manages 3D depth perspective, rotations, and spatial positioning
 */

class Product3DCarousel {
  constructor(containerId, options = {}) {
    this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    if (!this.container) return;

    this.track = this.container.querySelector('.carousel-3d-track');
    this.cards = Array.from(this.container.querySelectorAll('.carousel-3d-card'));
    this.dots = Array.from(this.container.querySelectorAll('.carousel-dot'));
    this.btnPrev = this.container.querySelector('.carousel-prev');
    this.btnNext = this.container.querySelector('.carousel-next');

    this.currentIndex = options.initialIndex || 0;
    this.totalCards = this.cards.length;
    this.isAnimating = false;

    // Gesture Handling
    this.startX = 0;
    this.isSwiping = false;

    this.init();
  }

  init() {
    this.updateCarousel();
    this.bindEvents();
  }

  bindEvents() {
    if (this.btnPrev) {
      this.btnPrev.addEventListener('click', () => this.prev());
    }

    if (this.btnNext) {
      this.btnNext.addEventListener('click', () => this.next());
    }

    // Direct card clicks
    this.cards.forEach((card, index) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-btn-add') || e.target.closest('.card-btn-quick')) {
          return; // Let CTA actions bubble to main.js
        }
        if (index !== this.currentIndex) {
          this.goTo(index);
        }
      });
    });

    // Pagination Dots
    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => this.goTo(index));
    });

    // Touch & Swipe
    this.track.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.startX = e.touches[0].clientX;
        this.isSwiping = true;
      }
    }, { passive: true });

    this.track.addEventListener('touchend', (e) => {
      if (!this.isSwiping) return;
      this.isSwiping = false;
      const endX = e.changedTouches[0].clientX;
      const diff = this.startX - endX;

      if (diff > 45) {
        this.next();
      } else if (diff < -45) {
        this.prev();
      }
    });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      const rect = this.container.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;

      if (e.key === 'ArrowLeft') {
        this.prev();
      } else if (e.key === 'ArrowRight') {
        this.next();
      }
    });
  }

  next() {
    this.goTo((this.currentIndex + 1) % this.totalCards);
  }

  prev() {
    this.goTo((this.currentIndex - 1 + this.totalCards) % this.totalCards);
  }

  goTo(index) {
    if (this.isAnimating || index === this.currentIndex) return;
    this.currentIndex = index;
    this.updateCarousel();
  }

  updateCarousel() {
    const total = this.totalCards;
    const current = this.currentIndex;

    this.cards.forEach((card, i) => {
      let offset = i - current;

      // Handle wrapping for circular layout
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      card.classList.remove('active', 'prev', 'next', 'hidden');

      if (offset === 0) {
        // Active Center Card
        card.classList.add('active');
        card.style.transform = `translateX(0) translateZ(0) rotateY(0deg) scale(1)`;
        card.style.opacity = '1';
        card.style.zIndex = '10';
        card.style.filter = 'none';
        card.style.pointerEvents = 'auto';
      } else if (offset === 1) {
        // Next Card (Right)
        card.classList.add('next');
        card.style.transform = `translateX(60%) translateZ(-160px) rotateY(-26deg) scale(0.85)`;
        card.style.opacity = '0.55';
        card.style.zIndex = '5';
        card.style.filter = 'brightness(0.7) blur(1px)';
        card.style.pointerEvents = 'auto';
      } else if (offset === -1) {
        // Prev Card (Left)
        card.classList.add('prev');
        card.style.transform = `translateX(-60%) translateZ(-160px) rotateY(26deg) scale(0.85)`;
        card.style.opacity = '0.55';
        card.style.zIndex = '5';
        card.style.filter = 'brightness(0.7) blur(1px)';
        card.style.pointerEvents = 'auto';
      } else if (offset === 2) {
        // Far Right Card
        card.style.transform = `translateX(110%) translateZ(-320px) rotateY(-40deg) scale(0.7)`;
        card.style.opacity = '0.2';
        card.style.zIndex = '2';
        card.style.filter = 'brightness(0.4) blur(2px)';
        card.style.pointerEvents = 'none';
      } else if (offset === -2) {
        // Far Left Card
        card.style.transform = `translateX(-110%) translateZ(-320px) rotateY(40deg) scale(0.7)`;
        card.style.opacity = '0.2';
        card.style.zIndex = '2';
        card.style.filter = 'brightness(0.4) blur(2px)';
        card.style.pointerEvents = 'none';
      } else {
        // Hidden Cards
        card.classList.add('hidden');
        card.style.transform = `translateX(${offset * 120}%) translateZ(-500px) scale(0.5)`;
        card.style.opacity = '0';
        card.style.zIndex = '1';
        card.style.pointerEvents = 'none';
      }
    });

    // Update Dots
    this.dots.forEach((dot, i) => {
      if (i === current) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }
}

window.Product3DCarousel = Product3DCarousel;

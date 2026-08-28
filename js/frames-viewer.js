/**
 * ARGENT 925 — Cinematic 360° Jewelry Frame Engine
 * Full Hero scroll transition, inertia drag, and camera dolly effect
 */

class Jewelry360Viewer {
  constructor(options = {}) {
    this.canvas = options.canvas || document.getElementById('heroFramesCanvas');
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.container = options.container || this.canvas.parentElement;
    this.heroSection = document.getElementById('hero');
    this.totalFrames = options.totalFrames || 36;
    this.framePath = options.framePath || 'assets/hero-frames/ring_360_';
    this.frameExt = options.frameExt || '.jpg';
    
    this.images = [];
    this.loadedCount = 0;
    this.currentFrame = 0;
    this.targetFrame = 0;
    
    // Physics & Interaction State
    this.isDragging = false;
    this.startX = 0;
    this.lastX = 0;
    this.velocity = 0;
    this.autoRotateSpeed = options.autoRotateSpeed !== undefined ? options.autoRotateSpeed : 0.07;
    this.isAutoRotating = true;
    this.zoom = 1;
    this.targetZoom = 1;
    
    // Scroll Sync Transition across entire Hero
    this.scrollSync = true;
    
    this.init();
  }

  init() {
    this.resize();
    this.preloadFrames();
    this.bindEvents();
    this.renderLoop();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    this.drawCurrentFrame();
  }

  preloadFrames() {
    for (let i = 1; i <= this.totalFrames; i++) {
      const img = new Image();
      const num = String(i).padStart(2, '0');
      img.src = `${this.framePath}${num}${this.frameExt}`;
      img.onload = () => {
        this.loadedCount++;
        if (this.loadedCount === 1) {
          this.drawCurrentFrame();
        }
      };
      this.images.push(img);
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    // Mouse Drag
    const onMouseDown = (e) => {
      this.isDragging = true;
      this.isAutoRotating = false;
      this.startX = e.clientX;
      this.lastX = e.clientX;
      this.velocity = 0;
      document.body.classList.add('cursor-drag');
    };

    const onMouseMove = (e) => {
      if (!this.isDragging) return;
      const deltaX = e.clientX - this.lastX;
      this.lastX = e.clientX;
      
      this.targetFrame -= deltaX * 0.18;
      this.velocity = deltaX * 0.15;
    };

    const onMouseUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      document.body.classList.remove('cursor-drag');
      setTimeout(() => {
        if (!this.isDragging) this.isAutoRotating = true;
      }, 3500);
    };

    this.container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Touch Drag
    this.container.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.isAutoRotating = false;
        this.startX = e.touches[0].clientX;
        this.lastX = e.touches[0].clientX;
        this.velocity = 0;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!this.isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - this.lastX;
      this.lastX = e.touches[0].clientX;
      this.targetFrame -= deltaX * 0.22;
      this.velocity = deltaX * 0.18;
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
      setTimeout(() => {
        if (!this.isDragging) this.isAutoRotating = true;
      }, 3500);
    });

    // Cinematic scroll transition across the entire Hero section
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const heroHeight = this.heroSection ? this.heroSection.offsetHeight : window.innerHeight;
      
      if (scrollY <= heroHeight * 1.5) {
        const progress = Math.min(Math.max(scrollY / heroHeight, 0), 1.2);
        // Continuous rotation driven by scroll
        this.targetFrame = (progress * this.totalFrames * 1.8);
        // Dolly camera zoom in as scrolling down
        this.targetZoom = 1 + (progress * 0.55);
      }
    }, { passive: true });
  }

  drawCurrentFrame() {
    if (this.images.length === 0) return;
    
    // Normalize frame index
    let frameIndex = Math.floor(this.currentFrame) % this.totalFrames;
    if (frameIndex < 0) frameIndex += this.totalFrames;
    
    const img = this.images[frameIndex];
    if (!img || !img.complete) return;

    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    this.ctx.clearRect(0, 0, w, h);

    // Calculate aspect ratio fit
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let renderW, renderH, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      renderH = h * this.zoom;
      renderW = (h * imgRatio) * this.zoom;
    } else {
      renderW = w * this.zoom;
      renderH = (w / imgRatio) * this.zoom;
    }

    offsetX = (w - renderW) / 2;
    offsetY = (h - renderH) / 2;

    this.ctx.save();
    
    // Atmospheric luxury golden/silver shadow
    const grad = this.ctx.createRadialGradient(w / 2, h * 0.85, 20, w / 2, h * 0.85, w * 0.45);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.04)');
    grad.addColorStop(1, 'transparent');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, h * 0.55, w, h * 0.45);

    this.ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
    this.ctx.restore();
  }

  renderLoop() {
    // Smooth frame lerp
    if (!this.isDragging) {
      if (Math.abs(this.velocity) > 0.001) {
        this.targetFrame -= this.velocity;
        this.velocity *= 0.93;
      } else if (this.isAutoRotating && window.scrollY < 50) {
        this.targetFrame += this.autoRotateSpeed;
      }
    }

    this.currentFrame += (this.targetFrame - this.currentFrame) * 0.12;
    this.zoom += (this.targetZoom - this.zoom) * 0.1;

    this.drawCurrentFrame();
    requestAnimationFrame(() => this.renderLoop());
  }
}

window.Jewelry360Viewer = Jewelry360Viewer;

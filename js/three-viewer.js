/**
 * ARGENT 925 — Three.js WebGL Luxury 3D Jewelry Engine
 * Physically Based Rendering (PBR) 925 Sterling Silver Ring with Studio Environment
 */

class LuxuryRing3DViewer {
  constructor(canvasId, options = {}) {
    this.canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    if (!this.canvas) return;

    this.container = this.canvas.parentElement;
    this.options = Object.assign({
      autoRotate: true,
      autoRotateSpeed: 0.008,
      interactive: true,
      enableZoom: false,
      initialRotation: { x: 0.35, y: 0.2, z: 0 }
    }, options);

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.ringGroup = null;
    this.silverMaterial = null;
    this.envTexture = null;

    // Interaction state
    this.isDragging = false;
    this.prevMousePos = { x: 0, y: 0 };
    this.targetRotation = { x: this.options.initialRotation.x, y: this.options.initialRotation.y };
    this.velocity = { x: 0, y: 0 };

    this.init();
  }

  init() {
    if (typeof THREE === 'undefined') {
      console.warn('Three.js library is required.');
      return;
    }

    // 1. Scene Setup
    this.scene = new THREE.Scene();

    // 2. Camera Setup
    const rect = this.container.getBoundingClientRect();
    const aspect = (rect.width || 500) / (rect.height || 500);
    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 100);
    this.camera.position.set(0, 0, 5.2);

    // 3. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(rect.width, rect.height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    // 4. Studio Environment & Lighting
    this.setupStudioEnvironment();
    this.setupLights();

    // 5. Construct 925 Sterling Silver Ring Geometry & Material
    this.createJewelryMesh();

    // 6. Event Listeners
    this.bindEvents();

    // 7. Render Loop
    this.animate();
  }

  setupStudioEnvironment() {
    // Generate high quality procedural luxury gradient cubemap / envMap
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x060911);

    // Soft silver reflection cards in environment
    const planeGeo = new THREE.PlaneGeometry(6, 6);
    const softWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const coldSilverMat = new THREE.MeshBasicMaterial({ color: 0xd7dce2, side: THREE.DoubleSide });
    const subtleChampagneMat = new THREE.MeshBasicMaterial({ color: 0xc8a56a, side: THREE.DoubleSide });

    // Key light reflector
    const reflectorKey = new THREE.Mesh(planeGeo, softWhiteMat);
    reflectorKey.position.set(3, 4, 3);
    reflectorKey.lookAt(0, 0, 0);
    envScene.add(reflectorKey);

    // Rim light reflector
    const reflectorRim = new THREE.Mesh(planeGeo, coldSilverMat);
    reflectorRim.position.set(-4, -2, -3);
    reflectorRim.lookAt(0, 0, 0);
    envScene.add(reflectorRim);

    // Subtle bottom champagne bounce reflector
    const reflectorBounce = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), subtleChampagneMat);
    reflectorBounce.position.set(0, -5, 0);
    reflectorBounce.rotation.x = -Math.PI / 2;
    envScene.add(reflectorBounce);

    const renderTarget = pmremGenerator.fromScene(envScene, 0.04);
    this.envTexture = renderTarget.texture;
    this.scene.environment = this.envTexture;
    pmremGenerator.dispose();
  }

  setupLights() {
    // Studio Key Light (Soft White)
    const keyLight = new THREE.DirectionalLight(0xf2f2f0, 2.4);
    keyLight.position.set(4, 5, 4);
    this.scene.add(keyLight);

    // Cold Silver Rim Light (Highlights edges)
    const rimLight = new THREE.DirectionalLight(0xd7dce2, 2.0);
    rimLight.position.set(-4, 3, -3);
    this.scene.add(rimLight);

    // Subtle Champagne accent fill
    const fillLight = new THREE.DirectionalLight(0xc8a56a, 0.5);
    fillLight.position.set(0, -3, 3);
    this.scene.add(fillLight);

    // Ambient Luxury Atmosphere
    const ambientLight = new THREE.AmbientLight(0x0e1626, 0.8);
    this.scene.add(ambientLight);
  }

  createJewelryMesh() {
    this.ringGroup = new THREE.Group();

    // 925 Sterling Silver Physical Material
    this.silverMaterial = new THREE.MeshStandardMaterial({
      color: 0xe6e9ed,
      roughness: 0.12,
      metalness: 0.98,
      envMap: this.envTexture,
      envMapIntensity: 1.6
    });

    // Dark Oxidized / Brushed Inset Material (for engravings/details)
    const oxidizedMaterial = new THREE.MeshStandardMaterial({
      color: 0x181e28,
      roughness: 0.45,
      metalness: 0.85,
      envMap: this.envTexture,
      envMapIntensity: 0.8
    });

    // Outer Main Band (Torus with architectural profile)
    const bandGeo = new THREE.TorusGeometry(1.3, 0.36, 40, 100);
    const bandMesh = new THREE.Mesh(bandGeo, this.silverMaterial);
    this.ringGroup.add(bandMesh);

    // Architectural Signet Top Platform (Octagonal / Chevalier Facet)
    const signetGeo = new THREE.CylinderGeometry(0.85, 0.72, 0.5, 8);
    const signetMesh = new THREE.Mesh(signetGeo, this.silverMaterial);
    signetMesh.position.set(0, 1.45, 0);
    this.ringGroup.add(signetMesh);

    // Top Engraved Plate (Gothic Cross / Hallmark Stamp Inset)
    const topPlateGeo = new THREE.CylinderGeometry(0.74, 0.74, 0.05, 8);
    const topPlateMesh = new THREE.Mesh(topPlateGeo, oxidizedMaterial);
    topPlateMesh.position.set(0, 1.71, 0);
    this.ringGroup.add(topPlateMesh);

    // Central Silver Raised Emblem (Symbolic Signet)
    const emblemGeo = new THREE.BoxGeometry(0.4, 0.08, 0.4);
    const emblemMesh = new THREE.Mesh(emblemGeo, this.silverMaterial);
    emblemMesh.position.set(0, 1.74, 0);
    emblemMesh.rotation.y = Math.PI / 4;
    this.ringGroup.add(emblemMesh);

    // Beveled Inner Ring Lining
    const innerLiningGeo = new THREE.CylinderGeometry(1.02, 1.02, 0.55, 64, 1, true);
    const innerLiningMesh = new THREE.Mesh(innerLiningGeo, this.silverMaterial);
    innerLiningMesh.rotation.x = Math.PI / 2;
    this.ringGroup.add(innerLiningMesh);

    // Initial Angle
    this.ringGroup.rotation.x = this.options.initialRotation.x;
    this.ringGroup.rotation.y = this.options.initialRotation.y;
    this.ringGroup.rotation.z = this.options.initialRotation.z;

    this.scene.add(this.ringGroup);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.onResize());

    if (this.options.interactive) {
      const onDown = (clientX, clientY) => {
        this.isDragging = true;
        this.prevMousePos = { x: clientX, y: clientY };
        this.velocity = { x: 0, y: 0 };
        document.body.classList.add('cursor-drag');
      };

      const onMove = (clientX, clientY) => {
        if (!this.isDragging) return;
        const deltaX = clientX - this.prevMousePos.x;
        const deltaY = clientY - this.prevMousePos.y;
        this.prevMousePos = { x: clientX, y: clientY };

        this.targetRotation.y += deltaX * 0.008;
        this.targetRotation.x += deltaY * 0.008;
        this.velocity = { x: deltaY * 0.005, y: deltaX * 0.005 };
      };

      const onUp = () => {
        this.isDragging = false;
        document.body.classList.remove('cursor-drag');
      };

      // Mouse
      this.container.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
      window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
      window.addEventListener('mouseup', onUp);

      // Touch
      this.container.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });

      window.addEventListener('touchmove', (e) => {
        if (this.isDragging && e.touches.length === 1) {
          onMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      window.addEventListener('touchend', onUp);
    }
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const rect = this.container.getBoundingClientRect();
    const width = rect.width || 400;
    const height = rect.height || 400;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    if (!this.ringGroup) return;

    if (!this.isDragging) {
      if (Math.abs(this.velocity.x) > 0.0001 || Math.abs(this.velocity.y) > 0.0001) {
        this.targetRotation.x += this.velocity.x;
        this.targetRotation.y += this.velocity.y;
        this.velocity.x *= 0.92;
        this.velocity.y *= 0.92;
      } else if (this.options.autoRotate) {
        this.targetRotation.y += this.options.autoRotateSpeed;
      }
    }

    // Smooth inertia interpolation
    this.ringGroup.rotation.x += (this.targetRotation.x - this.ringGroup.rotation.x) * 0.08;
    this.ringGroup.rotation.y += (this.targetRotation.y - this.ringGroup.rotation.y) * 0.08;

    this.renderer.render(this.scene, this.camera);
  }
}

window.LuxuryRing3DViewer = LuxuryRing3DViewer;

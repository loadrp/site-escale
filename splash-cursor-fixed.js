// Simple Fluid Cursor - Garantia de funcionamento
class SimpleSplashCursor {
  constructor(options = {}) {
    this.config = {
      particleCount: 50,
      trailLength: 20,
      fadeSpeed: 0.02,
      colors: [
        'rgba(132, 18, 226, 0.8)',  // roxo-vibrante
        'rgba(163, 80, 211, 0.8)',  // roxo-claro
        'rgba(205, 118, 255, 0.8)', // accent-text
        'rgba(225, 78, 37, 0.8)',   // main-red
        'rgba(252, 165, 2, 0.8)'    // main-yellow
      ]
    };

    this.particles = [];
    this.mouse = { x: 0, y: 0, prevX: 0, prevY: 0 };
    this.canvas = null;
    this.ctx = null;
    this.animationId = null;

    this.init();
  }

  init() {
    this.createCanvas();
    this.setupEventListeners();
    this.startAnimation();
    console.log('Simple fluid cursor initialized');
  }

  createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'simple-fluid-cursor';
    this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 9999;
            mix-blend-mode: screen;
        `;

    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setupEventListeners() {
    // Mouse events
    document.addEventListener('mousemove', (e) => {
      this.mouse.prevX = this.mouse.x;
      this.mouse.prevY = this.mouse.y;
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.addParticles();
    });

    document.addEventListener('mousedown', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.addBurstParticles();
    });

    // Touch events
    document.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length > 0) {
        this.mouse.prevX = this.mouse.x;
        this.mouse.prevY = this.mouse.y;
        this.mouse.x = e.touches[0].clientX;
        this.mouse.y = e.touches[0].clientY;
        this.addParticles();
      }
    }, { passive: false });

    document.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        this.mouse.x = e.touches[0].clientX;
        this.mouse.y = e.touches[0].clientY;
        this.addBurstParticles();
      }
    });

    // Resize
    window.addEventListener('resize', () => {
      this.resizeCanvas();
    });
  }

  addParticles() {
    const dx = this.mouse.x - this.mouse.prevX;
    const dy = this.mouse.y - this.mouse.prevY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 2) {
      const numParticles = Math.min(Math.floor(distance / 3), 8);

      for (let i = 0; i < numParticles; i++) {
        this.particles.push({
          x: this.mouse.x + (Math.random() - 0.5) * 20,
          y: this.mouse.y + (Math.random() - 0.5) * 20,
          vx: dx * 0.1 + (Math.random() - 0.5) * 2,
          vy: dy * 0.1 + (Math.random() - 0.5) * 2,
          life: 1.0,
          size: Math.random() * 15 + 5,
          color: this.getRandomColor(),
          decay: 0.008 + Math.random() * 0.002
        });
      }
    }
  }

  addBurstParticles() {
    for (let i = 0; i < 15; i++) {
      const angle = (Math.PI * 2 * i) / 15;
      const speed = Math.random() * 8 + 4;

      this.particles.push({
        x: this.mouse.x,
        y: this.mouse.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        size: Math.random() * 20 + 10,
        color: this.getRandomColor(),
        decay: 0.006 + Math.random() * 0.002
      });
    }
  }

  getRandomColor() {
    return this.config.colors[Math.floor(Math.random() * this.config.colors.length)];
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Apply friction
      particle.vx *= 0.99;
      particle.vy *= 0.99;

      // Update life
      particle.life -= particle.decay;

      // Remove dead particles
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render() {
    // Clear with slight fade effect
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw particles
    this.particles.forEach(particle => {
      const alpha = particle.life;
      const size = particle.size * particle.life;

      // Create gradient
      const gradient = this.ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, size
      );

      const color = particle.color.replace('0.8', alpha.toString());
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  animate() {
    this.updateParticles();
    this.render();
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  startAnimation() {
    this.animate();
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// WebGL Fluid Cursor (fallback to simple version if WebGL fails)
class SplashCursor {
  constructor(options = {}) {
    try {
      // Try WebGL version first
      this.initWebGL(options);
    } catch (error) {
      console.warn('WebGL cursor failed, using simple version:', error);
      this.simpleCursor = new SimpleSplashCursor(options);
    }
  }

  initWebGL(options) {
    this.config = {
      SIM_RESOLUTION: options.SIM_RESOLUTION || 32,
      DYE_RESOLUTION: options.DYE_RESOLUTION || 128,
      DENSITY_DISSIPATION: options.DENSITY_DISSIPATION || 0.97,
      VELOCITY_DISSIPATION: options.VELOCITY_DISSIPATION || 0.98,
      SPLAT_RADIUS: options.SPLAT_RADIUS || 0.25,
      SPLAT_FORCE: options.SPLAT_FORCE || 6000,
    };

    this.canvas = null;
    this.gl = null;
    this.programs = {};
    this.framebuffers = {};
    this.pointers = [{
      id: -1,
      texcoordX: 0,
      texcoordY: 0,
      prevTexcoordX: 0,
      prevTexcoordY: 0,
      deltaX: 0,
      deltaY: 0,
      down: false,
      moved: false,
      color: [0.5, 0.1, 0.9]
    }];

    this.init();
  }

  init() {
    this.createCanvas();
    if (!this.setupWebGL()) {
      throw new Error('WebGL setup failed');
    }
    this.setupShaders();
    this.initFramebuffers();
    this.setupEventListeners();
    this.startRenderLoop();
    console.log('WebGL fluid cursor initialized');
  }

  createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'webgl-fluid-cursor';
    this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 9999;
            mix-blend-mode: screen;
        `;

    document.body.appendChild(this.canvas);
    this.resizeCanvas();
  }

  setupWebGL() {
    const params = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    };

    this.gl = this.canvas.getContext('webgl', params) ||
      this.canvas.getContext('experimental-webgl', params);

    if (!this.gl) {
      return false;
    }

    this.gl.clearColor(0.0, 0.0, 0.0, 0.0);
    return true;
  }

  setupShaders() {
    const vertexShader = this.compileShader(this.gl.VERTEX_SHADER, `
            precision highp float;
            attribute vec2 aPosition;
            varying vec2 vUv;
            varying vec2 vL;
            varying vec2 vR;
            varying vec2 vT;
            varying vec2 vB;
            uniform vec2 texelSize;

            void main () {
                vUv = aPosition * 0.5 + 0.5;
                vL = vUv - vec2(texelSize.x, 0.0);
                vR = vUv + vec2(texelSize.x, 0.0);
                vT = vUv + vec2(0.0, texelSize.y);
                vB = vUv - vec2(0.0, texelSize.y);
                gl_Position = vec4(aPosition, 0.0, 1.0);
            }
        `);

    const splatFragment = this.compileShader(this.gl.FRAGMENT_SHADER, `
            precision highp float;
            varying vec2 vUv;
            uniform sampler2D uTarget;
            uniform float aspectRatio;
            uniform vec3 color;
            uniform vec2 point;
            uniform float radius;

            void main () {
                vec2 p = vUv - point.xy;
                p.x *= aspectRatio;
                vec3 splat = exp(-dot(p, p) / radius) * color;
                vec3 base = texture2D(uTarget, vUv).xyz;
                gl_FragColor = vec4(base + splat, 1.0);
            }
        `);

    const displayFragment = this.compileShader(this.gl.FRAGMENT_SHADER, `
            precision highp float;
            varying vec2 vUv;
            uniform sampler2D uTexture;

            void main () {
                vec3 c = texture2D(uTexture, vUv).rgb;
                float a = max(c.r, max(c.g, c.b)) * 0.8;
                gl_FragColor = vec4(c, a);
            }
        `);

    this.programs.splat = this.createProgram(vertexShader, splatFragment);
    this.programs.display = this.createProgram(vertexShader, displayFragment);

    this.setupGeometry();
  }

  compileShader(type, source) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw new Error('Shader compilation error: ' + this.gl.getShaderInfoLog(shader));
    }

    return shader;
  }

  createProgram(vertexShader, fragmentShader) {
    const program = this.gl.createProgram();
    this.gl.attachShader(program, vertexShader);
    this.gl.attachShader(program, fragmentShader);
    this.gl.linkProgram(program);

    if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
      throw new Error('Program linking error: ' + this.gl.getProgramInfoLog(program));
    }

    const uniforms = {};
    const uniformCount = this.gl.getProgramParameter(program, this.gl.ACTIVE_UNIFORMS);

    for (let i = 0; i < uniformCount; i++) {
      const uniformName = this.gl.getActiveUniform(program, i).name;
      uniforms[uniformName] = this.gl.getUniformLocation(program, uniformName);
    }

    return { program, uniforms };
  }

  setupGeometry() {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.gl.createBuffer());
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), this.gl.STATIC_DRAW);

    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.gl.createBuffer());
    this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), this.gl.STATIC_DRAW);

    this.gl.vertexAttribPointer(0, 2, this.gl.FLOAT, false, 0, 0);
    this.gl.enableVertexAttribArray(0);
  }

  initFramebuffers() {
    const simRes = this.getResolution(this.config.SIM_RESOLUTION);
    const dyeRes = this.getResolution(this.config.DYE_RESOLUTION);

    this.framebuffers.dye = this.createDoubleFBO(dyeRes.width, dyeRes.height);
    this.framebuffers.velocity = this.createDoubleFBO(simRes.width, simRes.height);
  }

  createFBO(w, h) {
    this.gl.activeTexture(this.gl.TEXTURE0);
    const texture = this.gl.createTexture();
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.NEAREST);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
    this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, w, h, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, null);

    const fbo = this.gl.createFramebuffer();
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, fbo);
    this.gl.framebufferTexture2D(this.gl.FRAMEBUFFER, this.gl.COLOR_ATTACHMENT0, this.gl.TEXTURE_2D, texture, 0);

    return {
      texture,
      fbo,
      width: w,
      height: h,
      attach: (id) => {
        this.gl.activeTexture(this.gl.TEXTURE0 + id);
        this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
        return id;
      }
    };
  }

  createDoubleFBO(w, h) {
    let fbo1 = this.createFBO(w, h);
    let fbo2 = this.createFBO(w, h);

    return {
      width: w,
      height: h,
      get read() { return fbo1; },
      get write() { return fbo2; },
      swap() {
        const temp = fbo1;
        fbo1 = fbo2;
        fbo2 = temp;
      }
    };
  }

  getResolution(resolution) {
    let aspectRatio = this.gl.drawingBufferWidth / this.gl.drawingBufferHeight;
    if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;

    const min = Math.round(resolution);
    const max = Math.round(resolution * aspectRatio);

    if (this.gl.drawingBufferWidth > this.gl.drawingBufferHeight) {
      return { width: max, height: min };
    } else {
      return { width: min, height: max };
    }
  }

  setupEventListeners() {
    document.addEventListener('mousemove', (e) => {
      const pointer = this.pointers[0];
      this.updatePointerMoveData(pointer, e.clientX, e.clientY);
    });

    document.addEventListener('mousedown', (e) => {
      const pointer = this.pointers[0];
      this.updatePointerDownData(pointer, -1, e.clientX, e.clientY);
      this.clickSplat(pointer);
    });

    window.addEventListener('resize', () => {
      this.resizeCanvas();
    });
  }

  updatePointerMoveData(pointer, posX, posY) {
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.texcoordX = posX / this.canvas.clientWidth;
    pointer.texcoordY = 1.0 - posY / this.canvas.clientHeight;
    pointer.deltaX = pointer.texcoordX - pointer.prevTexcoordX;
    pointer.deltaY = pointer.texcoordY - pointer.prevTexcoordY;
    pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
  }

  updatePointerDownData(pointer, id, posX, posY) {
    pointer.id = id;
    pointer.down = true;
    pointer.moved = false;
    pointer.texcoordX = posX / this.canvas.clientWidth;
    pointer.texcoordY = 1.0 - posY / this.canvas.clientHeight;
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.deltaX = 0;
    pointer.deltaY = 0;
    pointer.color = this.generateColor();
  }

  generateColor() {
    const colors = [
      [0.5, 0.1, 0.9], // Purple
      [0.6, 0.3, 0.8], // Light purple
      [0.8, 0.5, 1.0], // Accent
      [0.9, 0.3, 0.1], // Red
      [1.0, 0.6, 0.0]  // Yellow
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  clickSplat(pointer) {
    const color = this.generateColor();
    color[0] *= 10.0;
    color[1] *= 10.0;
    color[2] *= 10.0;
    this.splat(pointer.texcoordX, pointer.texcoordY, 0, 0, color);
  }

  splat(x, y, dx, dy, color) {
    this.gl.useProgram(this.programs.splat.program);
    this.gl.uniform1i(this.programs.splat.uniforms.uTarget, this.framebuffers.dye.read.attach(0));
    this.gl.uniform1f(this.programs.splat.uniforms.aspectRatio, this.canvas.width / this.canvas.height);
    this.gl.uniform2f(this.programs.splat.uniforms.point, x, y);
    this.gl.uniform3f(this.programs.splat.uniforms.color, color[0], color[1], color[2]);
    this.gl.uniform1f(this.programs.splat.uniforms.radius, 0.1);
    this.blit(this.framebuffers.dye.write);
    this.framebuffers.dye.swap();
  }

  blit(target) {
    if (target == null) {
      this.gl.viewport(0, 0, this.gl.drawingBufferWidth, this.gl.drawingBufferHeight);
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
    } else {
      this.gl.viewport(0, 0, target.width, target.height);
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, target.fbo);
    }
    this.gl.drawElements(this.gl.TRIANGLES, 6, this.gl.UNSIGNED_SHORT, 0);
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
  }

  render() {
    this.gl.blendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA);
    this.gl.enable(this.gl.BLEND);

    this.gl.useProgram(this.programs.display.program);
    this.gl.uniform1i(this.programs.display.uniforms.uTexture, this.framebuffers.dye.read.attach(0));
    this.blit(null);
  }

  update() {
    this.pointers.forEach(p => {
      if (p.moved) {
        p.moved = false;
        this.splatPointer(p);
      }
    });
    this.render();
  }

  splatPointer(pointer) {
    const dx = pointer.deltaX * this.config.SPLAT_FORCE;
    const dy = pointer.deltaY * this.config.SPLAT_FORCE;
    this.splat(pointer.texcoordX, pointer.texcoordY, dx, dy, pointer.color);
  }

  startRenderLoop() {
    const animate = () => {
      this.update();
      requestAnimationFrame(animate);
    };
    animate();
  }

  destroy() {
    if (this.simpleCursor) {
      this.simpleCursor.destroy();
    } else if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// Export for use
window.SplashCursor = SplashCursor;
window.SimpleSplashCursor = SimpleSplashCursor;

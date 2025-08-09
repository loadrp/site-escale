// SplashCursor.js - Fluid cursor effect for vanilla JavaScript
class SplashCursor {
  constructor(options = {}) {
    // Configuration options with purple theme colors
    this.config = {
      SIM_RESOLUTION: options.SIM_RESOLUTION || 64,
      DYE_RESOLUTION: options.DYE_RESOLUTION || 512,
      DENSITY_DISSIPATION: options.DENSITY_DISSIPATION || 0.98,
      VELOCITY_DISSIPATION: options.VELOCITY_DISSIPATION || 0.99,
      PRESSURE: options.PRESSURE || 0.8,
      PRESSURE_ITERATIONS: options.PRESSURE_ITERATIONS || 20,
      CURL: options.CURL || 30,
      SPLAT_RADIUS: options.SPLAT_RADIUS || 0.25,
      SPLAT_FORCE: options.SPLAT_FORCE || 6000,
      SHADING: options.SHADING !== false,
      COLOR_UPDATE_SPEED: options.COLOR_UPDATE_SPEED || 10,
      PAUSED: false
    };

    this.canvas = null;
    this.gl = null;
    this.ext = null;
    this.pointers = [new this.PointerPrototype()];
    this.programs = {};
    this.framebuffers = {};
    this.lastUpdateTime = Date.now();
    this.colorUpdateTimer = 0.0;

    this.init();
  }

  PointerPrototype() {
    this.id = -1;
    this.texcoordX = 0;
    this.texcoordY = 0;
    this.prevTexcoordX = 0;
    this.prevTexcoordY = 0;
    this.deltaX = 0;
    this.deltaY = 0;
    this.down = false;
    this.moved = false;
    this.color = [30 / 255, 18 / 255, 226 / 255]; // Purple theme color
  }

  init() {
    this.createCanvas();
    if (!this.setupWebGL()) {
      console.warn('WebGL not supported, fluid cursor disabled');
      return;
    }
    this.setupShaders();
    this.initFramebuffers();
    this.setupEventListeners();
    this.startRenderLoop();
  }

  createCanvas() {
    // Create canvas element
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'fluid-cursor-canvas';
    this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 9999;
            opacity: 0.8;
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

    this.gl = this.canvas.getContext('webgl2', params) ||
      this.canvas.getContext('webgl', params) ||
      this.canvas.getContext('experimental-webgl', params);

    if (!this.gl) {
      return false;
    }

    // Check for extensions
    const isWebGL2 = !!this.canvas.getContext('webgl2');
    let halfFloat, supportLinearFiltering;

    if (isWebGL2) {
      this.gl.getExtension('EXT_color_buffer_float');
      supportLinearFiltering = this.gl.getExtension('OES_texture_float_linear');
    } else {
      halfFloat = this.gl.getExtension('OES_texture_half_float');
      supportLinearFiltering = this.gl.getExtension('OES_texture_half_float_linear');
    }

    this.gl.clearColor(0.0, 0.0, 0.0, 0.0);

    const halfFloatTexType = isWebGL2 ? this.gl.HALF_FLOAT : (halfFloat ? halfFloat.HALF_FLOAT_OES : this.gl.UNSIGNED_BYTE);

    this.ext = {
      halfFloatTexType,
      supportLinearFiltering: !!supportLinearFiltering
    };

    return true;
  }

  setupShaders() {
    // Simplified shaders for better compatibility
    const baseVertexShader = this.compileShader(this.gl.VERTEX_SHADER, `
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

    const splatShader = this.compileShader(this.gl.FRAGMENT_SHADER, `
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

    const advectionShader = this.compileShader(this.gl.FRAGMENT_SHADER, `
            precision highp float;
            varying vec2 vUv;
            uniform sampler2D uVelocity;
            uniform sampler2D uSource;
            uniform vec2 texelSize;
            uniform float dt;
            uniform float dissipation;

            void main () {
                vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
                gl_FragColor = texture2D(uSource, coord) * dissipation;
            }
        `);

    const displayShaderSource = `
            precision highp float;
            varying vec2 vUv;
            uniform sampler2D uTexture;

            void main () {
                vec3 c = texture2D(uTexture, vUv).rgb;
                float a = max(c.r, max(c.g, c.b)) * 0.8;
                gl_FragColor = vec4(c, a);
            }
        `;

    const clearShader = this.compileShader(this.gl.FRAGMENT_SHADER, `
            precision mediump float;
            varying vec2 vUv;
            uniform sampler2D uTexture;
            uniform float value;

            void main () {
                gl_FragColor = value * texture2D(uTexture, vUv);
            }
        `);

    // Create programs
    this.programs.splat = this.createProgram(baseVertexShader, splatShader);
    this.programs.advection = this.createProgram(baseVertexShader, advectionShader);
    this.programs.display = this.createProgram(baseVertexShader, this.compileShader(this.gl.FRAGMENT_SHADER, displayShaderSource));
    this.programs.clear = this.createProgram(baseVertexShader, clearShader);

    // Setup geometry
    this.setupGeometry();
  }

  compileShader(type, source) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error('Shader compilation error:', this.gl.getShaderInfoLog(shader));
      return null;
    }

    return shader;
  }

  createProgram(vertexShader, fragmentShader) {
    if (!vertexShader || !fragmentShader) return null;

    const program = this.gl.createProgram();
    this.gl.attachShader(program, vertexShader);
    this.gl.attachShader(program, fragmentShader);
    this.gl.linkProgram(program);

    if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
      console.error('Program linking error:', this.gl.getProgramInfoLog(program));
      return null;
    }

    const uniforms = this.getUniforms(program);
    return { program, uniforms };
  }

  getUniforms(program) {
    const uniforms = {};
    const uniformCount = this.gl.getProgramParameter(program, this.gl.ACTIVE_UNIFORMS);

    for (let i = 0; i < uniformCount; i++) {
      const uniformName = this.gl.getActiveUniform(program, i).name;
      uniforms[uniformName] = this.gl.getUniformLocation(program, uniformName);
    }

    return uniforms;
  }

  setupGeometry() {
    // Create vertex buffer
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.gl.createBuffer());
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), this.gl.STATIC_DRAW);

    // Create index buffer
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.gl.createBuffer());
    this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), this.gl.STATIC_DRAW);

    // Setup vertex attributes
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
    this.gl.viewport(0, 0, w, h);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);

    const self = this;
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1.0 / w,
      texelSizeY: 1.0 / h,
      attach(id) {
        self.gl.activeTexture(self.gl.TEXTURE0 + id);
        self.gl.bindTexture(self.gl.TEXTURE_2D, texture);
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
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() { return fbo1; },
      set read(value) { fbo1 = value; },
      get write() { return fbo2; },
      set write(value) { fbo2 = value; },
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
    // Mouse events
    document.addEventListener('mousemove', (e) => {
      const pointer = this.pointers[0];
      const rect = this.canvas.getBoundingClientRect();
      const posX = e.clientX - rect.left;
      const posY = e.clientY - rect.top;
      this.updatePointerMoveData(pointer, posX, posY);
    });

    document.addEventListener('mousedown', (e) => {
      const pointer = this.pointers[0];
      const rect = this.canvas.getBoundingClientRect();
      const posX = e.clientX - rect.left;
      const posY = e.clientY - rect.top;
      this.updatePointerDownData(pointer, -1, posX, posY);
      this.clickSplat(pointer);
    });

    // Touch events
    document.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touches = e.targetTouches;
      const pointer = this.pointers[0];
      const rect = this.canvas.getBoundingClientRect();

      if (touches.length > 0) {
        const posX = touches[0].clientX - rect.left;
        const posY = touches[0].clientY - rect.top;
        this.updatePointerMoveData(pointer, posX, posY);
      }
    }, { passive: false });

    document.addEventListener('touchstart', (e) => {
      const touches = e.targetTouches;
      const pointer = this.pointers[0];
      const rect = this.canvas.getBoundingClientRect();

      if (touches.length > 0) {
        const posX = touches[0].clientX - rect.left;
        const posY = touches[0].clientY - rect.top;
        this.updatePointerDownData(pointer, touches[0].identifier, posX, posY);
      }
    });

    // Resize event
    window.addEventListener('resize', () => {
      this.resizeCanvas();
    });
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

  updatePointerMoveData(pointer, posX, posY) {
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.texcoordX = posX / this.canvas.clientWidth;
    pointer.texcoordY = 1.0 - posY / this.canvas.clientHeight;
    pointer.deltaX = this.correctDeltaX(pointer.texcoordX - pointer.prevTexcoordX);
    pointer.deltaY = this.correctDeltaY(pointer.texcoordY - pointer.prevTexcoordY);
    pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
  }

  correctDeltaX(delta) {
    const aspectRatio = this.canvas.width / this.canvas.height;
    if (aspectRatio < 1) delta *= aspectRatio;
    return delta;
  }

  correctDeltaY(delta) {
    const aspectRatio = this.canvas.width / this.canvas.height;
    if (aspectRatio > 1) delta /= aspectRatio;
    return delta;
  }

  generateColor() {
    // Purple theme colors matching the site
    const colors = [
      { r: 132 / 255, g: 18 / 255, b: 226 / 255 },   // --roxo-vibrante
      { r: 163 / 255, g: 80 / 255, b: 211 / 255 },   // --roxo-claro
      { r: 205 / 255, g: 118 / 255, b: 255 / 255 },  // --accent-text
      { r: 225 / 255, g: 78 / 255, b: 37 / 255 },    // --main-red
      { r: 252 / 255, g: 165 / 255, b: 2 / 255 }     // --main-yellow
    ];

    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    return {
      r: randomColor.r * 0.8,
      g: randomColor.g * 0.8,
      b: randomColor.b * 0.8
    };
  }

  resizeCanvas() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.canvas.style.width = width + 'px';
      this.canvas.style.height = height + 'px';

      if (this.framebuffers) {
        this.initFramebuffers();
      }
    }
  }

  splat(x, y, dx, dy, color) {
    if (!this.programs.splat) return;

    this.gl.useProgram(this.programs.splat.program);
    this.gl.uniform1i(this.programs.splat.uniforms.uTarget, this.framebuffers.velocity.read.attach(0));
    this.gl.uniform1f(this.programs.splat.uniforms.aspectRatio, this.canvas.width / this.canvas.height);
    this.gl.uniform2f(this.programs.splat.uniforms.point, x, y);
    this.gl.uniform3f(this.programs.splat.uniforms.color, dx, dy, 0.0);
    this.gl.uniform1f(this.programs.splat.uniforms.radius, this.correctRadius(this.config.SPLAT_RADIUS / 100.0));
    this.blit(this.framebuffers.velocity.write);
    this.framebuffers.velocity.swap();

    this.gl.uniform1i(this.programs.splat.uniforms.uTarget, this.framebuffers.dye.read.attach(0));
    this.gl.uniform3f(this.programs.splat.uniforms.color, color.r, color.g, color.b);
    this.blit(this.framebuffers.dye.write);
    this.framebuffers.dye.swap();
  }

  correctRadius(radius) {
    const aspectRatio = this.canvas.width / this.canvas.height;
    if (aspectRatio > 1) radius *= aspectRatio;
    return radius;
  }

  splatPointer(pointer) {
    const dx = pointer.deltaX * this.config.SPLAT_FORCE;
    const dy = pointer.deltaY * this.config.SPLAT_FORCE;
    this.splat(pointer.texcoordX, pointer.texcoordY, dx, dy, pointer.color);
  }

  clickSplat(pointer) {
    const color = this.generateColor();
    color.r *= 5.0;
    color.g *= 5.0;
    color.b *= 5.0;
    const dx = 50 * (Math.random() - 0.5);
    const dy = 50 * (Math.random() - 0.5);
    this.splat(pointer.texcoordX, pointer.texcoordY, dx, dy, color);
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

  step(dt) {
    if (!this.programs.advection || !this.programs.clear) return;

    this.gl.disable(this.gl.BLEND);

    // Advection for velocity
    this.gl.useProgram(this.programs.advection.program);
    this.gl.uniform2f(this.programs.advection.uniforms.texelSize,
      this.framebuffers.velocity.texelSizeX, this.framebuffers.velocity.texelSizeY);
    this.gl.uniform1i(this.programs.advection.uniforms.uVelocity, this.framebuffers.velocity.read.attach(0));
    this.gl.uniform1i(this.programs.advection.uniforms.uSource, this.framebuffers.velocity.read.attach(0));
    this.gl.uniform1f(this.programs.advection.uniforms.dt, dt);
    this.gl.uniform1f(this.programs.advection.uniforms.dissipation, this.config.VELOCITY_DISSIPATION);
    this.blit(this.framebuffers.velocity.write);
    this.framebuffers.velocity.swap();

    // Advection for dye
    this.gl.uniform2f(this.programs.advection.uniforms.texelSize,
      this.framebuffers.dye.texelSizeX, this.framebuffers.dye.texelSizeY);
    this.gl.uniform1i(this.programs.advection.uniforms.uVelocity, this.framebuffers.velocity.read.attach(0));
    this.gl.uniform1i(this.programs.advection.uniforms.uSource, this.framebuffers.dye.read.attach(1));
    this.gl.uniform1f(this.programs.advection.uniforms.dissipation, this.config.DENSITY_DISSIPATION);
    this.blit(this.framebuffers.dye.write);
    this.framebuffers.dye.swap();
  }

  render() {
    if (!this.programs.display) return;

    this.gl.blendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA);
    this.gl.enable(this.gl.BLEND);

    this.gl.useProgram(this.programs.display.program);
    this.gl.uniform1i(this.programs.display.uniforms.uTexture, this.framebuffers.dye.read.attach(0));
    this.blit(null);
  }

  calcDeltaTime() {
    const now = Date.now();
    let dt = (now - this.lastUpdateTime) / 1000;
    dt = Math.min(dt, 0.016666);
    this.lastUpdateTime = now;
    return dt;
  }

  update() {
    if (this.config.PAUSED) return;

    const dt = this.calcDeltaTime();
    this.resizeCanvas();

    // Apply inputs
    this.pointers.forEach(p => {
      if (p.moved) {
        p.moved = false;
        this.splatPointer(p);
      }
    });

    this.step(dt);
    this.render();
  }

  startRenderLoop() {
    const animate = () => {
      this.update();
      requestAnimationFrame(animate);
    };
    animate();
  }

  destroy() {
    this.config.PAUSED = true;
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// Export for use
window.SplashCursor = SplashCursor;

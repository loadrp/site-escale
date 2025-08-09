// Ultra Simple Fluid Cursor - Garantia total de funcionamento
class UltraSimpleCursor {
  constructor() {
    this.particles = [];
    this.mouse = { x: 0, y: 0 };
    this.canvas = null;
    this.ctx = null;
    this.animationId = null;
    this.colors = [
      'rgba(220, 88, 42, 0.6)',   // coral
      'rgba(243, 130, 5, 0.6)',   // laranja  
      'rgba(205, 118, 255, 0.6)', // lilás
      'rgba(132, 18, 226, 0.6)',  // roxo
      'rgba(252, 165, 2, 0.6)'    // amarelo
    ]; this.init();
  }

  init() {
    console.log('🚀 Initializing Ultra Simple Cursor...');
    this.createCanvas();
    this.setupEvents();
    this.startAnimation();
    this.testParticle(); // Força uma partícula inicial
    console.log('✅ Ultra Simple Cursor ready!');
  }

  createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'ultra-simple-cursor';
    this.canvas.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            pointer-events: none !important;
            z-index: 99999 !important;
            background: transparent !important;
        `;

    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    console.log('📺 Canvas created:', this.canvas.width, 'x', this.canvas.height);
  }

  setupEvents() {
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.addParticle(e.clientX, e.clientY);
    });

    document.addEventListener('mousedown', (e) => {
      this.burst(e.clientX, e.clientY);
    });

    document.addEventListener('touchmove', (e) => {
      if (e.touches[0]) {
        const touch = e.touches[0];
        this.mouse.x = touch.clientX;
        this.mouse.y = touch.clientY;
        this.addParticle(touch.clientX, touch.clientY);
      }
    });

    window.addEventListener('resize', () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    });
  }

  addParticle(x, y) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      life: 1.0,
      size: Math.random() * 20 + 10,
      color: this.colors[Math.floor(Math.random() * this.colors.length)]
    });
  }

  burst(x, y) {
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      const speed = Math.random() * 6 + 2;

      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        size: Math.random() * 25 + 15,
        color: this.colors[Math.floor(Math.random() * this.colors.length)]
      });
    }
  }

  testParticle() {
    // Adiciona uma partícula de teste discreta no centro
    this.particles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: 0,
      vy: 0,
      life: 0.5, // Mais sutil
      size: 20,  // Menor
      color: 'rgba(132, 18, 226, 0.4)' // Mais transparente
    });
    console.log('🧪 Test particle added');
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.life -= 0.01;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render() {
    // Clear canvas completely (transparent)
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw particles
    this.ctx.globalAlpha = 1;
    this.particles.forEach(p => {
      const alpha = p.life * 0.8;
      this.ctx.globalAlpha = alpha;

      // Create gradient for smooth particles
      const gradient = this.ctx.createRadialGradient(
        p.x, p.y, 0,
        p.x, p.y, p.size * p.life
      );
      gradient.addColorStop(0, p.color.replace('0.6', (alpha).toString()));
      gradient.addColorStop(1, p.color.replace('0.6', '0'));

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  animate() {
    this.update();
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

// Initialize immediately when script loads
window.addEventListener('load', () => {
  console.log('🎯 Starting Ultra Simple Cursor...');
  window.ultraCursor = new UltraSimpleCursor();

  // Test after 2 seconds
  setTimeout(() => {
    console.log('🧪 Auto-testing cursor...');
    const event = new MouseEvent('mousemove', {
      clientX: window.innerWidth / 2,
      clientY: window.innerHeight / 2
    });
    document.dispatchEvent(event);

    setTimeout(() => {
      const clickEvent = new MouseEvent('mousedown', {
        clientX: window.innerWidth / 2 + 50,
        clientY: window.innerHeight / 2 + 50
      });
      document.dispatchEvent(clickEvent);
    }, 500);
  }, 2000);
});

// Export
window.UltraSimpleCursor = UltraSimpleCursor;

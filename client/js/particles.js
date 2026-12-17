/**
 * Particle Animation
 * Canvas-based particle effect for hero section
 */

class ParticleSystem {
  constructor() {
    this.canvas = document.getElementById('hero-canvas');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.frameId = null;

    const handleMotionChange = event => {
      this.canvas.hidden = event.matches;
      if (event.matches) {
        if (this.frameId) cancelAnimationFrame(this.frameId);
        this.frameId = null;
      } else {
        this.resizeCanvas();
        this.initParticles();
        this.animate();
      }
    };
    if (this.motionQuery.addEventListener) this.motionQuery.addEventListener('change', handleMotionChange);
    if (this.motionQuery.matches) {
      this.canvas.hidden = true;
      return;
    }

    this.resizeCanvas();
    this.initParticles();
    this.animate();

    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.initParticles();
    });
  }

  resizeCanvas() {
    this.canvas.width = this.canvas.offsetWidth;
    this.canvas.height = this.canvas.offsetHeight;
  }

  initParticles() {
    this.particles = [];
    const count = Math.min(
      90,
      Math.floor(this.canvas.width / 11)
    );

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.8 + 0.8,
        a: Math.random() * 0.45 + 0.15
      });
    }
  }

  animate = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw connections
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 110) {
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(0, 229, 255, ${0.11 * (1 - distance / 110)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.stroke();
        }
      }
    }

    // Draw and update particles
    this.particles.forEach((p) => {
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(0, 229, 255, ${p.a})`;
      this.ctx.fill();

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;
    });

    this.frameId = requestAnimationFrame(this.animate);
  };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ParticleSystem();
  });
} else {
  new ParticleSystem();
}

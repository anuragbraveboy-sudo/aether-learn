// Fullscreen Confetti Canvas Particle Engine

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  decay: number;
  opacity: number;
}

class ConfettiEngineClass {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: ConfettiPiece[] = [];
  private active = false;

  public init() {
    this.canvas = document.getElementById('confetti-canvas') as HTMLCanvasElement;
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
    }
  }

  public burst() {
    if (!this.canvas) {
      this.init();
    }
    if (!this.canvas || !this.ctx) return;

    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.particles = [];
    this.active = true;

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#6366f1'];
    
    // Generate 150 pieces
    for (let i = 0; i < 150; i++) {
      this.particles.push({
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.55,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.7) * 18 - 4,
        size: Math.random() * 7 + 4.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.15,
        gravity: 0.35,
        decay: Math.random() * 0.015 + 0.005,
        opacity: 1.0
      });
    }

    this.loop();
  }

  private loop() {
    if (!this.active || !this.ctx || !this.canvas || this.particles.length === 0) {
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
      this.active = false;
      return;
    }

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.opacity -= p.decay;

      if (p.opacity <= 0 || p.y > this.canvas.height) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.opacity;
      
      // Draw small card confetti
      this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      this.ctx.restore();
    }

    requestAnimationFrame(() => this.loop());
  }
}

const ConfettiEngine = new ConfettiEngineClass();
export default ConfettiEngine;

/* =====================================================
   QuoteVerse — Particle System (Canvas Background)
   ===================================================== */

(function() {
  'use strict';

  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');

  let particles = [];
  let animFrame;
  let W, H;

  const CONFIG = {
    count: 80,
    minRadius: 0.5,
    maxRadius: 2.5,
    speed: 0.3,
    connectionDistance: 120,
    colors: ['#7C3AED', '#06B6D4', '#F59E0B', '#F43F5E', '#3B82F6'],
    baseAlpha: 0.6,
    connectionAlpha: 0.08,
  };

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomColor() {
    return CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * CONFIG.speed,
      vy: (Math.random() - 0.5) * CONFIG.speed,
      r: CONFIG.minRadius + Math.random() * (CONFIG.maxRadius - CONFIG.minRadius),
      color: randomColor(),
      alpha: 0.2 + Math.random() * CONFIG.baseAlpha,
      alphaDir: Math.random() < 0.5 ? 1 : -1,
      alphaDelta: 0.003 + Math.random() * 0.005,
      pulsePhase: Math.random() * Math.PI * 2,
    };
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < CONFIG.count; i++) {
      particles.push(createParticle());
    }
  }

  function drawParticle(p) {
    const pulse = Math.sin(p.pulsePhase) * 0.3 + 0.7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.fill();

    // Glow
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * pulse * 3, 0, Math.PI * 2);
    const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
    grd.addColorStop(0, p.color);
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.globalAlpha = p.alpha * 0.15;
    ctx.fill();
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectionDistance) {
          const alpha = (1 - dist / CONFIG.connectionDistance) * CONFIG.connectionAlpha;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = particles[i].color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function updateParticle(p) {
    p.x += p.vx;
    p.y += p.vy;
    p.pulsePhase += 0.02;

    // Bounce off edges
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;

    // Wrap alternative
    if (p.x < -10) p.x = W + 10;
    if (p.x > W + 10) p.x = -10;
    if (p.y < -10) p.y = H + 10;
    if (p.y > H + 10) p.y = -10;

    // Alpha breathing
    p.alpha += p.alphaDelta * p.alphaDir;
    if (p.alpha > CONFIG.baseAlpha || p.alpha < 0.1) {
      p.alphaDir *= -1;
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    drawConnections();

    particles.forEach(p => {
      updateParticle(p);
      drawParticle(p);
    });

    ctx.globalAlpha = 1;
    animFrame = requestAnimationFrame(animate);
  }

  // Mouse repulsion effect
  let mouse = { x: -999, y: -999 };
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;

    // Repel nearby particles
    particles.forEach(p => {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 80) {
        const force = (80 - dist) / 80;
        p.vx += (dx / dist) * force * 0.5;
        p.vy += (dy / dist) * force * 0.5;
        // Cap speed
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > CONFIG.speed * 5) {
          p.vx = (p.vx / speed) * CONFIG.speed * 5;
          p.vy = (p.vy / speed) * CONFIG.speed * 5;
        }
      }
    });
  });

  // Init
  resize();
  initParticles();
  animate();

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });

  // Expose for cleanup
  window.QuoteVerseParticles = {
    destroy: () => cancelAnimationFrame(animFrame)
  };
})();

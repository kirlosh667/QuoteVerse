/* =====================================================
   QuoteVerse — Galaxy Star Visualization
   ===================================================== */

const GalaxyRenderer = (function() {
  'use strict';

  let canvas, ctx, W, H;
  let stars = [];
  let angle = 0;
  let isDragging = false;
  let lastX = 0;
  let rotSpeed = 0.003;

  const STAR_COLORS = [
    '#7C3AED', '#06B6D4', '#F59E0B', '#F43F5E',
    '#10B981', '#3B82F6', '#A78BFA', '#67E8F9',
  ];

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    resize();

    // Drag to rotate
    canvas.addEventListener('mousedown', e => { isDragging = true; lastX = e.clientX; });
    canvas.addEventListener('mousemove', e => {
      if (!isDragging) return;
      angle += (e.clientX - lastX) * 0.005;
      lastX = e.clientX;
    });
    canvas.addEventListener('mouseup', () => isDragging = false);
    canvas.addEventListener('mouseleave', () => isDragging = false);

    // Touch
    canvas.addEventListener('touchstart', e => { lastX = e.touches[0].clientX; });
    canvas.addEventListener('touchmove', e => {
      angle += (e.touches[0].clientX - lastX) * 0.005;
      lastX = e.touches[0].clientX;
      e.preventDefault();
    }, { passive: false });

    window.addEventListener('resize', resize);
    render();
  }

  function resize() {
    if (!canvas) return;
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function setSavedQuotes(quotes) {
    stars = quotes.map((q, i) => {
      // Distribute in a sphere
      const phi   = Math.acos(-1 + (2 * i) / Math.max(quotes.length, 1));
      const theta = Math.sqrt(quotes.length * Math.PI) * phi;
      const r     = Math.min(W, H) * 0.3;

      return {
        x3d: r * Math.sin(phi) * Math.cos(theta),
        y3d: r * Math.sin(phi) * Math.sin(theta) * 0.5,
        z3d: r * Math.cos(phi),
        color: STAR_COLORS[i % STAR_COLORS.length],
        size:  2 + Math.random() * 3,
        quote: q,
        phase: Math.random() * Math.PI * 2,
      };
    });
  }

  function project(star) {
    // Rotate around Y axis
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const x = star.x3d * cosA - star.z3d * sinA;
    const z = star.x3d * sinA + star.z3d * cosA;
    const y = star.y3d;

    // Perspective
    const fov  = 400;
    const scale = fov / (fov + z + 300);
    return {
      sx: W / 2 + x * scale,
      sy: H / 2 + y * scale,
      scale,
      z,
    };
  }

  function drawBackground() {
    // Deep space gradient
    const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H));
    grd.addColorStop(0, 'rgba(20,10,50,0.6)');
    grd.addColorStop(1, 'rgba(5,5,16,0.95)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    // Background tiny stars
    for (let i = 0; i < 60; i++) {
      const x = ((i * 137.508) % W);
      const y = ((i * 97.3)   % H);
      const a = 0.1 + (i % 5) * 0.08;
      ctx.beginPath();
      ctx.arc(x, y, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fill();
    }
  }

  function render() {
    if (!canvas) return;

    ctx.clearRect(0, 0, W, H);
    drawBackground();

    if (!isDragging) angle += rotSpeed;

    if (stars.length === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.font = '14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Save quotes to populate your galaxy', W/2, H/2);
      ctx.textAlign = 'left';
      requestAnimationFrame(render);
      return;
    }

    // Sort by z for painter's algorithm
    const sorted = stars.map(s => ({ star: s, proj: project(s) }))
                        .sort((a, b) => a.proj.z - b.proj.z);

    // Draw connections between nearby stars
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i].proj;
        const b = sorted[j].proj;
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = sorted[i].star.color;
          ctx.globalAlpha = (1 - dist/80) * 0.15;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    // Draw stars
    sorted.forEach(({ star, proj }) => {
      const twinkle = Math.sin(Date.now() * 0.002 + star.phase) * 0.3 + 0.7;
      const size = star.size * proj.scale * twinkle * 2;

      // Glow halo
      const grd = ctx.createRadialGradient(proj.sx, proj.sy, 0, proj.sx, proj.sy, size * 4);
      grd.addColorStop(0, star.color);
      grd.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, size * 4, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.globalAlpha = 0.2 * proj.scale;
      ctx.fill();

      // Core star
      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, size, 0, Math.PI * 2);
      ctx.fillStyle = star.color;
      ctx.globalAlpha = 0.9;
      ctx.fill();

      // Bright center
      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, size * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.globalAlpha = 0.8 * twinkle;
      ctx.fill();

      ctx.globalAlpha = 1;
    });

    requestAnimationFrame(render);
  }

  return { init, setSavedQuotes };
})();

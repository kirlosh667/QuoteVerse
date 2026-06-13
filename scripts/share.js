/* =====================================================
   QuoteVerse — Share Card Generator
   ===================================================== */

const ShareEngine = (function() {
  'use strict';

  function showShareModal(quote) {
    const modal   = document.getElementById('modal-share');
    const textEl  = document.getElementById('share-quote-text');
    const authEl  = document.getElementById('share-author-text');

    textEl.textContent = quote.text;
    authEl.textContent = '— ' + quote.author;

    modal.style.display = 'flex';
    lucide.createIcons({ nodes: modal.querySelectorAll('[data-lucide]') });
  }

  function closeShareModal() {
    document.getElementById('modal-share').style.display = 'none';
  }

  async function downloadCard(quote) {
    const cardEl = document.getElementById('share-card-inner');

    // Generate a beautiful gradient card as a canvas
    const canvas = document.createElement('canvas');
    canvas.width  = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const grd = ctx.createLinearGradient(0, 0, 1200, 630);
    grd.addColorStop(0, '#1A0A2E');
    grd.addColorStop(0.5, '#0A1A2E');
    grd.addColorStop(1, '#050510');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 1200, 630);

    // Orb effect top-left
    const orb1 = ctx.createRadialGradient(200, 150, 0, 200, 150, 400);
    orb1.addColorStop(0, 'rgba(124,58,237,0.35)');
    orb1.addColorStop(1, 'transparent');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, 1200, 630);

    // Orb effect bottom-right
    const orb2 = ctx.createRadialGradient(1000, 500, 0, 1000, 500, 350);
    orb2.addColorStop(0, 'rgba(6,182,212,0.25)');
    orb2.addColorStop(1, 'transparent');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, 1200, 630);

    // Logo text
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.textAlign = 'center';
    ctx.fillText('QuoteVerse', 600, 80);

    // Top accent line
    const lineGrd = ctx.createLinearGradient(400, 0, 800, 0);
    lineGrd.addColorStop(0, 'transparent');
    lineGrd.addColorStop(0.3, '#7C3AED');
    lineGrd.addColorStop(0.7, '#06B6D4');
    lineGrd.addColorStop(1, 'transparent');
    ctx.strokeStyle = lineGrd;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(350, 110);
    ctx.lineTo(850, 110);
    ctx.stroke();

    // Quote mark
    ctx.font = 'bold 120px Georgia, serif';
    ctx.fillStyle = 'rgba(124,58,237,0.3)';
    ctx.textAlign = 'left';
    ctx.fillText('"', 80, 200);

    // Quote text — word-wrapped
    ctx.font = 'italic 42px Georgia, serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.textAlign = 'center';
    wrapText(ctx, quote.text, 600, 270, 900, 58);

    // Author
    ctx.font = '500 26px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.textAlign = 'center';
    ctx.fillText('— ' + quote.author, 600, 550);

    // Bottom watermark
    ctx.font = '18px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.textAlign = 'right';
    ctx.fillText('quoteverse.app', 1170, 610);

    // Download
    const link = document.createElement('a');
    link.download = 'quoteverse-' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics  = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  }

  function copyToClipboard(text, author) {
    const full = `"${text}" — ${author}\n\nvia QuoteVerse`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(full);
    } else {
      const el = document.createElement('textarea');
      el.value = full;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
  }

  return { showShareModal, closeShareModal, downloadCard, copyToClipboard };
})();

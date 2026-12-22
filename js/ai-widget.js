window.mountAIWidget = function(container) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = container.clientWidth || 320;
  canvas.height = 220;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '220px';
  canvas.style.borderRadius = '8px';
  canvas.style.background = '#0d131f';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return function() {};
  let animId;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#00e5bc';

  const particles = Array.from({ length: 24 }, () => ({
    x: Math.random() * (canvas.width - 60) + 30,
    y: Math.random() * 160 + 30,
    vx: (Math.random() - 0.5) * 1.5,
    vy: (Math.random() - 0.5) * 1.5,
    scrubbed: Math.random() > 0.5,
    radius: 3 + Math.random() * 2
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const boxX = 24;
    const boxY = 20;
    const boxW = canvas.width - 48;
    const boxH = canvas.height - 40;

    // Sandbox perimeter
    ctx.strokeStyle = '#212f46';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.setLineDash([]);

    // Air-gap badge
    ctx.fillStyle = '#192233';
    ctx.fillRect(boxX + 10, boxY - 9, 140, 18);
    ctx.strokeStyle = accent;
    ctx.strokeRect(boxX + 10, boxY - 9, 140, 18);
    ctx.fillStyle = accent;
    ctx.font = '10px monospace';
    ctx.fillText('AIR-GAP ISOLATED: 0 B/s', boxX + 16, boxY + 4);

    // Animate tokens
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < boxX + 10 || p.x > boxX + boxW - 10) p.vx *= -1;
      if (p.y < boxY + 16 || p.y > boxY + boxH - 10) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.scrubbed ? accent : '#ff4d6d';
      ctx.shadowColor = p.scrubbed ? accent : '#ff4d6d';
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Scanline
    const scanY = boxY + ((Date.now() / 20) % (boxH - 10));
    ctx.strokeStyle = accent + '33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boxX, scanY);
    ctx.lineTo(boxX + boxW, scanY);
    ctx.stroke();

    animId = requestAnimationFrame(draw);
  }
  draw();

  return () => cancelAnimationFrame(animId);
};
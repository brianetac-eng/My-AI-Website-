window.mountAIWidget = function(container) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '220px';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '8px';
  canvas.style.background = 'radial-gradient(circle at center, #171d26 0%, #0c0e12 100%)';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let animId;
  let width, height;
  let nodes = [];
  let mouse = { x: -100, y: -100, active: false };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = canvas.width = rect.width * (window.devicePixelRatio || 1);
    height = canvas.height = 220 * (window.devicePixelRatio || 1);
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    initNodes(rect.width, 220);
  }

  function initNodes(w, h) {
    nodes = [];
    const count = Math.floor(w / 22);
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2 + 1.5,
        pulse: Math.random() * Math.PI
      });
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.active = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.active = false; });

  function draw() {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = 220;
    ctx.clearRect(0, 0, w, h);

    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f59e0b';

    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i];
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.04;

      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      if (mouse.active) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          p.x -= (dx / dist) * 0.5;
          p.y -= (dy / dist) * 0.5;
        }
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const p2 = nodes[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 65) {
          ctx.beginPath();
          ctx.strokeStyle = accentColor;
          ctx.globalAlpha = (1 - dist / 65) * 0.35;
          ctx.lineWidth = 0.8;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      const rPulse = p.radius + Math.sin(p.pulse) * 0.8;
      ctx.beginPath();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = accentColor;
      ctx.arc(p.x, p.y, Math.max(0.5, rPulse), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    animId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
};
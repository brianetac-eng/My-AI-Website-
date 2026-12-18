window.mountAIWidget = function(container) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '220px';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '8px';
  canvas.style.background = '#090d0b';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let animId;
  let w, h;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = canvas.width = rect.width * (window.devicePixelRatio || 1);
    h = canvas.height = 220 * (window.devicePixelRatio || 1);
  }
  resize();
  window.addEventListener('resize', resize);

  const nodes = [];
  const count = 18;
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.002,
      vy: (Math.random() - 0.5) * 0.002,
      sharded: Math.random() > 0.35,
      pulse: Math.random() * Math.PI * 2
    });
  }

  const packets = [];

  function draw() {
    ctx.clearRect(0, 0, w, h);

    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0.05 || n.x > 0.95) n.vx *= -1;
      if (n.y < 0.05 || n.y > 0.95) n.vy *= -1;
      n.pulse += 0.04;
    });

    if (Math.random() < 0.08) {
      const src = nodes[Math.floor(Math.random() * nodes.length)];
      const dst = nodes[Math.floor(Math.random() * nodes.length)];
      if (src !== dst) {
        packets.push({ x: src.x, y: src.y, tx: dst.x, ty: dst.y, progress: 0, sharded: dst.sharded });
      }
    }

    // Connections
    ctx.lineWidth = 1 * (window.devicePixelRatio || 1);
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = (nodes[i].x - nodes[j].x) * w;
        const dy = (nodes[i].y - nodes[j].y) * h;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 90 * (window.devicePixelRatio || 1)) {
          const alpha = (1 - dist / (90 * (window.devicePixelRatio || 1))) * 0.25;
          ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
          ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
          ctx.stroke();
        }
      }
    }

    // Packets
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.progress += 0.025;
      const cx = (p.x + (p.tx - p.x) * p.progress) * w;
      const cy = (p.y + (p.ty - p.y) * p.progress) * h;
      ctx.fillStyle = p.sharded ? '#10b981' : '#34d399';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5 * (window.devicePixelRatio || 1), 0, Math.PI * 2);
      ctx.fill();
      if (p.progress >= 1) packets.splice(i, 1);
    }

    // Nodes
    nodes.forEach(n => {
      const nx = n.x * w;
      const ny = n.y * h;
      const rad = (n.sharded ? 4 : 2.5) * (window.devicePixelRatio || 1);
      const glow = Math.sin(n.pulse) * 2;

      ctx.fillStyle = n.sharded ? '#10b981' : '#059669';
      ctx.beginPath();
      ctx.arc(nx, ny, rad + glow, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = n.sharded ? 'rgba(16, 185, 129, 0.4)' : 'rgba(5, 150, 105, 0.2)';
      ctx.beginPath();
      ctx.arc(nx, ny, rad * 2.2, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Telemetry text overlay
    ctx.fillStyle = '#10b981';
    ctx.font = `${10 * (window.devicePixelRatio || 1)}px monospace`;
    ctx.fillText('EDGE CONCURRENCY: 99.4% LOCAL', 12 * (window.devicePixelRatio || 1), 20 * (window.devicePixelRatio || 1));
    ctx.fillStyle = '#7ea393';
    ctx.fillText(`ACTIVE SHARDS: ${nodes.filter(n => n.sharded).length} WASM CORES`, 12 * (window.devicePixelRatio || 1), 36 * (window.devicePixelRatio || 1));

    animId = requestAnimationFrame(draw);
  }

  draw();
  return function unmount() {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
  };
};
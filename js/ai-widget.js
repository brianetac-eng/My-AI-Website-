window.mountAIWidget = function(container) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = container.clientWidth || 320;
  canvas.height = 220;
  canvas.style.display = 'block';
  canvas.style.borderRadius = '8px';
  canvas.style.background = '#090d0b';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let animId;
  const nodes = Array.from({ length: 48 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.9,
    vy: (Math.random() - 0.5) * 0.9,
    cluster: Math.floor(Math.random() * 3),
    radius: 2 + Math.random() * 2.5
  }));

  const colors = ['#00f59b', '#38bdf8', '#fbbf24'];

  function render() {
    ctx.fillStyle = 'rgba(9, 13, 11, 0.28)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 10 || p.x > canvas.width - 10) p.vx *= -1;
      if (p.y < 10 || p.y > canvas.height - 10) p.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const q = nodes[j];
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 46 && p.cluster === q.cluster) {
          ctx.strokeStyle = colors[p.cluster] + '33';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = colors[p.cluster];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#8ba897';
    ctx.font = '10px monospace';
    ctx.fillText('Client SIMD Vector Matrix: Active', 12, canvas.height - 12);
    animId = requestAnimationFrame(render);
  }
  render();
  return () => cancelAnimationFrame(animId);
};
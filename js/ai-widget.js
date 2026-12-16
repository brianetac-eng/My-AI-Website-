window.mountAIWidget = function(container) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '220px';
  canvas.style.display = 'block';
  canvas.style.borderRadius = '8px';
  canvas.style.background = '#0d131c';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let animId;
  const dpr = window.devicePixelRatio || 1;

  function resize() {
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
  }
  resize();
  window.addEventListener('resize', resize);

  const lanes = 14;
  const blocks = [];
  for (let i = 0; i < 48; i++) {
    blocks.push({
      lane: Math.floor(Math.random() * lanes),
      x: Math.random() * 500,
      w: 24 + Math.random() * 40,
      speed: 1.2 + Math.random() * 2,
      isHit: Math.random() > 0.28
    });
  }

  function draw() {
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const laneH = h / lanes;
    for (let l = 0; l < lanes; l++) {
      ctx.strokeStyle = '#182433';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, l * laneH);
      ctx.lineTo(w, l * laneH);
      ctx.stroke();
    }

    blocks.forEach(b => {
      b.x += b.speed;
      if (b.x > w + 60) {
        b.x = -b.w - 10;
        b.lane = Math.floor(Math.random() * lanes);
        b.isHit = Math.random() > 0.25;
      }
      const y = b.lane * laneH + 3;
      const height = laneH - 6;
      if (b.isHit) {
        ctx.fillStyle = '#f59e0b';
        ctx.shadowColor = 'rgba(245, 158, 11, 0.4)';
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = '#2e4159';
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.roundRect(b.x, y, b.w, height, 3);
      ctx.fill();
    });

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#8295ab';
    ctx.font = '10px monospace';
    ctx.fillText('CACHE HIT RATIO: ~78.4% | EDGE LATENCY: 142ms', 12, h - 10);

    ctx.restore();
    animId = requestAnimationFrame(draw);
  }
  draw();

  return function cleanup() {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
  };
};
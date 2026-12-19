window.mountAIWidget = function(container) {
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = container.clientWidth || 320;
  canvas.height = 220;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.borderRadius = '6px';
  canvas.style.background = '#0d131a';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let frame = 0;
  const nodes = Array.from({length: 18}, (_, i) => ({
    x: 30 + (i % 6) * ((canvas.width - 60) / 5),
    y: 40 + Math.floor(i / 6) * 65,
    pulse: Math.random() * Math.PI * 2
  }));
  function render() {
    ctx.fillStyle = 'rgba(13, 19, 26, 0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    frame += 0.04;
    nodes.forEach((n, idx) => {
      const p = Math.sin(frame + n.pulse);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 4 + p * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#00ff9d';
      ctx.shadowColor = '#00ff9d';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
      if (idx % 6 < 5) {
        const next = nodes[idx + 1];
        ctx.strokeStyle = 'rgba(0, 255, 157, 0.18)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
      }
    });
    requestAnimationFrame(render);
  }
  render();
};
window.mountAIWidget = function (container) {
  container.innerHTML = "";
  const canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = "220px";
  canvas.style.display = "block";
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#10b981";
  const width = (canvas.width = container.clientWidth || 320);
  const height = (canvas.height = 220);
  const pointer = { x: width / 2, y: height / 2 };
  const nodes = Array.from({ length: 26 }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 1.1, vy: (Math.random() - 0.5) * 1.1 }));
  canvas.addEventListener("mousemove", (e) => { const rect = canvas.getBoundingClientRect(); pointer.x = e.clientX - rect.left; pointer.y = e.clientY - rect.top; });
  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
      const dist = Math.hypot(pointer.x - n.x, pointer.y - n.y);
      if (dist < 110) { ctx.strokeStyle = accent; ctx.globalAlpha = 1 - dist / 110; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); }
      ctx.globalAlpha = 0.85; ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(n.x, n.y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
};

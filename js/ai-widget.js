window.mountAIWidget = function(container) {
  container.innerHTML = '';
  var canvas = document.createElement('canvas');
  canvas.width = container.clientWidth || 360;
  canvas.height = 220;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '220px';
  canvas.style.borderRadius = '8px';
  canvas.style.background = '#090d12';
  container.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var nodes = [];
  var count = 18;
  for (var i = 0; i < count; i++) {
    nodes.push({
      x: 30 + Math.random() * (canvas.width - 60),
      y: 20 + Math.random() * (canvas.height - 70),
      vx: (Math.random() - 0.5) * 0.9,
      vy: (Math.random() - 0.5) * 0.9,
      size: 3 + Math.random() * 3,
      active: true
    });
  }

  var hashProgress = 0;
  var cycleTime = 0;
  var animId;

  function render() {
    ctx.fillStyle = 'rgba(9, 13, 18, 0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    cycleTime += 0.02;
    hashProgress = (Math.sin(cycleTime) + 1) / 2;

    var targetX = canvas.width / 2;
    var targetY = canvas.height - 35;

    // Draw target anchor node
    ctx.save();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(targetX, targetY, 12 + hashProgress * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.fill();
    ctx.restore();

    // Draw connecting vectors and nodes
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 15 || n.x > canvas.width - 15) n.vx *= -1;
      if (n.y < 15 || n.y > canvas.height - 65) n.vy *= -1;

      var curX = n.x * (1 - hashProgress * 0.7) + targetX * (hashProgress * 0.7);
      var curY = n.y * (1 - hashProgress * 0.7) + targetY * (hashProgress * 0.7);

      ctx.strokeStyle = 'rgba(16, 185, 129, ' + (0.15 + (1 - hashProgress) * 0.35) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(curX, curY);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(curX, curY, n.size * (1 - hashProgress * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    // Signature label
    ctx.fillStyle = '#8ba1b7';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    var shortHash = 'HMAC-SHA256: 0x' + Math.floor((1 - hashProgress) * 999999 + 100000).toString(16).toUpperCase();
    ctx.fillText(shortHash + ' | CRDT State Hydrated', canvas.width / 2, canvas.height - 12);

    animId = requestAnimationFrame(render);
  }
  render();

  return function() {
    if (animId) cancelAnimationFrame(animId);
  };
};
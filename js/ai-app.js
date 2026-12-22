window.mountAIApp = function(container, monetization) {
  container.innerHTML = '';
  container.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
  container.style.color = '#f3f7fb';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '14px';

  var controls = document.createElement('div');
  controls.style.display = 'grid';
  controls.style.gridTemplateColumns = 'repeat(auto-fit, minmax(180px, 1fr))';
  controls.style.gap = '10px';

  function createField(label, min, max, val, step, unit) {
    var wrap = document.createElement('div');
    wrap.style.background = '#0f1721';
    wrap.style.padding = '10px 12px';
    wrap.style.borderRadius = '8px';
    wrap.style.border = '1px solid #1e2e42';

    var title = document.createElement('div');
    title.style.fontSize = '12px';
    title.style.color = '#8ba1b7';
    title.style.marginBottom = '6px';
    title.innerText = label;
    wrap.appendChild(title);

    var input = document.createElement('input');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.value = val;
    input.step = step;
    input.style.width = '100%';
    input.style.accentColor = '#10b981';
    wrap.appendChild(input);

    var display = document.createElement('div');
    display.style.fontSize = '14px';
    display.style.fontWeight = 'bold';
    display.style.marginTop = '4px';
    display.style.color = '#10b981';
    wrap.appendChild(display);

    return { wrap: wrap, input: input, display: display, unit: unit };
  }

  var mauField = createField('Monthly Active Workflows', 500, 100000, 8500, 500, '');
  var priceField = createField('Micro-Tool Price / Mo ($)', 3, 49, 14, 1, '$');
  var stateSizeField = createField('Payload Size / State (KB)', 2, 256, 16, 2, ' KB');

  controls.appendChild(mauField.wrap);
  controls.appendChild(priceField.wrap);
  controls.appendChild(stateSizeField.wrap);
  container.appendChild(controls);

  var results = document.createElement('div');
  results.style.background = '#172332';
  results.style.borderRadius = '8px';
  results.style.padding = '14px';
  results.style.border = '1px solid #1e2e42';
  results.style.display = 'grid';
  results.style.gridTemplateColumns = 'repeat(auto-fit, minmax(130px, 1fr))';
  results.style.gap = '10px';
  container.appendChild(results);

  var exportSection = document.createElement('div');
  exportSection.style.display = 'flex';
  exportSection.style.flexWrap = 'wrap';
  exportSection.style.gap = '10px';
  container.appendChild(exportSection);

  var downloadBtn = document.createElement('button');
  downloadBtn.innerText = 'Download Architecture Spec (.md)';
  downloadBtn.style.flex = '1';
  downloadBtn.style.minWidth = '180px';
  downloadBtn.style.padding = '10px 14px';
  downloadBtn.style.background = '#0f1721';
  downloadBtn.style.border = '1px solid #1e2e42';
  downloadBtn.style.borderRadius = '6px';
  downloadBtn.style.color = '#f3f7fb';
  downloadBtn.style.fontSize = '13px';
  downloadBtn.style.cursor = 'pointer';
  downloadBtn.style.fontWeight = '600';
  exportSection.appendChild(downloadBtn);

  var proBtn = document.createElement('button');
  proBtn.innerText = 'Get Complete Edge-Snapshot SDK ($49)';
  proBtn.style.flex = '1';
  proBtn.style.minWidth = '200px';
  proBtn.style.padding = '10px 14px';
  proBtn.style.background = '#10b981';
  proBtn.style.border = 'none';
  proBtn.style.borderRadius = '6px';
  proBtn.style.color = '#022c22';
  proBtn.style.fontSize = '13px';
  proBtn.style.cursor = 'pointer';
  proBtn.style.fontWeight = '700';
  exportSection.appendChild(proBtn);

  function recalculate() {
    var mau = parseInt(mauField.input.value, 10);
    var price = parseInt(priceField.input.value, 10);
    var kb = parseInt(stateSizeField.input.value, 10);

    mauField.display.innerText = mau.toLocaleString();
    priceField.display.innerText = '$' + price;
    stateSizeField.display.innerText = kb + ' KB';

    var grossRevenue = mau * price;
    // Traditional: Managed Postgres base ($45) + connection pool ($25) + read replicas/egress ~ $0.012 per MAU
    var tradCost = 70 + (mau * 0.015);
    // Zero-DB Edge Snapshots: Cloudflare Workers KV / Edge caches ~ $0.00018 per MAU
    var zeroCost = Math.max(5, mau * 0.00035);

    var tradMargin = ((grossRevenue - tradCost) / grossRevenue) * 100;
    var zeroMargin = ((grossRevenue - zeroCost) / grossRevenue) * 100;
    var monthlySavings = tradCost - zeroCost;

    results.innerHTML = `
      <div>
        <div style="font-size:11px;color:#8ba1b7;">Gross MRR</div>
        <div style="font-size:18px;font-weight:700;color:#f3f7fb;margin-top:2px;">$${grossRevenue.toLocaleString()}</div>
      </div>
      <div>
        <div style="font-size:11px;color:#8ba1b7;">Edge Infra Cost</div>
        <div style="font-size:18px;font-weight:700;color:#10b981;margin-top:2px;">$${zeroCost.toFixed(2)}/mo</div>
      </div>
      <div>
        <div style="font-size:11px;color:#8ba1b7;">Net Margin</div>
        <div style="font-size:18px;font-weight:700;color:#10b981;margin-top:2px;">${zeroMargin.toFixed(1)}%</div>
      </div>
      <div>
        <div style="font-size:11px;color:#8ba1b7;">Infra Savings / Yr</div>
        <div style="font-size:18px;font-weight:700;color:#f3f7fb;margin-top:2px;">$${(monthlySavings * 12).toLocaleString(undefined, {maximumFractionDigits:0})}</div>
      </div>
    `;
  }

  mauField.input.addEventListener('input', recalculate);
  priceField.input.addEventListener('input', recalculate);
  stateSizeField.input.addEventListener('input', recalculate);
  recalculate();

  downloadBtn.onclick = function() {
    var mau = mauField.input.value;
    var price = priceField.input.value;
    var spec = '# Zero-Database Signed Snapshot Architecture\n\n' +
      '## Projected Metrics\n' +
      '- Monthly Active Workflows: ' + mau + '\n' +
      '- Micro-Tool Price: $' + price + '/mo\n' +
      '- State Architecture: Client-Side CRDT (Automerge/Yjs) + Edge WebCrypto Hash\n\n' +
      '## Cryptographic Verification Blueprint\n' +
      '1. Client mutations compile to Uint8Array buffer.\n' +
      '2. Sub-millisecond HMAC signature produced via window.crypto.subtle.\n' +
      '3. Encrypted snapshots serialized into canonical URL hash fragments or Edge KV nodes.\n' +
      '4. Cold start latency: 0ms (Zero hosted multi-tenant database queries).\n';

    var blob = new Blob([spec], { type: 'text/markdown' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'zero-db-snapshot-spec.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  proBtn.onclick = function() {
    if (monetization && monetization.proProduct && monetization.proProduct.checkoutUrl) {
      window.open(monetization.proProduct.checkoutUrl, '_blank');
    } else {
      alert('Snapshot Starter SDK: Includes TypeScript HMAC Edge Gateways, Loro CRDT Hydration Hooks, and Zero-Knowledge Sync workers.');
    }
  };
};
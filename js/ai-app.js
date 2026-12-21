window.mountAIApp = function(container, monetization) {
  container.innerHTML = `
    <div style="padding:1.25rem; background:var(--surface,#121915); border:1px solid var(--border,#21362a); border-radius:10px; font-family:sans-serif; color:var(--text,#eaf5ef);">
      <div style="margin-bottom:1rem;">
        <h4 style="margin:0 0 0.25rem; font-size:1.05rem; color:var(--accent,#00f59b);">Edge Vector Cost Arbitrage Engine</h4>
        <p style="margin:0; font-size:0.85rem; color:var(--textMuted,#8ba897);">Estimate your recurring infrastructure savings by moving vector query execution client-side.</p>
      </div>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap:0.75rem; margin-bottom:1rem;">
        <div>
          <label style="display:block; font-size:0.75rem; margin-bottom:0.25rem; color:var(--textMuted,#8ba897);">Monthly Queries</label>
          <input id="calc-queries" type="number" value="250000" step="10000" style="width:100%; box-sizing:border-box; background:var(--surfaceAlt,#18231d); border:1px solid var(--border,#21362a); color:var(--text,#eaf5ef); padding:0.4rem; border-radius:6px; font-size:0.85rem;">
        </div>
        <div>
          <label style="display:block; font-size:0.75rem; margin-bottom:0.25rem; color:var(--textMuted,#8ba897);">Index Chunks (Docs)</label>
          <input id="calc-docs" type="number" value="50000" step="5000" style="width:100%; box-sizing:border-box; background:var(--surfaceAlt,#18231d); border:1px solid var(--border,#21362a); color:var(--text,#eaf5ef); padding:0.4rem; border-radius:6px; font-size:0.85rem;">
        </div>
        <div>
          <label style="display:block; font-size:0.75rem; margin-bottom:0.25rem; color:var(--textMuted,#8ba897);">SaaS Monthly Fee ($)</label>
          <input id="calc-price" type="number" value="29" step="1" style="width:100%; box-sizing:border-box; background:var(--surfaceAlt,#18231d); border:1px solid var(--border,#21362a); color:var(--text,#eaf5ef); padding:0.4rem; border-radius:6px; font-size:0.85rem;">
        </div>
      </div>
      <div id="calc-results" style="background:var(--surfaceAlt,#18231d); border:1px solid var(--border,#21362a); border-radius:8px; padding:0.85rem; margin-bottom:1rem; font-size:0.85rem;"></div>
      <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
        <button id="btn-download-manifest" style="flex:1; min-width:140px; background:transparent; border:1px solid var(--accent,#00f59b); color:var(--accent,#00f59b); padding:0.5rem; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.85rem;">Export Setup Blueprint</button>
        <button id="btn-upgrade-pro" style="flex:1; min-width:140px; background:var(--accent,#00f59b); border:none; color:var(--accentText,#051f13); padding:0.5rem; border-radius:6px; font-weight:700; cursor:pointer; font-size:0.85rem;">Get Quantized Starter Repo &rarr;</button>
      </div>
    </div>
  `;

  const qInput = container.querySelector('#calc-queries');
  const dInput = container.querySelector('#calc-docs');
  const pInput = container.querySelector('#calc-price');
  const resultsDiv = container.querySelector('#calc-results');
  const dlBtn = container.querySelector('#btn-download-manifest');
  const proBtn = container.querySelector('#btn-upgrade-pro');

  function recalculate() {
    const queries = Math.max(0, parseInt(qInput.value) || 0);
    const docs = Math.max(0, parseInt(dInput.value) || 0);
    const monthlyPrice = Math.max(0, parseFloat(pInput.value) || 0);

    const hostedVectorCost = 70 + (docs * 0.00045) + (queries * 0.00035);
    const staticEdgeCost = Math.max(0.5, (queries * 0.000004) + (docs * 0.00002));
    const netSavings = hostedVectorCost - staticEdgeCost;
    const marginDelta = ((netSavings / (hostedVectorCost || 1)) * 100).toFixed(1);

    resultsDiv.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
        <div>
          <div style="color:var(--textMuted,#8ba897); font-size:0.75rem;">Cloud Vector Infra / mo</div>
          <div style="font-size:1.1rem; font-weight:700; color:#f87171;">$${hostedVectorCost.toFixed(2)}</div>
        </div>
        <div>
          <div style="color:var(--textMuted,#8ba897); font-size:0.75rem;">Client Wasm SQLite / mo</div>
          <div style="font-size:1.1rem; font-weight:700; color:var(--accent,#00f59b);">$${staticEdgeCost.toFixed(2)}</div>
        </div>
      </div>
      <div style="margin-top:0.75rem; padding-top:0.5rem; border-top:1px dashed var(--border,#21362a); display:flex; justify-content:space-between; align-items:center;">
        <span style="color:var(--textMuted,#8ba897);">Annual Marginal Savings:</span>
        <span style="font-weight:700; color:var(--accent,#00f59b);">+$${(netSavings * 12).toFixed(2)}/yr (${marginDelta}%)</span>
      </div>
    `;
  }

  qInput.addEventListener('input', recalculate);
  dInput.addEventListener('input', recalculate);
  pInput.addEventListener('input', recalculate);
  recalculate();

  dlBtn.addEventListener('click', function() {
    const payload = {
      architecture: 'client-wasm-sqlite-vectors',
      estimatedQueries: qInput.value,
      docIndexSize: dInput.value,
      quantizationSpec: 'int8-cosine-similarity',
      generatedDate: '2026-12-21'
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wasm-vector-spec.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  proBtn.addEventListener('click', function() {
    if (monetization && monetization.proProduct && monetization.proProduct.checkoutUrl) {
      window.location.href = monetization.proProduct.checkoutUrl;
    } else {
      alert('Access to pre-compiled Wasm Vector Starter repo is unlocking shortly.');
    }
  });
};
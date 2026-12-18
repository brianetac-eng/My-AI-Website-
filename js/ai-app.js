window.mountAIApp = function(container, monetization) {
  container.innerHTML = '';
  
  const root = document.createElement('div');
  root.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  root.style.color = '#ecfdf5';
  root.style.display = 'grid';
  root.style.gap = '20px';

  root.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
      <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#7ea393;">
        Monthly Executed Tasks
        <input id="tasks-in" type="number" min="1000" step="1000" value="250000" style="background:#18241f; border:1px solid #22382e; color:#ecfdf5; padding:8px 10px; border-radius:6px; outline:none; font-family:monospace;" />
      </label>
      <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#7ea393;">
        Cloud Cost Per 1k Tasks ($)
        <input id="cost-in" type="number" min="0.05" step="0.05" value="0.85" style="background:#18241f; border:1px solid #22382e; color:#ecfdf5; padding:8px 10px; border-radius:6px; outline:none; font-family:monospace;" />
      </label>
      <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#7ea393;">
        Client Shard Offload Ratio: <span id="ratio-val" style="color:#10b981; font-weight:600;">85%</span>
        <input id="ratio-in" type="range" min="10" max="98" value="85" style="accent-color:#10b981; cursor:pointer; margin-top:6px;" />
      </label>
      <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; color:#7ea393;">
        Customer Pricing ($/mo/seat)
        <input id="price-in" type="number" min="5" step="1" value="29" style="background:#18241f; border:1px solid #22382e; color:#ecfdf5; padding:8px 10px; border-radius:6px; outline:none; font-family:monospace;" />
      </label>
    </div>

    <div style="background:#121a16; border:1px solid #22382e; border-radius:8px; padding:18px; display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:16px;">
      <div>
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:#7ea393;">Server Cost Before</div>
        <div id="out-old-cost" style="font-size:22px; font-weight:700; color:#ecfdf5; font-family:monospace;">$0</div>
      </div>
      <div>
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:#7ea393;">Server Cost With Sharding</div>
        <div id="out-new-cost" style="font-size:22px; font-weight:700; color:#10b981; font-family:monospace;">$0</div>
      </div>
      <div>
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:#7ea393;">Annual Cloud Savings</div>
        <div id="out-savings" style="font-size:22px; font-weight:700; color:#34d399; font-family:monospace;">$0</div>
      </div>
      <div>
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:#7ea393;">Gross Compute Margin</div>
        <div id="out-margin" style="font-size:22px; font-weight:700; color:#10b981; font-family:monospace;">0%</div>
      </div>
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between;">
      <button id="btn-export" style="background:#18241f; color:#ecfdf5; border:1px solid #22382e; padding:10px 16px; border-radius:6px; cursor:pointer; font-size:13px; font-weight:500; display:inline-flex; align-items:center; gap:8px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Download Sharding Model (JSON)
      </button>
      <a id="btn-stripe" href="#" target="_blank" rel="noopener" style="background:#10b981; color:#022c22; text-decoration:none; padding:10px 20px; border-radius:6px; font-size:13px; font-weight:700; display:inline-flex; align-items:center; gap:6px;">
        Unlock Full WASM Packager Template &rarr;
      </a>
    </div>
  `;

  container.appendChild(root);

  const tasksIn = root.querySelector('#tasks-in');
  const costIn = root.querySelector('#cost-in');
  const ratioIn = root.querySelector('#ratio-in');
  const ratioVal = root.querySelector('#ratio-val');
  const priceIn = root.querySelector('#price-in');
  const outOld = root.querySelector('#out-old-cost');
  const outNew = root.querySelector('#out-new-cost');
  const outSavings = root.querySelector('#out-savings');
  const outMargin = root.querySelector('#out-margin');
  const btnExport = root.querySelector('#btn-export');
  const btnStripe = root.querySelector('#btn-stripe');

  const checkoutUrl = monetization && monetization.proProduct && monetization.proProduct.checkoutUrl;
  if (checkoutUrl) {
    btnStripe.href = checkoutUrl;
  } else {
    btnStripe.style.opacity = '0.9';
    btnStripe.textContent = 'Upgrade to Production Runtime Suite';
  }

  let calculated = {};

  function recalc() {
    const tasks = Math.max(0, parseFloat(tasksIn.value) || 0);
    const costPer1k = Math.max(0, parseFloat(costIn.value) || 0);
    const ratio = parseInt(ratioIn.value, 10) / 100;
    const price = Math.max(1, parseFloat(priceIn.value) || 1);

    ratioVal.textContent = Math.round(ratio * 100) + '%';

    const oldMonthlyCost = (tasks / 1000) * costPer1k;
    const newMonthlyCost = oldMonthlyCost * (1 - ratio);
    const annualSavings = (oldMonthlyCost - newMonthlyCost) * 12;
    
    // Approximation: Assumes ~150 tasks per monthly subscriber
    const estimatedUsers = Math.max(1, Math.round(tasks / 150));
    const monthlyRevenue = estimatedUsers * price;
    const grossMargin = monthlyRevenue > 0 ? ((monthlyRevenue - newMonthlyCost) / monthlyRevenue) * 100 : 0;

    outOld.textContent = '$' + oldMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 0 });
    outNew.textContent = '$' + newMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 0 });
    outSavings.textContent = '$' + annualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 });
    outMargin.textContent = Math.min(99.8, Math.max(0, grossMargin)).toFixed(1) + '%';

    calculated = {
      date: '2026-12-18',
      tasksPerMonth: tasks,
      cloudCostPer1k: costPer1k,
      clientShardRatio: ratio,
      monthlyCostBefore: oldMonthlyCost,
      monthlyCostAfter: newMonthlyCost,
      annualNetSavings: annualSavings,
      estimatedMonthlyGrossMargin: grossMargin.toFixed(1) + '%'
    };
  }

  [tasksIn, costIn, ratioIn, priceIn].forEach(input => {
    input.addEventListener('input', recalc);
  });

  btnExport.addEventListener('click', function() {
    const blob = new Blob([JSON.stringify(calculated, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sharding-yield-model.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  recalc();
};
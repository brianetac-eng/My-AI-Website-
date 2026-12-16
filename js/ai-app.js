window.mountAIApp = function(container, monetization) {
  container.innerHTML = '';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '16px';
  container.style.color = '#f1f5f9';
  container.style.fontFamily = 'system-ui, sans-serif';

  const root = document.createElement('div');
  root.style.background = '#121824';
  root.style.border = '1px solid #243247';
  root.style.borderRadius = '10px';
  root.style.padding = '20px';
  container.appendChild(root);

  root.innerHTML = `
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
      <div>
        <label style="font-size:12px; color:#8295ab; display:block; margin-bottom:4px;">Monthly Executions</label>
        <input id="f_runs" type="number" value="250000" step="10000" style="width:100%; box-sizing:border-box; background:#1a2436; border:1px solid #243247; color:#f1f5f9; padding:8px 10px; border-radius:6px; font-size:14px;">
      </div>
      <div>
        <label style="font-size:12px; color:#8295ab; display:block; margin-bottom:4px;">Tokens per Call (Prefix)</label>
        <input id="f_tokens" type="number" value="16000" step="1000" style="width:100%; box-sizing:border-box; background:#1a2436; border:1px solid #243247; color:#f1f5f9; padding:8px 10px; border-radius:6px; font-size:14px;">
      </div>
      <div>
        <label style="font-size:12px; color:#8295ab; display:block; margin-bottom:4px;">Cache Hit Ratio (%)</label>
        <input id="f_ratio" type="number" value="82" min="0" max="100" style="width:100%; box-sizing:border-box; background:#1a2436; border:1px solid #243247; color:#f1f5f9; padding:8px 10px; border-radius:6px; font-size:14px;">
      </div>
      <div>
        <label style="font-size:12px; color:#8295ab; display:block; margin-bottom:4px;">Customer Price / Run ($)</label>
        <input id="f_price" type="number" value="0.015" step="0.001" style="width:100%; box-sizing:border-box; background:#1a2436; border:1px solid #243247; color:#f1f5f9; padding:8px 10px; border-radius:6px; font-size:14px;">
      </div>
    </div>
    <div style="background:#090d14; border:1px solid #243247; border-radius:8px; padding:16px; display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:12px; margin-bottom:20px;">
      <div>
        <div style="font-size:11px; color:#8295ab;">Effective Cost / Run</div>
        <div id="res_unit" style="font-size:18px; font-weight:700; color:#f1f5f9; margin-top:2px;">$0.0000</div>
      </div>
      <div>
        <div style="font-size:11px; color:#8295ab;">Monthly Revenue</div>
        <div id="res_rev" style="font-size:18px; font-weight:700; color:#f59e0b; margin-top:2px;">$0.00</div>
      </div>
      <div>
        <div style="font-size:11px; color:#8295ab;">Inference Cost</div>
        <div id="res_cost" style="font-size:18px; font-weight:700; color:#8295ab; margin-top:2px;">$0.00</div>
      </div>
      <div>
        <div style="font-size:11px; color:#8295ab;">Net Gross Margin</div>
        <div id="res_margin" style="font-size:18px; font-weight:700; color:#10b981; margin-top:2px;">0%</div>
      </div>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:10px;">
      <button id="btn_dl" style="flex:1; min-width:140px; background:#1a2436; border:1px solid #243247; color:#f1f5f9; padding:10px 14px; border-radius:6px; font-size:13px; font-weight:600; cursor:pointer;">Export Model (.JSON)</button>
      <button id="btn_pro" style="flex:2; min-width:200px; background:#f59e0b; border:none; color:#090d14; padding:10px 16px; border-radius:6px; font-size:13px; font-weight:700; cursor:pointer;">Access Micro-Agent Prompt Boilerplates →</button>
    </div>
  `;

  function calculate() {
    const runs = parseFloat(root.querySelector('#f_runs').value) || 0;
    const tokens = parseFloat(root.querySelector('#f_tokens').value) || 0;
    const hitRatio = (parseFloat(root.querySelector('#f_ratio').value) || 0) / 100;
    const price = parseFloat(root.querySelector('#f_price').value) || 0;

    const fullCostPerM = 1.75;
    const cachedCostPerM = 0.22;
    const blendedCostPerToken = ((hitRatio * cachedCostPerM) + ((1 - hitRatio) * fullCostPerM)) / 1000000;
    const costPerRun = tokens * blendedCostPerToken;
    const monthlyCost = runs * costPerRun;
    const monthlyRev = runs * price;
    const grossProfit = monthlyRev - monthlyCost;
    const marginPct = monthlyRev > 0 ? ((grossProfit / monthlyRev) * 100).toFixed(1) : '0';

    root.querySelector('#res_unit').textContent = '$' + costPerRun.toFixed(5);
    root.querySelector('#res_rev').textContent = '$' + monthlyRev.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    root.querySelector('#res_cost').textContent = '$' + monthlyCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    root.querySelector('#res_margin').textContent = marginPct + '% ($' + Math.round(grossProfit).toLocaleString() + ')';
  }

  ['f_runs', 'f_tokens', 'f_ratio', 'f_price'].forEach(id => {
    root.querySelector('#' + id).addEventListener('input', calculate);
  });
  calculate();

  root.querySelector('#btn_dl').addEventListener('click', () => {
    const state = {
      monthlyRuns: root.querySelector('#f_runs').value,
      prefixTokens: root.querySelector('#f_tokens').value,
      cacheHitRatioPct: root.querySelector('#f_ratio').value,
      pricePerRunUSD: root.querySelector('#f_price').value,
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cache-margin-projection.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  root.querySelector('#btn_pro').addEventListener('click', () => {
    const checkoutUrl = monetization && monetization.proProduct && monetization.proProduct.checkoutUrl;
    if (checkoutUrl) {
      window.open(checkoutUrl, '_blank');
    } else {
      alert('Pro Agent Architecture Kit will open in checkout when configured.');
    }
  });
};
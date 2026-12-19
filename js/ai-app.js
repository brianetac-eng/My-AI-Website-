window.mountAIApp = function(container, monetization) {
  container.innerHTML = `
    <div style="font-family: inherit; color: #eaf2f8; display: flex; flex-direction: column; gap: 14px;">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <label style="font-size: 11px; text-transform: uppercase; color: #829ab1; letter-spacing: 0.05em;">
          Monthly Active Runs
          <input id="runsInput" type="number" value="25000" step="2500" style="width: 100%; margin-top: 5px; padding: 8px; background: #172331; border: 1px solid #243647; color: #eaf2f8; border-radius: 6px; box-sizing: border-box; outline: none;" />
        </label>
        <label style="font-size: 11px; text-transform: uppercase; color: #829ab1; letter-spacing: 0.05em;">
          API Token Cost / 1k Runs ($)
          <input id="costInput" type="number" value="1.80" step="0.1" style="width: 100%; margin-top: 5px; padding: 8px; background: #172331; border: 1px solid #243647; color: #eaf2f8; border-radius: 6px; box-sizing: border-box; outline: none;" />
        </label>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <label style="font-size: 11px; text-transform: uppercase; color: #829ab1; letter-spacing: 0.05em;">
          Client Migration Ratio (%)
          <input id="ratioInput" type="number" value="85" min="0" max="100" style="width: 100%; margin-top: 5px; padding: 8px; background: #172331; border: 1px solid #243647; color: #eaf2f8; border-radius: 6px; box-sizing: border-box; outline: none;" />
        </label>
        <label style="font-size: 11px; text-transform: uppercase; color: #829ab1; letter-spacing: 0.05em;">
          Lifetime App Price ($)
          <input id="priceInput" type="number" value="49" step="5" style="width: 100%; margin-top: 5px; padding: 8px; background: #172331; border: 1px solid #243647; color: #eaf2f8; border-radius: 6px; box-sizing: border-box; outline: none;" />
        </label>
      </div>
      <div id="calcResults" style="background: #111822; border: 1px solid #243647; border-radius: 8px; padding: 14px; margin-top: 4px;"></div>
      <div style="display: flex; gap: 10px; margin-top: 4px;">
        <button id="dlReportBtn" style="flex: 1; padding: 10px 14px; background: #172331; border: 1px solid #243647; color: #eaf2f8; border-radius: 6px; font-weight: 600; cursor: pointer; transition: background 0.2s;">Export JSON Audit</button>
        <button id="proBtn" style="flex: 1; padding: 10px 14px; background: #00ff9d; border: none; color: #042314; border-radius: 6px; font-weight: 700; cursor: pointer;">Unlock Edge Toolkit</button>
      </div>
    </div>
  `;

  const runsEl = container.querySelector('#runsInput');
  const costEl = container.querySelector('#costInput');
  const ratioEl = container.querySelector('#ratioInput');
  const priceEl = container.querySelector('#priceInput');
  const resEl = container.querySelector('#calcResults');
  const dlBtn = container.querySelector('#dlReportBtn');
  const proBtn = container.querySelector('#proBtn');

  function recalc() {
    const runs = Math.max(0, parseFloat(runsEl.value) || 0);
    const costPer1k = Math.max(0, parseFloat(costEl.value) || 0);
    const ratio = Math.min(100, Math.max(0, parseFloat(ratioEl.value) || 0)) / 100;
    const monthlyServerCost = (runs / 1000) * costPer1k;
    const savedMonthly = monthlyServerCost * ratio;
    const annualSavings = savedMonthly * 12;
    const postMigrationMargin = (1 - ((monthlyServerCost - savedMonthly) / (monthlyServerCost || 1))) * 100;

    resEl.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #243647; padding-bottom: 8px; margin-bottom: 8px;">
        <span style="font-size: 12px; color: #829ab1;">Annual Cloud Compute Saved</span>
        <strong style="color: #00ff9d; font-size: 18px;">$${annualSavings.toLocaleString('en-US', {maximumFractionDigits: 0})}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 13px; color: #829ab1; padding: 3px 0;">
        <span>Legacy Server Burn / Mo:</span>
        <span style="color: #eaf2f8;">$${monthlyServerCost.toFixed(2)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 13px; color: #829ab1; padding: 3px 0;">
        <span>Edge Effective Gross Margin:</span>
        <span style="color: #00ff9d; font-weight: 600;">${postMigrationMargin.toFixed(1)}%</span>
      </div>
    `;
  }

  runsEl.addEventListener('input', recalc);
  costEl.addEventListener('input', recalc);
  ratioEl.addEventListener('input', recalc);
  priceEl.addEventListener('input', recalc);
  recalc();

  dlBtn.addEventListener('click', () => {
    const payload = {
      date: '2026-12-19',
      monthlyRuns: runsEl.value,
      apiCostPer1k: costEl.value,
      migrationRatio: ratioEl.value,
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'edge-migration-projection.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  proBtn.addEventListener('click', () => {
    const checkoutUrl = monetization && monetization.proProduct && monetization.proProduct.checkoutUrl;
    if (checkoutUrl) {
      window.open(checkoutUrl, '_blank');
    } else {
      alert('Edge WebGPU Starter Kit ($49) available soon. Instant OPFS license generator included.');
    }
  });
};
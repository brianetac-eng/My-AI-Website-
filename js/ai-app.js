window.mountAIApp = function(container, monetization) {
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;font-family:system-ui,-apple-system,sans-serif;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));gap:14px;">
        <div style="background:var(--surfaceAlt);padding:14px;border-radius:var(--radiusPx);border:1px solid var(--border);">
          <label style="display:block;font-size:11px;font-weight:700;color:var(--textMuted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Monthly Requests</label>
          <input id="calc-req" type="number" value="250000" step="10000" style="width:100%;padding:8px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:15px;font-weight:600;box-sizing:border-box;">
        </div>
        <div style="background:var(--surfaceAlt);padding:14px;border-radius:var(--radiusPx);border:1px solid var(--border);">
          <label style="display:block;font-size:11px;font-weight:700;color:var(--textMuted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Compute Time / Run (ms)</label>
          <input id="calc-ms" type="number" value="25" step="5" style="width:100%;padding:8px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:15px;font-weight:600;box-sizing:border-box;">
        </div>
        <div style="background:var(--surfaceAlt);padding:14px;border-radius:var(--radiusPx);border:1px solid var(--border);">
          <label style="display:block;font-size:11px;font-weight:700;color:var(--textMuted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Edge Cost / 1M Runs ($)</label>
          <input id="calc-cost" type="number" value="0.35" step="0.05" style="width:100%;padding:8px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:15px;font-weight:600;box-sizing:border-box;">
        </div>
        <div style="background:var(--surfaceAlt);padding:14px;border-radius:var(--radiusPx);border:1px solid var(--border);">
          <label style="display:block;font-size:11px;font-weight:700;color:var(--textMuted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Pack Markup Multiple</label>
          <input id="calc-markup" type="number" value="12" step="1" min="2" style="width:100%;padding:8px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:15px;font-weight:600;box-sizing:border-box;">
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:12px;background:var(--surfaceAlt);padding:18px;border-radius:var(--radiusPx);border:1px solid var(--border);">
        <div>
          <div style="font-size:11px;color:var(--textMuted);text-transform:uppercase;font-weight:700;">Infra COGS</div>
          <div id="res-cogs" style="font-size:22px;font-weight:800;color:var(--text);margin-top:4px;">$0.00</div>
          <div id="res-unit-cost" style="font-size:11px;color:var(--textMuted);margin-top:2px;">$0.000000 / unit</div>
        </div>
        <div>
          <div style="font-size:11px;color:var(--textMuted);text-transform:uppercase;font-weight:700;">Gross Revenue</div>
          <div id="res-rev" style="font-size:22px;font-weight:800;color:var(--accent);margin-top:4px;">$0.00</div>
          <div id="res-margin" style="font-size:11px;color:var(--textMuted);margin-top:2px;">0% Net Margin</div>
        </div>
        <div>
          <div style="font-size:11px;color:var(--textMuted);text-transform:uppercase;font-weight:700;">Starter Pack (50k)</div>
          <div id="res-starter" style="font-size:22px;font-weight:800;color:var(--text);margin-top:4px;">$0.00</div>
          <div style="font-size:11px;color:var(--textMuted);margin-top:2px;">Suggested retail</div>
        </div>
        <div>
          <div style="font-size:11px;color:var(--textMuted);text-transform:uppercase;font-weight:700;">Scale Pack (250k)</div>
          <div id="res-scale" style="font-size:22px;font-weight:800;color:var(--text);margin-top:4px;">$0.00</div>
          <div style="font-size:11px;color:var(--textMuted);margin-top:2px;">20% volume discount</div>
        </div>
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
        <button id="btn-download-config" style="background:transparent;color:var(--text);border:1px solid var(--border);padding:10px 18px;border-radius:6px;font-weight:600;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
          <span>↓</span> Download Spec (.JSON)
        </button>
        <a id="btn-pro-stripe" href="#" target="_blank" style="background:var(--accent);color:var(--accentText);text-decoration:none;padding:10px 20px;border-radius:6px;font-weight:700;font-size:13px;display:inline-flex;align-items:center;gap:6px;">
          ⚡ Unlock Automated Billing Webhooks
        </a>
      </div>
    </div>
  `;

  const reqIn = container.querySelector('#calc-req');
  const msIn = container.querySelector('#calc-ms');
  const costIn = container.querySelector('#calc-cost');
  const markupIn = container.querySelector('#calc-markup');

  const cogsOut = container.querySelector('#res-cogs');
  const unitCostOut = container.querySelector('#res-unit-cost');
  const revOut = container.querySelector('#res-rev');
  const marginOut = container.querySelector('#res-margin');
  const starterOut = container.querySelector('#res-starter');
  const scaleOut = container.querySelector('#res-scale');
  const stripeBtn = container.querySelector('#btn-pro-stripe');
  const dlBtn = container.querySelector('#btn-download-config');

  if (monetization && monetization.proProduct && monetization.proProduct.checkoutUrl) {
    stripeBtn.href = monetization.proProduct.checkoutUrl;
  } else {
    stripeBtn.addEventListener('click', (e) => {
      if (stripeBtn.getAttribute('href') === '#') {
        e.preventDefault();
        alert('Pro automation suite checkout is preparing deployment.');
      }
    });
  }

  function recalculate() {
    const req = Math.max(1000, parseFloat(reqIn.value) || 0);
    const ms = Math.max(1, parseFloat(msIn.value) || 1);
    const costPerM = Math.max(0.01, parseFloat(costIn.value) || 0.01);
    const markup = Math.max(1.5, parseFloat(markupIn.value) || 2);

    const durationFactor = ms / 50;
    const unitCost = (costPerM / 1000000) * durationFactor;
    const monthlyCogs = unitCost * req;
    const unitRetail = unitCost * markup;
    const grossRevenue = unitRetail * req;
    const netProfit = grossRevenue - monthlyCogs;
    const marginPercent = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

    const starterPrice = Math.max(4, Math.round(50000 * unitRetail));
    const scalePrice = Math.max(12, Math.round(250000 * unitRetail * 0.8));

    cogsOut.textContent = '$' + monthlyCogs.toFixed(2);
    unitCostOut.textContent = '$' + unitCost.toFixed(7) + ' / call';
    revOut.textContent = '$' + Math.round(grossRevenue).toLocaleString();
    marginOut.textContent = marginPercent.toFixed(1) + '% Net Margin';
    starterOut.textContent = '$' + starterPrice + '/mo';
    scaleOut.textContent = '$' + scalePrice + '/mo';
  }

  dlBtn.addEventListener('click', () => {
    const payload = {
      date: '2026-12-16',
      engine: 'atomic-edge-pricing-spec',
      inputs: {
        monthlyRequests: Number(reqIn.value),
        latencyMs: Number(msIn.value),
        edgeCostPerMillion: Number(costIn.value),
        markupMultiple: Number(markupIn.value)
      },
      results: {
        cogs: cogsOut.textContent,
        unitCost: unitCostOut.textContent,
        grossMonthlyRevenue: revOut.textContent,
        netMargin: marginOut.textContent,
        pricingTiers: {
          starter50k: starterOut.textContent,
          scale250k: scaleOut.textContent
        }
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'micro-saas-pricing-manifest.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  [reqIn, msIn, costIn, markupIn].forEach(input => input.addEventListener('input', recalculate));
  recalculate();
};
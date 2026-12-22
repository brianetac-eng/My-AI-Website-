window.mountAIApp = function(container, monetization) {
  container.innerHTML = '';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '14px';
  container.style.fontFamily = 'inherit';

  const root = document.createElement('div');
  root.style.background = '#111723';
  root.style.border = '1px solid #212f46';
  root.style.borderRadius = '10px';
  root.style.padding = '18px';
  root.style.display = 'grid';
  root.style.gridTemplateColumns = 'repeat(auto-fit, minmax(260px, 1fr))';
  root.style.gap = '16px';

  const inputCol = document.createElement('div');
  inputCol.style.display = 'flex';
  inputCol.style.flexDirection = 'column';
  inputCol.style.gap = '12px';

  inputCol.innerHTML = `
    <div>
      <label style="display:block; font-size:12px; color:#8597af; margin-bottom:4px;">TARGET SECTOR</label>
      <select id="egress-sector" style="width:100%; padding:8px 10px; background:#192233; color:#f3f6fa; border:1px solid #212f46; border-radius:6px; font-size:13px;">
        <option value="legal" selected>Legal Discovery & Lit Support (High Risk)</option>
        <option value="health">Healthcare / HIPAA Clinical Trials (Strict)</option>
        <option value="fin">FinTech M&A Deal Data Rooms (Critical)</option>
      </select>
    </div>
    <div>
      <label style="display:block; font-size:12px; color:#8597af; margin-bottom:4px;">TARGET SEATS / LICENSES (YEAR 1)</label>
      <input id="egress-seats" type="range" min="5" max="250" value="45" style="width:100%; accent-color:#00e5bc;">
      <div style="display:flex; justify-content:space-between; font-size:12px; color:#8597af;"><span>5</span><span id="seats-val" style="color:#00e5bc; font-weight:bold;">45 seats</span><span>250</span></div>
    </div>
    <div>
      <label style="display:block; font-size:12px; color:#8597af; margin-bottom:4px;">EST. CLOUD COMPUTE SAVED ($ / DOC)</label>
      <input id="egress-cloud-cost" type="number" step="0.01" value="0.04" style="width:100%; padding:8px 10px; background:#192233; color:#f3f6fa; border:1px solid #212f46; border-radius:6px; font-size:13px;">
    </div>
  `;

  const metricsCol = document.createElement('div');
  metricsCol.style.display = 'flex';
  metricsCol.style.flexDirection = 'column';
  metricsCol.style.justifyContent = 'space-between';
  metricsCol.style.background = '#192233';
  metricsCol.style.padding = '14px';
  metricsCol.style.borderRadius = '8px';
  metricsCol.style.border = '1px solid #212f46';

  const statsArea = document.createElement('div');
  metricsCol.appendChild(statsArea);

  const actionRow = document.createElement('div');
  actionRow.style.display = 'flex';
  actionRow.style.gap = '8px';
  actionRow.style.marginTop = '14px';

  const exportBtn = document.createElement('button');
  exportBtn.textContent = 'Download Air-Gap Spec (.json)';
  exportBtn.style.flex = '1';
  exportBtn.style.padding = '8px 12px';
  exportBtn.style.background = 'transparent';
  exportBtn.style.color = '#f3f6fa';
  exportBtn.style.border = '1px solid #212f46';
  exportBtn.style.borderRadius = '6px';
  exportBtn.style.cursor = 'pointer';
  exportBtn.style.fontSize = '12px';

  const upgradeBtn = document.createElement('button');
  upgradeBtn.textContent = 'Get WASM Commercial Boilerplate';
  upgradeBtn.style.flex = '1';
  upgradeBtn.style.padding = '8px 12px';
  upgradeBtn.style.background = '#00e5bc';
  upgradeBtn.style.color = '#090d14';
  upgradeBtn.style.border = 'none';
  upgradeBtn.style.borderRadius = '6px';
  upgradeBtn.style.fontWeight = 'bold';
  upgradeBtn.style.cursor = 'pointer';
  upgradeBtn.style.fontSize = '12px';

  actionRow.appendChild(exportBtn);
  actionRow.appendChild(upgradeBtn);
  metricsCol.appendChild(actionRow);

  root.appendChild(inputCol);
  root.appendChild(metricsCol);
  container.appendChild(root);

  function recalculate() {
    const sector = root.querySelector('#egress-sector').value;
    const seats = parseInt(root.querySelector('#egress-seats').value, 10);
    const docCost = parseFloat(root.querySelector('#egress-cloud-cost').value) || 0.04;
    root.querySelector('#seats-val').textContent = seats + ' seats';

    const sectorMultipliers = { legal: { price: 249, docs: 1800 }, health: { price: 349, docs: 3200 }, fin: { price: 499, docs: 4500 } };
    const config = sectorMultipliers[sector] || sectorMultipliers.legal;

    const annualRev = seats * config.price;
    const totalDocs = seats * config.docs;
    const hostingCostZero = 0;
    const competitorHostingBurn = Math.round(totalDocs * docCost);
    const margin = 99.4;

    statsArea.innerHTML = `
      <div style="font-size:11px; text-transform:uppercase; color:#8597af; letter-spacing:0.5px;">Recommended Price / Seat</div>
      <div style="font-size:24px; font-weight:800; color:#00e5bc; margin-bottom:8px;">$${config.price} <span style="font-size:12px; font-weight:normal; color:#8597af;">/ year</span></div>
      <div style="font-size:12px; color:#f3f6fa; line-height:1.6;">
        • Projected ARR: <strong>$${annualRev.toLocaleString()}</strong><br/>
        • Annual Server Compute Cost: <strong style="color:#00e5bc;">$${hostingCostZero}</strong> (vs $${competitorHostingBurn.toLocaleString()} cloud)<br/>
        • Gross Margin: <strong style="color:#00e5bc;">${margin}%</strong><br/>
        • Air-Gap Liability Shield: <strong>100% Zero-Egress</strong>
      </div>
    `;

    exportBtn.onclick = () => {
      const blob = new Blob([JSON.stringify({
        date: '2026-12-22',
        architecture: 'Client-Side WASM Zero-Egress',
        sector: sector,
        seats: seats,
        recommendedSeatPriceUSD: config.price,
        projectedARR: annualRev,
        cloudComputeSavedUSD: competitorHostingBurn,
        cspDirective: "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'none'; object-src 'none';"
      }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zero-egress-pricing-${sector}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };
  }

  upgradeBtn.onclick = () => {
    if (monetization && monetization.proProduct && monetization.proProduct.checkoutUrl) {
      window.location.href = monetization.proProduct.checkoutUrl;
    } else {
      alert('Air-gap WASM Production Boilerplate checkout link initialized.');
    }
  };

  root.querySelector('#egress-sector').addEventListener('change', recalculate);
  root.querySelector('#egress-seats').addEventListener('input', recalculate);
  root.querySelector('#egress-cloud-cost').addEventListener('input', recalculate);

  recalculate();
};
async function initSite() {
  try {
    const cacheBust = "?t=" + Date.now();
    const res = await fetch("data/site-state.json" + cacheBust);
    if (!res.ok) throw new Error("Failed to load site-state.json");
    const state = await res.json();
    if (!state || typeof state !== "object") throw new Error("Invalid site-state.json");
    let monetization = {};
    try {
      const mRes = await fetch("data/monetization.json" + cacheBust);
      if (mRes.ok) {
        const parsed = await mRes.json();
        if (parsed && typeof parsed === "object") monetization = parsed;
      }
    } catch (_) {}
    document.getElementById("site-title").textContent = state.siteTitle || "SYNAPSE";
    document.getElementById("site-tagline").textContent = state.tagline || "";
    const updated = new Date(state.lastUpdated);
    document.getElementById("last-updated").textContent = Number.isNaN(updated.getTime())
      ? "Updated: just now"
      : "Updated: " + updated.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    if (state.themeMeta) document.getElementById("theme-badge").textContent = "AI Theme: " + state.themeMeta.moodName + " — " + state.themeMeta.rationale;
    if (monetization.proProduct) {
      document.getElementById("pro-title").textContent = monetization.proProduct.name;
      document.getElementById("pro-price").textContent = monetization.proProduct.priceLabel;
      document.getElementById("pro-desc").textContent = monetization.proProduct.description;
      document.getElementById("pro-cta").href = monetization.proProduct.checkoutUrl;
    }
    const affEl = document.getElementById("affiliate-list");
    if (affEl && Array.isArray(monetization.affiliates)) {
      affEl.innerHTML = "";
      monetization.affiliates.forEach((aff) => {
        const link = document.createElement("a"); link.href = aff.url; link.target = "_blank"; link.rel = "noopener noreferrer sponsored"; link.className = "affiliate-item";
        const title = document.createElement("strong"); title.textContent = aff.name + " (" + aff.tag + ")";
        const pitch = document.createElement("div"); pitch.className = "muted small"; pitch.textContent = aff.pitch;
        link.append(title, pitch); affEl.appendChild(link);
      });
    }
    const renderFeatured = (article) => {
      document.getElementById("featured-category").textContent = article.category;
      document.getElementById("featured-readtime").textContent = article.date + " • " + article.readTime;
      document.getElementById("featured-title").textContent = article.title;
      document.getElementById("featured-summary").textContent = article.summary;
      const bodyEl = document.getElementById("featured-body"); bodyEl.innerHTML = "";
      for (const paragraph of article.body) { const p = document.createElement("p"); p.textContent = paragraph; bodyEl.appendChild(p); }
    };
    if (state.articles && state.articles.length > 0) {
      renderFeatured(state.articles[0]);
      const archiveEl = document.getElementById("archive-list"); archiveEl.innerHTML = "";
      state.articles.slice(1).forEach((article) => {
        const item = document.createElement("div"); item.className = "archive-item";
        const meta = document.createElement("div"); meta.className = "muted small"; meta.textContent = article.date + " • " + article.category;
        const title = document.createElement("h4"); title.textContent = article.title;
        const sum = document.createElement("p"); sum.className = "muted small"; sum.textContent = article.summary;
        item.append(meta, title, sum);
        item.addEventListener("click", () => { renderFeatured(article); window.scrollTo({ top: 0, behavior: "smooth" }); });
        archiveEl.appendChild(item);
      });
    }
    if (state.appMeta) { document.getElementById("app-title").textContent = state.appMeta.title; document.getElementById("app-desc").textContent = state.appMeta.description; }
    const appContainer = document.getElementById("ai-app-container");
    if (appContainer && typeof window.mountAIApp === "function") { try { window.mountAIApp(appContainer, monetization); } catch (err) { appContainer.textContent = "Interactive app safely fell back."; } }
    if (state.widgetMeta) { document.getElementById("widget-title").textContent = state.widgetMeta.title; document.getElementById("widget-desc").textContent = state.widgetMeta.description; }
    const widgetContainer = document.getElementById("ai-widget-container");
    if (widgetContainer && typeof window.mountAIWidget === "function") { try { window.mountAIWidget(widgetContainer); } catch (err) { widgetContainer.textContent = "AI widget safely fell back."; } }
    const logEl = document.getElementById("changelog-list"); logEl.innerHTML = "";
    (state.changelog || []).forEach((entry) => {
      const li = document.createElement("li");
      const dateSpan = document.createElement("span"); dateSpan.className = "log-date"; dateSpan.textContent = entry.date;
      const textSpan = document.createElement("span"); textSpan.textContent = entry.summary;
      li.append(dateSpan, textSpan); logEl.appendChild(li);
    });
  } catch (err) { console.error("Initialization error:", err); }
}
initSite();

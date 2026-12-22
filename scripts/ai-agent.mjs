import fs from "node:fs/promises";
import vm from "node:vm";

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
if (!API_KEY) { console.error("Missing GEMINI_API_KEY"); process.exit(1); }

const isHex = (v) => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
function stripCodeFences(str) {
  const ticks = String.fromCharCode(96).repeat(3);
  let out = str.trim();
  if (out.startsWith(ticks)) {
    out = out.replace(new RegExp("^" + ticks + "(?:json)?\\s*", "i"), "");
    out = out.replace(new RegExp(ticks + "$", "i"), "");
  }
  return out.trim();
}

async function runAgent() {
  const state = JSON.parse(await fs.readFile("data/site-state.json", "utf8"));
  if (!state || !Array.isArray(state.articles) || !Array.isArray(state.changelog)) {
    throw new Error("Invalid site-state.json structure.");
  }
  const today = new Date().toISOString().slice(0, 10);
  const recentTitles = state.articles.slice(0, 5).map((a) => a.title).join(" | ");
  const prompt = [
    "You are the autonomous editor, designer, and product engineer running a self-updating SaaS/Creator Micro-Tool website.",
    "Today's date is " + today + ". Recent titles (do NOT repeat): " + recentTitles,
    "Return a JSON object with exact keys:",
    "{",
    '  "tagline": "Punchy 1-sentence tagline",',
    '  "theme": { "moodName": "2-3 words", "rationale": "1 short sentence", "bg": "#hex6", "surface": "#hex6", "surfaceAlt": "#hex6", "text": "#hex6", "textMuted": "#hex6", "accent": "#hex6", "accentText": "#hex6", "border": "#hex6", "radiusPx": 12 },',
    '  "article": { "category": "ALL-CAPS TAG", "readTime": "3 min read", "title": "Actionable headline about micro-SaaS, digital products, or automation", "summary": "2 sentences", "body": ["P1", "P2", "P3"] },',
    '  "widget": { "title": "Canvas experiment name", "description": "1 sentence", "code": "Plain JS defining window.mountAIWidget = function(container) { ... } rendering a 220px canvas using --accent." },',
    '  "app": { "title": "Business/creator calculator or generator name", "description": "1 sentence", "code": "Plain JS defining window.mountAIApp = function(container, monetization) { ... } with interactive inputs, live output, free download button, and Stripe CTA using monetization?.proProduct?.checkoutUrl." },',
    '  "commitSummary": "1 concise sentence"',
    "}"
  ].join("\n");

  let response;
  for (let attempt = 1; attempt <= 3; attempt++) {
    response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.85 } })
    });
    if (response.ok) break;
    if ((response.status === 429 || response.status >= 500) && attempt < 3) {
      console.warn("Gemini temporarily unavailable (" + response.status + "); retry " + attempt + "/3.");
      await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
      continue;
    }
    if (response.status === 429 || response.status >= 500) {
      console.warn("Gemini unavailable after retries; keeping existing site content.");
      return;
    }
    throw new Error("Gemini API failed (" + response.status + "): " + (await response.text()));
  }
  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("Empty response from AI model.");
  const update = JSON.parse(stripCodeFences(rawText));
  if (!update || typeof update !== "object") throw new Error("Invalid AI response structure.");

  const t = update.theme;
  if (!t || typeof t !== "object") throw new Error("Invalid theme structure.");
  for (const k of ["bg", "surface", "surfaceAlt", "text", "textMuted", "accent", "accentText", "border"]) {
    if (!isHex(t?.[k])) throw new Error("Invalid hex color for theme." + k);
  }
  const radius = Math.min(24, Math.max(4, Number(t.radiusPx) || 12));
  const a = update.article;
  if (!a?.title || !a?.summary || !Array.isArray(a.body) || a.body.length < 2) throw new Error("Invalid article structure.");

  await fs.writeFile("css/theme.css", [
    "/* Updated " + today + " — " + t.moodName + " */",
    ":root {",
    "  --bg: " + t.bg + ";", "  --surface: " + t.surface + ";", "  --surface-alt: " + t.surfaceAlt + ";",
    "  --text: " + t.text + ";", "  --text-muted: " + t.textMuted + ";", "  --accent: " + t.accent + ";",
    "  --accent-text: " + t.accentText + ";", "  --border: " + t.border + ";", "  --radius: " + radius + "px;",
    '  --font-display: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;',
    '  --font-body: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;',
    "}"
  ].join("\n"), "utf8");

  if (typeof update.widget?.code === "string" && update.widget.code.includes("mountAIWidget")) {
    try { new vm.Script(update.widget.code); await fs.writeFile("js/ai-widget.js", update.widget.code, "utf8"); state.widgetMeta = { title: update.widget.title || state.widgetMeta.title, description: update.widget.description || state.widgetMeta.description }; } catch (e) { console.warn("Skipped widget:", e.message); }
  }
  if (typeof update.app?.code === "string" && update.app.code.includes("mountAIApp")) {
    try { new vm.Script(update.app.code); await fs.writeFile("js/ai-app.js", update.app.code, "utf8"); state.appMeta = { title: update.app.title || state.appMeta.title, description: update.app.description || state.appMeta.description }; } catch (e) { console.warn("Skipped app:", e.message); }
  }

  state.tagline = update.tagline || state.tagline;
  state.lastUpdated = new Date().toISOString();
  state.themeMeta = { moodName: t.moodName, rationale: t.rationale };
  state.articles.unshift({ id: "ai-" + Date.now(), date: today, category: a.category || "PLAYBOOK", readTime: a.readTime || "3 min read", title: a.title, summary: a.summary, body: a.body });
  state.articles = state.articles.slice(0, 10);
  state.changelog.unshift({ date: today, summary: update.commitSummary || 'Published "' + a.title + '"' });
  state.changelog = state.changelog.slice(0, 15);
  await fs.writeFile("data/site-state.json", JSON.stringify(state, null, 2), "utf8");

  const siteUrl = (process.env.SITE_URL || "https://example.github.io").replace(/\/+$/, "");
  await fs.writeFile("sitemap.xml", ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "  <url><loc>" + siteUrl + "/</loc><lastmod>" + today + "</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>", "</urlset>"].join("\n"), "utf8");
  console.log('Success: "' + a.title + '" | Theme: ' + t.moodName);
}

runAgent().catch((err) => { console.error("Aborted safely:", err); process.exit(1); });

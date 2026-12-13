import { getJSON, el, isDark } from "./util.js";
import { timebar } from "./timebar.js";

const pages = {
  experiment: () => import("./pages/experiment.js"),
  catalogs: () => import("./pages/catalogs.js"),
  forecasts: () => import("./pages/forecasts.js"),
  results: () => import("./pages/results.js"),
};
const ctx = { manifest: null, page: null, params: {}, win: null, model: null };
let tb = null, keepScroll = false;
const root = document.getElementById("page");
const html = document.documentElement;

// theme: the page is drawn again in the new colours
const themeSeg = document.getElementById("theme-seg");
const pressed = () => {
  for (const b of themeSeg.children) b.setAttribute("aria-pressed", String((b.dataset.theme === "dark") === isDark()));
};
themeSeg.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  html.setAttribute("data-theme", b.dataset.theme);
  try { localStorage.setItem("fc-theme", b.dataset.theme); } catch (err) {}
  pressed();
  route();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (!html.getAttribute("data-theme")) { pressed(); route(); }
});
pressed();

// embed: the host page sizes its iframe from the posted height
const embedded = html.hasAttribute("data-embed") && window.parent !== window;
let height = 0;
function postHeight() {
  const h = Math.ceil(document.body.getBoundingClientRect().height);
  if (embedded && h !== height) window.parent.postMessage({ type: "csep-viewer-height", height: h }, "*");
  height = h;
}
if (embedded) new ResizeObserver(postHeight).observe(document.body);

async function route() {
  const [name, query] = (location.hash.replace(/^#\/?/, "") || "experiment").split("?");
  const page = pages[name] ? name : "experiment";
  for (const a of document.querySelectorAll("#nav a")) a.classList.toggle("active", a.dataset.page === page);
  if (ctx.page && ctx.page.destroy) ctx.page.destroy();
  root.replaceChildren(el("div", { class: "empty" }, "Loading…"));
  ctx.params = Object.fromEntries(new URLSearchParams(query || ""));
  if (ctx.params.win) ctx.win = ctx.params.win;
  if (ctx.params.model) ctx.model = ctx.params.model;
  if (tb) {
    if (!ctx.params.win && ctx.win) ctx.params.win = ctx.win;
    if (!ctx.params.model && ctx.model) ctx.params.model = ctx.model;
  }
  const y = keepScroll ? window.scrollY : 0;
  keepScroll = false;
  ctx.page = await pages[page]();
  root.replaceChildren();
  try {
    await ctx.page.render(root, ctx);
  } catch (err) {
    console.error(err);
    root.replaceChildren(el("div", { class: "empty" }, `This page could not be built: ${err.message}`));
  }
  if (tb) tb.sync();
  if (y) window.scrollTo(0, y);
  postHeight();
}

async function main() {
  try {
    ctx.manifest = await getJSON("manifest.json");
  } catch (err) {
    root.replaceChildren(el("div", { class: "empty" }, "No manifest.json. Run floatcsep export and serve the folder over HTTP."));
    return;
  }
  const m = ctx.manifest, e = m.experiment;
  document.title = `floatCSEP: ${e.name}`;
  document.getElementById("exp-name").textContent = e.name;
  document.getElementById("footer-version").textContent =
    `floatCSEP ${e.floatcsep_version || ""}`.trim() + (e.pycsep_version ? ` · pyCSEP ${e.pycsep_version}` : "");
  for (const l of (m.branding && m.branding.logos) || []) {
    const img = el("img", { src: l.src, alt: l.alt || "" });
    document.getElementById("footer-logos").append(l.url ? el("a", { href: l.url, target: "_blank", rel: "noopener" }, img) : img);
  }
  if (m.grid && m.grid.file) ctx.gridPromise = getJSON(m.grid.file);
  const td = m.experiment.exp_class === "Time-Dependent" && m.time_windows.length > 1;
  if (td) {
    const w = m.time_windows;
    ctx.win = ctx.win || w[w.length - 1].id;
    ctx.model = ctx.model || m.models[0].id;
    tb = await timebar(document.getElementById("timebar"), ctx, () => {
      const [name] = (location.hash.replace(/^#\/?/, "") || "experiment").split("?");
      if (ctx.page && ctx.page.pick) ctx.page.pick(ctx.win, ctx.model);
      const q = { ...Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || "")), win: ctx.win, model: ctx.model };
      if (ctx.page && ctx.page.pick) return history.replaceState(null, "", `#/${name}?${new URLSearchParams(q)}`);
      keepScroll = true;
      location.hash = `#/${name}?${new URLSearchParams(q)}`;
    }).catch((e) => { console.warn("timebar", e); return null; });
    if (tb) html.setAttribute("data-timebar", "");
  }
  window.addEventListener("fc-keep", (e) => {
    const d = e.detail || {};
    if (d.win) ctx.win = d.win;
    if (d.model) ctx.model = d.model;
    if (tb) tb.sync();
  });
  window.addEventListener("hashchange", route);
  route();
}

main();

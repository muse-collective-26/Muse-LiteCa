// [2026-12-17] Muse LiteCa - the LiteCa speed-up node in Muse Collective styling (Andy: "make ours look like Muse Collective styling").
// Look copied from Muse Save Video (Director 2.1 boxes, Standard grey). The ComfyUI widgets stay (the workflow saves them)
// but are hidden; the panel edits them. The last run's report arrives on "muse.liteca.report".
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const KEY = "MuseLiteCa";
const PKG = "Muse-LiteCa";
const P = "mlc";
const BG = "#12151c", AC = "#e0457b", AC2 = "#2dd4bf";
const ROW = 38;

const CSS = `
.mlc-root{--mlc-border:rgb(from ${BG} calc(r + 37) calc(g + 37) calc(b + 37));display:flex;flex-direction:column;gap:10px;padding:12px;box-sizing:border-box;width:100%;
  background:linear-gradient(180deg, ${BG} 0%, rgb(from ${BG} calc(r - 8) calc(g - 9) calc(b - 10)) 100%);
  border:1px solid rgb(from ${BG} calc(r + 41) calc(g + 41) calc(b + 41));border-radius:14px;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px;line-height:1.45;color:#e4e4ea;}
.mlc-root *{box-sizing:border-box;}
.mlc-app-header{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:42px;padding:2px 6px 8px;border-bottom:1px solid rgb(from ${BG} calc(r + 30) calc(g + 30) calc(b + 30));}
.mlc-brand{display:flex;align-items:center;gap:10px;min-width:0;}
.mlc-brand-mark{display:grid;place-items:center;width:40px;height:40px;flex:0 0 40px;border-radius:8px;overflow:hidden;box-shadow:0 0 20px rgba(45,15,90,.5);}
.mlc-brand-mark img{width:100%;height:100%;object-fit:cover;display:block;}
.mlc-brand-title{color:#f4f1fa;font-size:19px;font-weight:750;letter-spacing:-.01em;}
.mlc-brand-sub{color:#8994a8;font-size:11.5px;}
.mlc-state{color:#8994a8;font-size:12px;white-space:nowrap;}
.mlc-state.mlc-live{color:${AC2};}
.mlc-box{min-width:0;background:linear-gradient(145deg, rgb(from ${BG} calc(r + 11) calc(g + 11) calc(b + 11) / .98), rgb(from ${BG} calc(r + 1) calc(g + 1) calc(b + 1) / .98));border:1px solid var(--mlc-border);border-radius:10px;padding:10px 12px;}
.mlc-box-generation{--mlc-accent:#9b79ee;border-color:#64519a;}
.mlc-box-reference{--mlc-accent:hsl(from ${AC} calc(h - 6.8) calc(s + 6.6) calc(l + 10.4));border-color:hsl(from ${AC} calc(h - 13) calc(s - 40.4) calc(l - 18.2));}
.mlc-box-streaming{--mlc-accent:hsl(from ${AC2} calc(h + 0.8) calc(s + 3.6) calc(l + 9.6));border-color:hsl(from ${AC2} calc(h + 3.2) calc(s - 15.1) calc(l - 18.4));}
.mlc-box-title{min-height:24px;display:flex;align-items:center;gap:8px;color:var(--mlc-accent,#a9b4c8);font-size:13.5px;font-weight:700;letter-spacing:.055em;text-transform:uppercase;margin-bottom:4px;}
.mlc-box-title.mlc-click{cursor:pointer;user-select:none;}
.mlc-title-index{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:5px;color:#fff;background:var(--mlc-accent,#6d778a);font-size:11px;font-weight:800;letter-spacing:0;}
.mlc-caret{margin-left:auto;color:#8994a8;font-size:12px;}
.mlc-box-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:28px;padding:5px 0;border-top:1px solid rgba(255,255,255,.045);}
.mlc-box-title + .mlc-box-row,.mlc-rows > .mlc-box-row:first-child{border-top:none;}
.mlc-box-row > label{flex:0 0 130px;font-size:13.5px;color:#d8dce5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.mlc-field{flex:1;min-width:0;width:100%;background:rgb(from ${BG} calc(r - 8) calc(g - 8) calc(b - 8) / .55);border:1px solid rgb(from ${BG} calc(r + 36) calc(g + 36) calc(b + 36));border-radius:6px;color:#e4e4ea;font:inherit;font-size:13.5px;padding:4px 6px;min-height:28px;}
.mlc-field option{background:rgb(from ${BG} calc(r + 8) calc(g + 5) calc(b + 6));color:#e4e4ea;}
.mlc-field:focus{outline:none;border-color:#4F8EF7;}
.mlc-summary{color:#f4f1fa;font-weight:650;font-size:13.5px;}
.mlc-counts{display:flex;gap:22px;margin:6px 0 4px;}
.mlc-count b{display:block;font-size:20px;color:#f4f1fa;line-height:1.1;}
.mlc-count span{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#8994a8;}
.mlc-count.mlc-cached b{color:${AC2};}
.mlc-facts{display:grid;grid-template-columns:110px minmax(0,1fr);gap:3px 10px;font-size:12.5px;margin-top:6px;}
.mlc-facts dt{color:#8994a8;}
.mlc-facts dd{margin:0;color:#c6cddc;word-break:break-word;}
.mlc-steps{font-family:Consolas,"Cascadia Mono",monospace;font-size:12px;letter-spacing:.5px;word-break:break-all;}
.mlc-steps .f{color:${AC};font-weight:700;}
.mlc-steps .c{color:#5b6475;}
.mlc-hint{color:#8994a8;font-size:11.5px;line-height:1.45;}
`;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function stopKeys(input) {
  for (const ev of ["keydown", "keyup", "pointerdown", "wheel"]) input.addEventListener(ev, (e) => e.stopPropagation());
  return input;
}

function hideWidget(widget) {   // the Director 2.1 way (as Muse Save Video)
  if (!widget) return;
  widget.hidden = true;
  widget.options ??= {};
  widget.options.hidden = true;
  widget.computeSize = () => [0, -4];
  widget.draw = () => {};
  if (widget.element) widget.element.style.display = "none";
}

function box(kind, index, title) {
  const b = el("div", `${P}-box ${P}-box-${kind}`);
  const t = el("div", `${P}-box-title`);
  t.append(el("span", `${P}-title-index`, String(index)), el("span", null, title));
  b.append(t);
  return b;
}

const NAMES = { settings: "speed", turbo_lora: "turbo LoRA", switch_at: "switch at (steps)" };   // [2026-12-17]
function nice(name) {
  return NAMES[name] || name.replace(/_/g, " ");
}
// [2026-12-17] the Turbo switch first (its inputs are last in the node so saved workflows keep their values)
const FIRST = ["turbo_lora", "switch_at", "settings"];

// one Muse row per ComfyUI widget: combo -> select, number -> number box, text -> text box
function widgetRow(node, w, refresh) {
  const r = el("div", `${P}-box-row`);
  const label = el("label", null, nice(w.name));
  label.title = w.options?.tooltip || w.tooltip || "";
  let input;
  const set = (v) => { w.value = v; w.callback?.(v); node.setDirtyCanvas(true, true); refresh?.(); };
  if (w.type === "combo") {
    input = el("select", `${P}-field`);
    for (const v of (typeof w.options?.values === "function" ? w.options.values() : w.options?.values) || []) {
      const o = el("option", null, String(v)); o.value = v; input.append(o);
    }
    // [2026-12-17] a blank / unknown saved choice (new input on an old node) -> the first option (Auto for turbo LoRA)
    if (input.options.length && ![...input.options].some((o) => o.value === String(w.value))) w.value = input.options[0].value;
    input.value = w.value;
    input.addEventListener("change", () => set(input.value));
  } else if (w.type === "number" || typeof w.value === "number") {
    input = el("input", `${P}-field`); input.type = "number"; input.step = "any";
    if (w.options?.min != null) input.min = w.options.min;
    if (w.options?.max != null) input.max = w.options.max;
    input.value = w.value;
    const whole = Number.isInteger(w.value) && !(w.options?.round && w.options.round < 1) && (w.options?.precision ?? 0) === 0;
    input.addEventListener("change", () => { let v = Number(input.value); if (!Number.isFinite(v)) v = w.value; if (whole) v = Math.round(v); input.value = v; set(v); });
  } else {
    input = el("input", `${P}-field`); input.type = "text"; input.value = w.value ?? "";
    input.addEventListener("change", () => set(input.value));
  }
  stopKeys(input);
  r.append(label, input);
  return { row: r, load: () => { input.value = w.value ?? ""; } };
}

function buildPanel(node, advancedNames) {
  const root = el("div", `${P}-root`);
  const header = el("div", `${P}-app-header`);
  const brand = el("div", `${P}-brand`);
  const mark = el("div", `${P}-brand-mark`);
  const logo = el("img"); logo.src = new URL("muse_logo.jpg", import.meta.url).href; logo.alt = ""; mark.append(logo);
  const names = el("div");
  names.append(el("div", `${P}-brand-title`, "Muse LiteCa"), el("div", `${P}-brand-sub`, "More steps, less time · plug in on the model line"));
  brand.append(mark, names);
  const state = el("div", `${P}-state`, "Ready");
  header.append(brand, state);

  const widgets = (node.widgets || []).filter((w) => !String(w.type || "").startsWith("muse_liteca"));
  const main = widgets.filter((w) => !advancedNames.has(w.name))
    .sort((a, b) => (FIRST.includes(b.name) ? FIRST.length - FIRST.indexOf(b.name) : 0) - (FIRST.includes(a.name) ? FIRST.length - FIRST.indexOf(a.name) : 0));
  const adv = widgets.filter((w) => advancedNames.has(w.name));
  const loads = [];

  const speed = box("generation", 1, "Speed");
  const speedRows = el("div", `${P}-rows`);
  for (const w of main) { const x = widgetRow(node, w); loads.push(x.load); speedRows.append(x.row); }
  speed.append(speedRows,
    el("div", `${P}-hint`, "Plug in after every loader and LoRA (Turbo too), before the Director. Under 'switch at' steps: a normal Turbo run. At or above: the Turbo LoRA comes off for that run and the cache runs. Use euler / beta."));

  const more = box("reference", 2, `Advanced (${adv.length})`);
  const title = more.firstChild; title.classList.add(`${P}-click`);
  const caret = el("span", `${P}-caret`, "▸ show"); title.append(caret);
  const advRows = el("div", `${P}-rows`); advRows.style.display = "none";
  for (const w of adv) { const x = widgetRow(node, w); loads.push(x.load); advRows.append(x.row); }
  more.append(advRows);

  const report = box("streaming", 3, "Last run");
  const body = el("div");
  report.append(body);

  const showReport = (data, live) => {
    body.textContent = "";
    if (!data) { body.append(el("div", `${P}-hint`, "Render once to see which steps ran in full and which came from the cache.")); return; }
    body.append(el("div", `${P}-summary`, data.summary || ""));
    const counts = el("div", `${P}-counts`);
    const c = data.counts || {};
    const one = (n, label, cls) => { const d = el("div", `${P}-count ${cls || ""}`); d.append(el("b", null, String(n ?? "-")), el("span", null, label)); return d; };
    counts.append(one(c["full steps"], "Full steps"), one(c["cached steps"], "Cached steps", `${P}-cached`));
    body.append(counts);
    const dl = el("dl", `${P}-facts`);
    for (const [k, v] of Object.entries(data.facts || {})) {
      const dd = el("dd");
      if (k === "steps") {
        dd.className = `${P}-steps`;
        for (const ch of String(v)) dd.append(el("span", ch === "F" ? "f" : "c", ch));
      } else dd.textContent = String(v);
      dl.append(el("dt", null, k), dd);
    }
    body.append(dl);
    state.textContent = live ? "Sampling…" : "Done";
    state.classList.toggle(`${P}-live`, !!live);
  };
  showReport(null);

  root.append(header, speed, more, report);
  return {
    root, showReport, mainCount: main.length, advCount: adv.length,
    load: () => loads.forEach((f) => f()),
    hide: () => widgets.forEach(hideWidget),
    toggleAdv: (open) => { advRows.style.display = open ? "" : "none"; caret.textContent = open ? "▾ hide" : "▸ show"; },
    onTitle: (fn) => title.addEventListener("click", (e) => { e.stopPropagation(); fn(); }),
  };
}

app.registerExtension({
  name: "MuseCollective.LiteCa",
  init() {
    if (!document.getElementById("mlc-css")) {
      const style = el("style"); style.id = "mlc-css"; style.textContent = CSS; document.head.append(style);
    }
    api.addEventListener("muse.liteca.report", ({ detail }) => {
      const node = app.graph?.getNodeById?.(Number(detail?.node_id)) || app.graph?.getNodeById?.(detail?.node_id);
      if (!node?._museLiteCa || !detail.summary) return;
      const live = /^Sampling step/.test(detail.summary);
      node._museLiteCa.showReport(detail, live);
      node._museLiteCaFit?.(true);
    });
  },
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== KEY || !String(nodeData.python_module || "").includes(PKG)) return;
    const advancedNames = new Set();
    for (const group of [nodeData.input?.required, nodeData.input?.optional]) {
      for (const [name, spec] of Object.entries(group || {})) if (spec?.[1]?.advanced) advancedNames.add(name);
    }
    const created = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      const r = created?.apply(this, arguments);
      this.color = "#2a2350"; this.bgcolor = "#0e1324";
      const panel = buildPanel(this, advancedNames);
      panel.hide();
      const widget = this.addDOMWidget("muse_liteca_panel", "muse_liteca_panel", panel.root, { serialize: false, hideOnZoom: false });
      // fixed heights per state (no measuring - avoids the DOM-widget resize loop)
      let open = false, reported = false;
      const height = () => 70 + (46 + panel.mainCount * ROW + 44) + (48 + (open ? panel.advCount * ROW : 0)) + (reported ? 330 : 90) + 30;
      widget.computeSize = (width) => [width, height()];
      const fit = () => { this.setSize([Math.max(this.size[0], 460), this.computeSize()[1]]); this.setDirtyCanvas(true, true); };
      panel.onTitle(() => { open = !open; panel.toggleAdv(open); fit(); });
      this._museLiteCa = panel;
      this._museLiteCaFit = (rep) => { if (rep && !reported) { reported = true; fit(); } };
      requestAnimationFrame(fit);
      return r;
    };
    const configured = nodeType.prototype.onConfigure;
    nodeType.prototype.onConfigure = function () {
      const r = configured?.apply(this, arguments);
      this._museLiteCa?.load();
      return r;
    };
  },
});

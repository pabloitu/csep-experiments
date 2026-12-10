import { el, panel, seg, fmt, getJSON, css, seriesColor } from "../util.js";
import { makeChart, chartNode, chrome, axis } from "../charts.js";

const PARTS = [["", "Total"], ["_n", "Number"], ["_s", "Spatial"], ["_m", "Magnitude"]];

/** Summary block of a time-dependent experiment: cumulative log-likelihood and information gain over
 * all windows, drawn above the per-window results. Reads manifest.summary (summary.json). */
export async function summary(root, m, charts) {
  const sm = await getJSON(m.summary);
  const models = m.models.map((x) => x.name).filter((n) => sm.series.ll[n]);
  const t = sm.days.map((d) => Date.parse(d + "T00:00:00Z"));
  const st = { kind: "ig_ll", part: "" };

  const node = chartNode("tall");
  const kindSeg = seg([["ig_ll", `Information gain vs ${sm.ref}`], ["ll", "Log-likelihood"]], st.kind, (v) => { st.kind = v; draw(); });
  const partSeg = seg(PARTS, st.part, (v) => { st.part = v; draw(); });
  const tableWrap = el("div", { class: "table-scroll" });
  const nEv = Object.values(sm.events).reduce((a, b) => a + b, 0);
  const note = el("p", { class: "note", style: { margin: "8px 14px 12px" } },
    `${sm.days.length} days, ${nEv} target events on ${Object.keys(sm.events).length} days. ${sm.note}`);
  const head = el("div", { style: { display: "flex", gap: "12px", flexWrap: "wrap", padding: "10px 14px 0" } }, kindSeg, partSeg);
  const p = panel("Summary", el("div", {}, head, node, note), { class: "span-12", sub: `Cumulative over all windows · ${sm.rule}`, tight: true });
  root.append(p);
  const sp = panel("Summary table", tableWrap, { class: "span-12", flush: true, sub: `Totals at ${sm.days[sm.days.length - 1]} [nats]` });
  root.append(sp);
  const chart = makeChart(node);
  charts.push(chart);

  function draw() {
    const key = st.kind + st.part;
    const c = chrome();
    const series = models.map((n, i) => ({
      name: n, type: "line", showSymbol: false, sampling: "lttb", lineStyle: { width: n === sm.ref && st.kind === "ig_ll" ? 1 : 1.8 },
      color: seriesColor(m.models.findIndex((x) => x.name === n)),
      data: sm.series[key][n].map((v, j) => [t[j], v]),
    }));
    chart.setOption({
      ...c, legend: { ...c.legend },
      grid: { ...c.grid, left: 64, top: 36, bottom: 64 },
      tooltip: { ...c.tooltip, trigger: "axis", valueFormatter: (v) => fmt.num(v, 1) },
      xAxis: axis({ type: "time" }),
      yAxis: axis({ type: "value", scale: true, nameLocation: "middle", nameGap: 46, name: st.kind === "ll" ? "cumulative log-likelihood" : `cumulative IG vs ${sm.ref}` }),
      dataZoom: [{ type: "inside", xAxisIndex: 0 }, { type: "slider", xAxisIndex: 0, height: 18, bottom: 12, borderColor: css("--line"), textStyle: { color: css("--ink-2") } }],
      series,
    }, true);
    const cols = [["ll", "LL"], ["ig_ll", "IG"], ["ig_ll_n", "IG number"], ["ig_ll_s", "IG spatial"], ["ig_ll_m", "IG magnitude"]];
    const rows = models.slice().sort((a, b) => sm.final[b].ig_ll - sm.final[a].ig_ll);
    tableWrap.replaceChildren(el("table", { class: "data" },
      el("thead", {}, el("tr", {}, el("th", {}, "Model"), cols.map(([, h]) => el("th", { class: "num" }, h)))),
      el("tbody", {}, rows.map((n) => el("tr", {}, el("td", {}, n), cols.map(([k]) => el("td", { class: "num" }, fmt.num(sm.final[n][k], 1))))))));
  }
  draw();
  return draw;
}

// Chapter 4 · Waves (docs/SPEC.md, Chapter 4 and "Waves v2"): an 18-row ridgeline of the stories the world kept
// returning to (scroll steps light one group at a time; then hover, open, filter).
import * as d3 from "d3";
import { scrolly } from "../lib/scrolly.js";
import { createTooltip } from "../lib/tooltip.js";
import { showTheData } from "../lib/table.js";
import { keyNav, ms, reducedMotion, onEscape, liveRegion } from "../lib/a11y.js";
import { pubu, gnbu, neutral, hatchPattern } from "../lib/colors.js";

const fmtMonth = d3.utcFormat("%B %Y");
const shortMonth = d3.utcFormat("%b");

// ==================================================================== the ridgeline: 18 stories
export function mountRidge(root, data) {
  const G = gnbu();
  const N = neutral();
  const P = pubu();
  const GC = { crises: G.blue, stars: G.teal, tech: G.green };
  const ORDER = ["crises", "stars", "tech"];
  const stories = ORDER.flatMap((g) => data.stories.filter((s) => s.group === g).sort((a, b) => d3.max(b.countries_per_month) - d3.max(a.countries_per_month)));
  const months = data.months.map((m) => new Date(`${m}-01`));
  const cov = data.months.map((m) => data.coverage[m]);
  const partial = data.months.map((m, i) => cov[i][0] < cov[i][1]);
  const days = data.days.map((d) => new Date(d));
  const gapSet = new Set(data.gap_days);
  const scrollyEl = document.getElementById("waves-scrolly");
  const after = document.getElementById("waves-after");
  const announce = liveRegion(root);

  root.innerHTML = `
    <div class="controls rd-controls" role="group" aria-label="Show only">
      <span class="rd-show">Show only:</span>
      <button type="button" data-g="all" aria-pressed="true" disabled>All</button>
      ${ORDER.map((g) => `<button type="button" data-g="${g}" aria-pressed="false" disabled><i class="swatch" style="background:${GC[g]}"></i> ${data.groups[g]}</button>`).join("")}
    </div>
    <div class="rd-svg"></div>`;
  const wrap = root.querySelector(".rd-svg");
  const svg = d3.select(wrap).append("svg").attr("role", "img").attr("aria-roledescription", "ridgeline chart")
    .attr("aria-label", `${data.takeaway} 18 rows, one per story, countries per month from November 2024 to May 2026. Up and down arrows move between rows, left and right through months; Enter opens a row.`);
  const hatch = hatchPattern(svg);
  const gBand = svg.append("g"), gGap = svg.append("g"), gAxis = svg.append("g"), gRows = svg.append("g");
  const tip = createTooltip(root);
  const st = { step: 0, group: null, open: null, unlocked: false, focusRow: -1, focusMonth: -1 };
  let W, x, rowH, labelW, phone, yPos, H, openH = 170;

  const lit = (s) => (st.group ? s.group === st.group : st.step === 1 ? s.group === "crises" : st.step === 2 ? s.group === "stars" : st.step === 3 ? s.group === "tech" : false);

  function render() {
    W = wrap.clientWidth || 720;
    phone = W < 560;
    labelW = phone ? 0 : 150;
    rowH = phone ? 44 : 30;
    x = d3.scaleUtc([months[0], months[months.length - 1]], [labelW + 8, W - 54]);
    layoutRows(0);
  }
  // header: band labels ("awards season", y 11) over the coverage labels ("5/31", y 25), shaded from y 30; the
  // first row starts low enough that the tallest peak (1.8 rows) stays under both
  function rowTop(i) {
    let y = 58;
    for (let k = 0; k < i; k++) y += rowH + (phone ? 14 : 0) + (st.open === k ? openH : 0) + (k > 0 && stories[k].group !== stories[k - 1].group ? 10 : 0);
    if (i > 0 && stories[i].group !== stories[i - 1].group) y += 10;
    return y + (phone ? 14 : 0);
  }
  function layoutRows(dur) {
    const n = stories.length;
    H = rowTop(n - 1) + rowH + (st.open === n - 1 ? openH : 0) + 44;
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    const peakScale = d3.scaleLinear([0, 125], [0, rowH * 1.8]);
    // partial months, hatched, with their days
    const mw = x(months[1]) - x(months[0]);
    gGap.selectAll("g").data(data.months.map((m, i) => ({ m, i })).filter((d) => partial[d.i]), (d) => d.m).join((en) => {
      const g = en.append("g"); g.append("rect"); g.append("text"); return g;
    }).call((g) => {
      g.select("rect").attr("x", (d) => x(months[d.i]) - mw / 2).attr("width", mw).attr("y", 30).attr("height", H - 58).attr("fill", hatch).attr("opacity", 0.8);
      g.select("text").attr("x", (d) => x(months[d.i])).attr("y", 25).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", N.muted)
        .text((d) => `${cov[d.i][0]}/${cov[d.i][1]}`);
    });
    // month axis
    gAxis.selectAll("*").remove();
    data.months.forEach((m, i) => {
      if (phone ? i % 3 !== 1 : false) return;
      gAxis.append("text").attr("x", x(months[i])).attr("y", H - 24).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", N.muted)
        .text(shortMonth(months[i]));
      if (months[i].getUTCMonth() === 0) gAxis.append("text").attr("x", x(months[i])).attr("y", H - 11).attr("text-anchor", "middle")
        .attr("font-size", 10).attr("font-weight", 700).attr("fill", N.ink).text(months[i].getUTCFullYear());
    });
    // rows
    const area = (s) => d3.area().curve(d3.curveMonotoneX).x((v, i) => x(months[i])).y0(0).y1((v) => -peakScale(v))(s.countries_per_month);
    const rows = gRows.selectAll("g.row").data(stories, (s) => s.story).join((en) => {
      const g = en.append("g").attr("class", "row").attr("id", (s, i) => `rd-${i}`).style("cursor", "pointer");
      g.append("path").attr("class", "ar mark");
      g.append("line").attr("class", "base");
      g.append("text").attr("class", "name");
      g.append("text").attr("class", "peak halo");
      g.append("g").attr("class", "open");
      g.append("rect").attr("class", "hit").attr("fill", "transparent");
      return g;
    });
    rows.transition("layout").duration(dur).ease(d3.easeCubicInOut).attr("transform", (s, i) => `translate(0,${rowTop(i) + rowH})`);
    rows.select(".ar").attr("d", area);
    rows.select(".base").attr("x1", x(months[0])).attr("x2", x(months[months.length - 1])).attr("stroke", N.rule);
    rows.select(".name").attr("x", phone ? x(months[0]) : labelW).attr("y", phone ? -rowH - 2 : -4)
      .attr("text-anchor", phone ? "start" : "end").attr("font-size", 12).attr("fill", N.ink).text((s) => s.story.replace(" (Nicolás Maduro)", " (Maduro)"));
    rows.select(".hit").attr("x", phone ? 0 : 0).attr("width", W).attr("y", -rowH * 1.2).attr("height", rowH * 1.2 + 4);
    rows.each(function (s, i) { drawOpen(d3.select(this).select(".open"), s, i); });
    restyle(dur ? ms(300) : 0);
  }
  function restyle(dur = ms(300)) {
    const rows = gRows.selectAll("g.row");
    rows.select(".ar").transition("style").duration(dur)
      .attr("fill", (s) => GC[s.group]).attr("fill-opacity", (s) => (lit(s) ? 0.85 : 0.14))
      .attr("stroke", (s) => (st.focusRow >= 0 && stories[st.focusRow] === s ? N.ink : GC[s.group]))
      .attr("stroke-width", (s) => (st.focusRow >= 0 && stories[st.focusRow] === s ? 2 : 1));
    rows.select(".name").attr("font-weight", (s) => (lit(s) ? 700 : 400));
    const nearRight = (s) => x(new Date(`${s.peak_month}-01`)) > W * 0.68;
    rows.select(".peak").attr("text-anchor", (s) => (nearRight(s) ? "end" : "start"))
      .attr("x", (s) => x(new Date(`${s.peak_month}-01`)) + (nearRight(s) ? -6 : 4)).attr("y", (s) => -Math.min(rowH * 1.8, (s.peak_countries / 125) * rowH * 1.8) - 3)
      .attr("font-size", 11).attr("font-weight", 700).attr("fill", N.ink)
      // no documented cause: only the month and the countries (never the story's own name)
      .text((s) => (lit(s) ? `${s.peak_label || d3.utcFormat("%b %Y")(new Date(`${s.peak_month}-01`))} · ${s.peak_countries}` : ""));
    drawBands();
  }
  function drawBands() {
    gBand.selectAll("*").remove();
    const band = (a, b, label) => {
      const x0 = x(new Date(`${a}-01`)) - 8, x1 = x(new Date(`${b}-01`)) + 8;
      gBand.append("rect").attr("x", x0).attr("width", x1 - x0).attr("y", 30).attr("height", H - 58).attr("fill", N.gap);
      gBand.append("text").attr("x", (x0 + x1) / 2).attr("y", 11).attr("text-anchor", "middle").attr("font-size", 10).attr("font-weight", 700).attr("fill", N.muted).text(label);
    };
    if (st.step === 2 && !st.group) { band("2025-01", "2025-03", "awards season"); band("2026-01", "2026-03", "awards season"); }
    if (st.step === 3 && !st.group) band("2025-01", "2025-01", "January 2025");
  }

  // an open row: that story day by day, with its biggest return
  function drawOpen(g, s, i) {
    g.selectAll("*").remove();
    if (st.open !== i) return;
    const top = 8, h = openH - 56;
    const xd = d3.scaleUtc([days[0], days[days.length - 1]], [x(months[0]), x(months[months.length - 1])]);
    const yd = d3.scaleLinear([0, Math.max(10, d3.max(s.daily))], [top + h, top]);
    const bw = Math.max(1, (xd(days[1]) - xd(days[0])) - 0.3);
    g.append("rect").attr("x", x(months[0]) - 4).attr("width", x(months[months.length - 1]) - x(months[0]) + 8).attr("y", 0).attr("height", openH - 8).attr("fill", N.paper).attr("stroke", N.rule);
    g.selectAll("rect.d").data(s.daily.map((v, k) => ({ v, t: days[k], gap: gapSet.has(data.days[k]) }))).join("rect").attr("class", "d")
      .attr("x", (d) => xd(d.t)).attr("width", bw).attr("y", (d) => yd(d.v)).attr("height", (d) => yd(0) - yd(d.v))
      .attr("fill", (d) => (d.gap ? N.hatch : GC[s.group]));
    g.append("text").attr("x", x(months[0])).attr("y", top + h + 14).attr("font-size", 11).attr("fill", N.muted)
      .text(`Countries per day (max ${d3.max(s.daily)})`);
    const b = s.biggest_return;
    if (b) {
      const kind = b.kind === "neither" ? "built over hours" : b.kind === "shock" ? "a shock" : "scheduled";
      g.append("text").attr("x", x(months[0])).attr("y", top + h + 29).attr("font-size", 11).attr("fill", N.ink)
        .text(`Biggest return: ${d3.utcFormat("%b %-d, %Y")(new Date(b.start_utc))} · ${b.total_72h} countries in 72 h · ${b.at_1h} in the first hour · ${kind}`);
    }
  }

  // ------------------------------------------------------------------ hover, tap, keyboard
  const monthIdx = (ev) => {
    const t = x.invert(d3.pointer(ev, svg.node())[0]);
    return Math.max(0, Math.min(months.length - 1, d3.leastIndex(months, (m) => Math.abs(m - t))));
  };
  function html(s, i) {
    const c = s.countries_per_month[i];
    const why = s.drivers[data.months[i]];
    return `<div class="tt-title">${s.story} · ${fmtMonth(months[i])}</div><div>${c} countries</div>` +
      (why && c >= 15 ? `<div class="tt-muted">${why}</div>` : "") +
      (partial[i] ? `<div class="tt-muted">${cov[i][0]} of ${cov[i][1]} days collected; counts are a lower bound.</div>` : "");
  }
  function bindRows() {
    gRows.selectAll("g.row")
      .on("pointermove", function (ev, s) { if (ev.pointerType === "touch") return; const i = stories.indexOf(s); st.focusRow = i; restyle(0); tip.show(html(s, monthIdx(ev)), ev); })
      .on("pointerleave", (ev) => { if (ev.pointerType === "touch") return; st.focusRow = -1; restyle(0); tip.hide(); })
      .on("click", function (ev, s) { ev.stopPropagation(); toggle(stories.indexOf(s)); });
  }
  function toggle(i) {
    st.open = st.open === i ? null : i;
    tip.hide(true);
    layoutRows(ms(400));
    bindRows();
    announce(st.open == null ? "Closed." : `${stories[i].story}: opened, day by day.`);
  }
  onEscape(() => { if (st.open != null) toggle(st.open); });
  const svgEl = svg.node();
  svgEl.tabIndex = 0;
  svgEl.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      st.focusRow = Math.max(0, Math.min(stories.length - 1, st.focusRow + (ev.key === "ArrowDown" ? 1 : -1)));
      if (st.focusMonth < 0) st.focusMonth = data.months.indexOf(stories[st.focusRow].peak_month);
    } else if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
      ev.preventDefault();
      if (st.focusRow < 0) st.focusRow = 0;
      st.focusMonth = Math.max(0, Math.min(months.length - 1, (st.focusMonth < 0 ? 0 : st.focusMonth) + (ev.key === "ArrowRight" ? 1 : -1)));
    } else if (ev.key === "Enter" && st.focusRow >= 0) { ev.preventDefault(); toggle(st.focusRow); return; } else return;
    restyle(0);
    const s = stories[st.focusRow];
    tip.show(html(s, st.focusMonth), null, document.getElementById(`rd-${st.focusRow}`));
    announce(`${s.story}, ${fmtMonth(months[st.focusMonth])}: ${s.countries_per_month[st.focusMonth]} countries`);
  });
  svgEl.addEventListener("blur", () => { st.focusRow = -1; restyle(0); tip.hide(); });

  // ------------------------------------------------------------------ group filter (after the steps)
  const gb = root.querySelectorAll("[data-g]");
  gb.forEach((b) => b.addEventListener("click", () => {
    st.group = b.dataset.g === "all" ? null : b.dataset.g;
    if (!st.group) st.step = 0;
    gb.forEach((x2) => x2.setAttribute("aria-pressed", String(x2 === b)));
    restyle();
  }));

  // ------------------------------------------------------------------ steps
  function fadeInRows() {
    if (reducedMotion()) return;
    gRows.selectAll("g.row").attr("opacity", 0).transition("fade").delay((s, i) => i * 40).duration(300).attr("opacity", 1);
  }
  let started = false;
  scrolly(scrollyEl, (i, dir, { animate }) => {
    if (!started) { started = true; if (animate && i === 0) fadeInRows(); }
    st.step = Math.max(0, i);
    if (i === 3 && !st.unlocked) { st.unlocked = true; gb.forEach((b) => { b.disabled = false; }); }
    if (!st.group) restyle(animate ? ms(300) : 0);
  });

  // ------------------------------------------------------------------ after
  // the prompt and the toggles start at the ridgeline's left edge (the graphic column); the Methodology panel opens at
  // the full width, as in the other chapters
  after.classList.add("rd-after");
  after.innerHTML = `<p class="prompt">Hover over a story to see what brought it back; click a story to see it day by day.</p>`;
  const graphicEl = scrollyEl.querySelector(".graphic");
  const indent = () => after.style.setProperty("--rd-indent", `${Math.max(0, Math.round(graphicEl.getBoundingClientRect().left - after.getBoundingClientRect().left))}px`);
  new ResizeObserver(indent).observe(scrollyEl);
  indent();
  showTheData(after, {
    methodology: "ridge",
    caption: "Countries per month for the 18 wave stories",
    columns: [{ key: "story", label: "Story" }, { key: "group", label: "Group", format: (v) => data.groups[v] }]
      .concat(data.months.map((m, i) => ({ key: `m${i}`, label: m, num: true })))
      .concat([{ key: "peak_label", label: "Widest return" }]),
    rows: stories.map((s) => ({ ...s, ...Object.fromEntries(s.countries_per_month.map((v, i) => [`m${i}`, v])) })),
  });

  render();
  bindRows();
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { render(); bindRows(); }, 150); }).observe(wrap);
}

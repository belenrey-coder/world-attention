// Chapter 5 · Rituals (docs/SPEC.md, Chapter 5): the weather at 6 a.m. going round the world (map with solar-time
// meridians, play, scrubber, pick your country), a usual day over every day of the archive, and the holiday circle
// that unrolls into two timelines.
import * as d3 from "d3";
import { worldLand, bindTerritoryTips } from "../lib/world.js";
import { scrolly } from "../lib/scrolly.js";
import { createTooltip } from "../lib/tooltip.js";
import { showTheData, dataGroup } from "../lib/table.js";
import { keyNav, ms, reducedMotion, onEscape, liveRegion } from "../lib/a11y.js";
import { pubu, gnbu, neutral } from "../lib/colors.js";

// the weather map and the usual day share one Data · Methodology row at the bottom of their block
let weatherGroupFn = null;
const weatherGroup = () => (weatherGroupFn ||= dataGroup(document.getElementById("rit-data"), 2));
let worldP = null;
const loadWorld = () => (worldP ||= Promise.all([
  worldLand(),
  fetch(`${import.meta.env.BASE_URL}data/countries.json`).then((r) => r.json()),
]));
const clock = (h) => (h === 0 ? "midnight" : h === 12 ? "noon" : `${h % 12} ${h < 12 ? "a.m." : "p.m."}`);
const pad = (h) => `${String(h).padStart(2, "0")}:00`;

// ==================================================================== the weather at 6 a.m., everywhere
export async function mountWeatherMap(root, data) {
  const [world, cl] = await loadWorld();
  const G = gnbu();
  const N = neutral();
  const isoById = new Map(cl.countries.map((c) => [c.id, c.iso2]));
  const byIso = new Map(data.countries.map((c) => [c.iso2, c]));
  const land = world; // shared land (lib/world.js)
  const ordered = data.countries.slice().sort((a, b) => a.utc_peak_hour - b.utc_peak_hour || a.utc_offset_h - b.utc_offset_h);
  root.innerHTML = `
    <p class="chart-title">Countries where it is 6 a.m., hour by hour, and where weather searches peak</p>
    <p class="chart-sub">Each country lights up at the local hour its weather searches usually peak. The lines show where it is 6 a.m. at each hour of the day, and they move west as the day goes by.</p>
    <div class="controls wm-controls">
      <button type="button" class="wm-play">▶ Play one day</button>
      <label class="sr-only" for="wm-range">World time (UTC)</label>
      <input id="wm-range" type="range" min="0" max="23" step="1" value="12">
      <span class="wm-time"></span>
      <span class="wm-pick"></span>
    </div>
    <div class="legend" aria-hidden="true"><span><i class="swatch" style="background:${G.blue}"></i>its usual weather peak (mostly 6 a.m.)</span><span><i class="swatch" style="background:${N.off}"></i>any other hour</span><span>Lines: where it is each hour of the day; bold = 6 a.m.</span></div>
    <div class="wm-svg"></div>
    <p class="result wm-card" aria-live="polite"></p>`;
  const wrap = root.querySelector(".wm-svg");
  const unit = root.closest(".rit-unit");
  const range = root.querySelector("#wm-range");
  const timeEl = root.querySelector(".wm-time");
  const card = root.querySelector(".wm-card");
  const playBtn = root.querySelector(".wm-play");
  const announce = liveRegion(root);
  const svg = d3.select(wrap).append("svg").attr("role", "img")
    .attr("aria-label", "Map: at each hour of world time, the countries where it is the usual hour of the morning weather search light up; the 6 a.m. line moves west through the day. Arrow keys move country by country from east to west.");
  const gLand = svg.append("g"), gMer = svg.append("g").attr("fill", "none"), gLab = svg.append("g");
  const gSel = svg.append("g").attr("pointer-events", "none"); // the selection, as in the Opening
  const tip = createTooltip(root);
  const proj = d3.geoEqualEarth();
  const path = d3.geoPath(proj);
  let hour = 12, picked = null, hot = null, timer = null, paths;

  function render() {
    // the Opening map's size: its rendered width (it fits the Opening's stage), else at most 1000 px; the whole
    // weather block (map + usual day + toggles) is set to exactly this width and centered
    const opW = document.querySelector(".op-map svg")?.getBoundingClientRect().width;
    const avail = (unit?.parentElement?.clientWidth || window.innerWidth) - 32;
    const W = Math.floor(Math.min(opW || 1000, avail));
    if (unit) unit.style.setProperty("--rit-w", `${W}px`);
    proj.fitWidth(W, { type: "FeatureCollection", features: land });
    const H = Math.ceil(path.bounds({ type: "FeatureCollection", features: land })[1][1]) + 22;
    proj.translate([proj.translate()[0], proj.translate()[1] + 18]);
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    paths = gLand.selectAll("path").data(land, (f) => f.id).join("path").attr("d", path)
      .attr("class", (f) => (byIso.has(isoById.get(f.id)) ? "mark" : null)).attr("id", (f) => `wm-${isoById.get(f.id)}`)
      .attr("stroke", N.paper).attr("stroke-width", 0.5).style("cursor", (f) => (byIso.has(isoById.get(f.id)) ? "pointer" : null));
    bind();
    paint(0);
  }
  function lit(c) { return c && c.utc_peak_hour === hour; }
  function paint(dur = ms(300)) {
    paths.transition().duration(dur).attr("fill", (f) => {
      const c = byIso.get(isoById.get(f.id));
      return lit(c) ? G.blue : c ? N.off : N.land;
    });
    // selection as in the Opening: a white 1.25 px outline; on the palest fills (not at its hour) a grey ring outside it
    const sel = [picked, hot].filter(Boolean).map((c) => ({ c, f: land.find((f) => isoById.get(f.id) === c.iso2) })).filter((x) => x.f);
    gSel.selectAll("g.sel").data(sel, (d) => d.c.iso2).join((en) => {
      const g = en.append("g").attr("class", "sel");
      g.append("path").attr("class", "ring");
      g.append("path").attr("class", "edge");
      return g;
    }).each(function ({ c, f }) {
      const g = d3.select(this);
      g.select(".ring").attr("d", path(f)).attr("fill", "none").attr("stroke", N.muted).attr("stroke-width", 2.75)
        .attr("stroke-linejoin", "round").attr("visibility", lit(c) ? "hidden" : "visible");
      g.select(".edge").attr("d", path(f)).attr("fill", "none").attr("stroke", N.paper).attr("stroke-width", 1.25).attr("stroke-linejoin", "round");
    });
    // solar-time meridians: at world time T, local solar time k is at longitude (k - T) * 15
    const mers = d3.range(24).map((k) => {
      let lon = ((k - hour) * 15 + 540) % 360 - 180;
      return { k, lon };
    });
    gMer.selectAll("path").data(mers, (d) => d.k).join("path")
      .attr("d", (d) => path({ type: "LineString", coordinates: d3.range(-58, 84, 2).map((lat) => [d.lon, lat]) }))
      .attr("stroke", (d) => (d.k === 6 ? G.blue : N.context)).attr("stroke-width", (d) => (d.k === 6 ? 1.6 : 0.7))
      .attr("stroke-dasharray", (d) => (d.k === 6 ? null : "2 3"));
    const every = (wrap.clientWidth || 1100) < 560 ? 6 : 3;
    gLab.selectAll("text").data(mers.filter((d) => d.k % every === 0), (d) => d.k).join("text").attr("class", "halo")
      .attr("x", (d) => (proj([d.lon, 84]) || [0, 0])[0]).attr("y", 12).attr("text-anchor", "middle")
      .attr("font-size", (d) => (d.k === 6 ? 13 : 10)).attr("font-weight", (d) => (d.k === 6 ? 700 : 400))
      .attr("fill", (d) => (d.k === 6 ? G.blue : N.faint)).text((d) => clock(d.k));
    range.value = String(hour);
    range.setAttribute("aria-valuetext", `${pad(hour)} world time`);
    timeEl.textContent = `${pad(hour)} world time (UTC)`;
  }
  function setHour(h, dur) { hour = (h + 24) % 24; paint(dur); }
  const html = (c) => `<div class="tt-title">${c.name}</div><div>Weather searches peak at ${clock(c.local_peak_hour)} local, ${pad(c.utc_peak_hour)} world time</div><div class="tt-muted">Searched as “${c.phrasing}”</div>`;
  function bind() {
    paths.filter((f) => byIso.has(isoById.get(f.id)))
      .on("pointerenter", (ev, f) => { if (ev.pointerType === "touch") return; hot = byIso.get(isoById.get(f.id)); paint(0); tip.show(html(hot), ev); })
      .on("pointermove", (ev) => { if (ev.pointerType !== "touch") tip.move(ev); })
      .on("pointerleave", (ev) => { if (ev.pointerType === "touch") return; hot = null; paint(0); tip.hide(); })
      .on("click", (ev, f) => { ev.stopPropagation(); hot = byIso.get(isoById.get(f.id)); paint(0); tip.show(html(hot), ev, ev.currentTarget); });
    bindTerritoryTips(paths, tip, (f) => byIso.has(isoById.get(f.id)));
  }
  keyNav(svg.node(), {
    items: () => ordered.map((c) => ({ c, el: document.getElementById(`wm-${c.iso2}`) })),
    onFocus: ({ c, el }) => { hot = c; paint(0); tip.show(html(c), null, el); },
    onEnter: ({ c, el }) => tip.pin(html(c), el),
    onEscape: () => { hot = null; tip.hide(true); paint(0); },
    onBlur: () => { if (!tip.pinned) { hot = null; tip.hide(); paint(0); } },
  });

  // play one day: 0.5 s per hour, once; under reduced motion each press steps one hour
  function stop() { clearInterval(timer); timer = null; playBtn.textContent = reducedMotion() ? "▶ Next hour" : "▶ Play one day"; }
  playBtn.addEventListener("click", () => {
    if (reducedMotion()) { setHour(hour + 1, 0); announce(`${pad(hour)} world time`); return; }
    if (timer) { stop(); return; }
    let h = 0;
    setHour(0, 0);
    playBtn.textContent = "❚❚ Pause";
    timer = setInterval(() => { h += 1; if (h > 23) { stop(); return; } setHour(h, 200); }, 500);
  });
  range.addEventListener("input", () => { stop(); setHour(+range.value, 0); });
  // pick your country
  const sel = document.createElement("select");
  sel.setAttribute("aria-label", "Pick your country");
  sel.innerHTML = `<option value="">Pick your country</option>` + data.countries.slice().sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => `<option value="${c.iso2}">${c.name}</option>`).join("");
  root.querySelector(".wm-pick").appendChild(sel);
  sel.addEventListener("change", () => {
    picked = byIso.get(sel.value) || null;
    if (picked) {
      stop();
      setHour(picked.utc_peak_hour, ms(300));
      const d = picked.utc_offset_h >= 0 ? "" : "";
      card.textContent = `In ${picked.name}, weather searches usually peak at ${clock(picked.local_peak_hour)}, which is ${pad(picked.utc_peak_hour)} world time${d}. It is searched as “${picked.phrasing}”.`;
    } else { card.textContent = ""; paint(0); }
  });
  onEscape(() => { if (timer) stop(); });
  weatherGroup()({
    order: 0, heading: "Weather map", methodology: "weathermap",
    caption: "Each country's usual hour of the morning weather search",
    columns: [{ key: "name", label: "Country" }, { key: "local_peak_hour", label: "Local peak hour", num: true },
      { key: "utc_peak_hour", label: "World time (UTC) hour", num: true }, { key: "utc_offset_h", label: "UTC offset (h)", num: true },
      { key: "phrasing", label: "Searched as" }],
    rows: data.countries,
  });
  render();
  if (reducedMotion()) playBtn.textContent = "▶ Next hour";
  let rt;
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(render, 150); });
  ro.observe(wrap);
  // the Opening map settles its size after layout: follow it, so the two maps stay exactly as wide
  const opSvg = document.querySelector(".op-map svg");
  if (opSvg) ro.observe(opSvg);
}

// ==================================================================== a usual day, every day
export function mountUsualDay(root, data) {
  const P = pubu();
  const G = gnbu();
  const N = neutral();
  const days = data.days;
  const mean = data.usual_day.mean;
  const maxC = d3.max(days, (d) => d3.max(d.today));
  const color = d3.scaleQuantize([0, Math.max(30, maxC)], P.slice(0, 7));
  root.innerHTML = `
    <p class="chart-title">Number of countries where weather starts trending, by local hour</p>
    <p class="chart-sub">On a usual day, weather starts trending in about ${Math.round(data.usual_day.peak_mean)} countries at ${data.usual_day.peak_hour} a.m.</p>
    <p class="prompt">Hover over an hour for its average.</p>
    <div class="ud-line"></div>
    <div class="sd-toggles ud-toggles"><button type="button" class="ud-toggle" aria-expanded="false" aria-controls="ud-grid">Show every day of the archive ▸</button></div>
    <div class="ud-grid" id="ud-grid" hidden>
      <p class="prompt">Below, each row is one day of the archive, and the same stripe at 6 a.m. repeats day after day. Hover over a day to see which countries searched.</p>
      <canvas></canvas>
    </div>`;
  const lw = root.querySelector(".ud-line");
  const gw = root.querySelector(".ud-grid");
  // the day-by-hour grid, collapsed by default behind "Show every day of the archive"
  const udToggle = root.querySelector(".ud-toggle");
  udToggle.addEventListener("click", () => {
    gw.hidden = !gw.hidden;
    udToggle.setAttribute("aria-expanded", String(!gw.hidden));
    udToggle.textContent = gw.hidden ? "Show every day of the archive ▸" : "Hide every day of the archive ▾";
    if (!gw.hidden) render();
  });
  const canvas = gw.querySelector("canvas");
  const svg = d3.select(lw).append("svg").attr("role", "img").attr("aria-label", `${data.takeaway} Line of the average number of countries starting a weather trend at each local hour; arrow keys move hour by hour.`);
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", `Grid of ${days.length} days by 24 local hours, shaded by the countries where a weather trend started; the 6 a.m. column is dark on almost every day. Arrow keys move day by day.`);
  canvas.tabIndex = 0;
  const tip = createTooltip(root);
  let x, W, rowH, M = { l: 60, r: 14 }, focusH = -1, focusD = -1;

  function render() {
    W = lw.clientWidth || 1100;
    // a small companion to the map: about a third of the map's height (Equal Earth: height ≈ 0.49 × width)
    const H = Math.max(120, Math.round(W * 0.49 / 3));
    x = d3.scaleBand(d3.range(24), [M.l, W - M.r]).paddingInner(0);
    const y = d3.scaleLinear([0, Math.ceil(d3.max(mean) / 5) * 5], [H - 22, 18]);
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    svg.selectAll("*").remove();
    svg.append("g").attr("transform", `translate(${M.l},0)`).call(d3.axisLeft(y).ticks(3).tickSize(-(W - M.l - M.r)))
      .call((g) => g.select(".domain").remove()).call((g) => g.selectAll(".tick line").attr("stroke", N.rule))
      .call((g) => g.selectAll("text").attr("fill", N.muted).attr("font-size", 11));
    const cx = (h) => x(h) + x.bandwidth() / 2;
    svg.append("path").attr("d", d3.line().x((v, h) => cx(h)).y((v) => y(v))(mean)).attr("fill", "none").attr("stroke", G.blue).attr("stroke-width", 2.5);
    const pk = data.usual_day.peak_hour;
    svg.append("circle").attr("cx", cx(pk)).attr("cy", y(mean[pk])).attr("r", 4).attr("fill", G.blue);
    svg.append("text").attr("class", "halo").attr("x", cx(pk) + 8).attr("y", y(mean[pk]) + 4).attr("font-size", 12).attr("font-weight", 700).attr("fill", N.ink)
      .text(`${pk} a.m.: about ${Math.round(mean[pk])} countries`);
    svg.append("text").attr("x", M.l).attr("y", 11).attr("font-size", 11).attr("fill", N.muted).text("a usual day: countries where it starts trending, each local hour");
    const cur = svg.append("line").attr("class", "ud-cur").attr("stroke", N.ink).attr("opacity", 0);
    svg.append("rect").attr("x", M.l).attr("y", 0).attr("width", W - M.l - M.r).attr("height", H).attr("fill", "transparent")
      .on("pointermove", (ev) => { const h = hourAt(ev); showHour(h, ev); })
      .on("pointerleave", () => { cur.attr("opacity", 0); tip.hide(); })
      .on("click", (ev) => { ev.stopPropagation(); showHour(hourAt(ev), ev); });
    svg.node().__cur = cur; svg.node().__y = y; svg.node().__H = H;
    // grid on a canvas (539 × 24 cells)
    rowH = W < 560 ? 1 : 1.2;
    const GH = Math.ceil(days.length * rowH) + 24;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = GH * dpr;
    canvas.style.width = `${W}px`; canvas.style.height = `${GH}px`;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, GH);
    days.forEach((d, i) => {
      const y0 = i * rowH;
      if (d.flag) { ctx.fillStyle = N.gap; ctx.fillRect(M.l, y0, W - M.l - M.r, Math.max(1, rowH)); return; }
      d.today.forEach((v, h) => { ctx.fillStyle = v ? color(v) : N.paper; ctx.fillRect(x(h), y0, x.bandwidth() + 0.5, Math.max(1, rowH) + 0.3); });
    });
    ctx.fillStyle = N.muted; ctx.font = '10px "Libre Franklin", sans-serif'; ctx.textAlign = "right";
    days.forEach((d, i) => { if (d.date.endsWith("-01") && ["01", "04", "07", "10"].includes(d.date.slice(5, 7))) ctx.fillText(d3.utcFormat("%b %Y")(new Date(d.date)), M.l - 6, i * rowH + 8); });
    ctx.textAlign = "center";
    [0, 6, 12, 18].forEach((h) => ctx.fillText(clock(h), x(h) + x.bandwidth() / 2, GH - 8));
    if (focusD >= 0) { ctx.strokeStyle = N.ink; ctx.lineWidth = 1.5; ctx.strokeRect(M.l - 1, focusD * rowH - 1, W - M.l - M.r + 2, rowH + 2); }
  }
  const hourAt = (ev) => Math.max(0, Math.min(23, Math.floor((d3.pointer(ev, svg.node())[0] - M.l) / x.step())));
  function showHour(h, ev) {
    const cur = svg.node().__cur;
    cur.attr("x1", x(h) + x.bandwidth() / 2).attr("x2", x(h) + x.bandwidth() / 2).attr("y1", 14).attr("y2", svg.node().__H - 22).attr("opacity", 1);
    tip.show(`<div class="tt-title">${clock(h)} local</div><div>${mean[h].toFixed(1)} countries on average start a weather trend</div>`, ev, cur.node());
  }
  const fmt = d3.utcFormat("%a, %B %-d, %Y");
  const dayHtml = (d) => `<div class="tt-title">${fmt(new Date(d.date))}</div>` +
    (d.flag ? `<div class="tt-muted">${d.flag === "gap" ? "Collection gap" : "Next to a collection gap"}: counts are low.</div>` : "") +
    `<div>${d.six.length} countries searched the weather at 6 a.m.${d.six.length ? ":" : ""}</div>` +
    (d.six.length ? `<div class="tt-muted">${d.six.slice(0, 14).join(", ")}${d.six.length > 14 ? ", …" : ""}</div>` : "");
  function showDay(i, ev) {
    focusD = i;
    render();
    tip.show(dayHtml(days[i]), ev, canvas);
  }
  canvas.addEventListener("pointermove", (ev) => { const i = Math.max(0, Math.min(days.length - 1, Math.floor(ev.offsetY / rowH))); if (ev.pointerType !== "touch") { tip.show(dayHtml(days[i]), ev); } });
  canvas.addEventListener("pointerleave", () => tip.hide());
  canvas.addEventListener("click", (ev) => { ev.stopPropagation(); showDay(Math.max(0, Math.min(days.length - 1, Math.floor(ev.offsetY / rowH))), ev); });
  // keyboard: line = left/right hours; grid = up/down days
  const lineEl = svg.node();
  lineEl.tabIndex = 0;
  lineEl.addEventListener("keydown", (ev) => {
    const s = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (!s) { if (ev.key === "Escape") tip.hide(true); return; }
    ev.preventDefault();
    focusH = Math.max(0, Math.min(23, (focusH < 0 ? 5 : focusH) + s));
    showHour(focusH);
  });
  lineEl.addEventListener("blur", () => { svg.node().__cur.attr("opacity", 0); tip.hide(); });
  canvas.addEventListener("keydown", (ev) => {
    const s = { ArrowDown: 1, ArrowUp: -1, PageDown: 30, PageUp: -30 }[ev.key];
    if (!s) { if (ev.key === "Escape") { tip.hide(true); focusD = -1; render(); } return; }
    ev.preventDefault();
    showDay(Math.max(0, Math.min(days.length - 1, (focusD < 0 ? 0 : focusD) + s)));
  });
  canvas.addEventListener("blur", () => { focusD = -1; render(); tip.hide(); });
  weatherGroup()({
    order: 1, heading: "Usual day", methodology: "usualday",
    caption: `A usual day: average countries where a weather trend started, by local hour (${data.full_coverage_days} full days)`,
    columns: [{ key: "h", label: "Local hour" }, { key: "v", label: "Average countries", num: true, format: (v) => v.toFixed(2) }],
    rows: mean.map((v, h) => ({ h: clock(h), v })),
  });
  render();
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(render, 150); }).observe(lw);
}

// ==================================================================== the holiday circle, one circle per year
// (docs/SPEC.md, "Holidays v2"): steps 1-3 draw 2024, 2025 and 2026 on one circle (each new year over the earlier
// ones, which turn grey); step 4 unrolls the circle at January 1 into three stacked timelines, each as long as its
// coverage, and joins each holiday's peaks across the years. Fixed vs moving by the calendar rule.
export async function mountHolidays(root, data) {
  const [world, cl] = await loadWorld();
  const G = gnbu();
  const N = neutral();
  const COL = (h) => (h.moving ? G.blue : G.green);
  const hols = data.holidays;
  const YEARS = [2024, 2025, 2026];
  const scrollyEl = document.getElementById("rit-scrolly");
  const after = document.getElementById("rit-after");
  const announce = liveRegion(root);
  const doy = (s) => { const d = new Date(s); return d3.utcDay.count(d3.utcYear(d), d); }; // 0-based day of year
  const yearOf = (s) => YEARS.indexOf(+s.slice(0, 4));
  const cov = YEARS.map((y) => data.coverage[y].map(doy)); // [first, last] day of year collected, per year
  const yearLabel = ["2024 (from Nov. 27)", "2025", "2026 (until May 17)"];
  // one spike per holiday and day, on the circle of the day's own year
  const spikes = [];
  hols.forEach((h, hi) => h.occurrences.forEach((o) => o.days.forEach(([day, c]) => {
    const yi = yearOf(day);
    if (yi >= 0) spikes.push({ h, hi, day, d: doy(day), c, yi });
  })));
  spikes.sort((a, b) => a.yi - b.yi); // older years underneath
  const peaks = hols.flatMap((h, hi) => h.occurrences.map((o) => ({ h, hi, d: doy(o.peak_day), c: o.peak_countries, yi: yearOf(o.peak_day), day: o.peak_day })));

  root.innerHTML = `<div class="hc-svg"></div>`;
  const wrap = root.querySelector(".hc-svg");
  // legend at the top of the sticky graphic, so it stays on screen through the steps; "Earlier years" keeps its
  // space from step 1 and appears from step 2 on
  const legend = document.createElement("div");
  legend.className = "legend hc-legend";
  legend.setAttribute("aria-hidden", "true");
  legend.innerHTML = `<span><i class="swatch" style="background:${G.green}"></i>Fixed date: the same day every year (New Year, Christmas, Valentine’s Day, Women’s Day)</span>` +
    `<span><i class="swatch" style="background:${G.blue}"></i>Moving date: set by a weekday rule or the lunar calendar (Black Friday, Mother’s Day, Easter, Ramadan, Eid, Lunar New Year)</span>` +
    `<span class="hc-leg-earlier" style="visibility:hidden"><i class="swatch" style="background:${N.ghost}"></i>Earlier years</span>`;
  root.prepend(legend);
  const legEarlier = legend.querySelector(".hc-leg-earlier");
  const svg = d3.select(wrap).append("svg").attr("role", "img")
    .attr("aria-label", `${data.takeaway} Holidays around the year, one circle per year (2024 from November 27, 2025, 2026 until May 17): fixed dates (green) land on the same day; moving dates (blue) shift. Arrow keys move holiday by holiday; Enter shows where it was searched during the period.`);
  const gGuide = svg.append("g"), gSp = svg.append("g"), gCon = svg.append("g"), gLab = svg.append("g");
  const tip = createTooltip(root);
  // shown: how many years are drawn (0-3, tweened); cur: the year in color (older ones grey); m: circle -> timelines
  const st = { step: -1, m: 0, shown: 0, cur: 0, selected: null, filter: "all", conn: 0 };
  let W, H, cx, cy, r0, L, xLin, yBase, lenLin;

  function layout() {
    W = wrap.clientWidth || 720;
    const phone = W < 560;
    // the circle fills the sticky graphic below the legend
    const gEl = root.closest(".graphic");
    const room = (gEl ? gEl.clientHeight : window.innerHeight * 0.84) - legend.offsetHeight - 14;
    H = phone ? 420 : Math.min(640, Math.max(440, room));
    const S = Math.min(W, H, phone ? 340 : 600);
    cx = W / 2; cy = H / 2;
    r0 = S * 0.2; L = S * 0.27;
    xLin = d3.scaleLinear([0, 365], [phone ? 8 : 40, W - (phone ? 8 : 40)]);
    yBase = [H * 0.3, H * 0.61, H * 0.92];
    lenLin = H * 0.2;
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
  }
  const ang = (d) => (d / 365) * 2 * Math.PI - Math.PI / 2;
  const grownOf = (yi) => Math.max(0, Math.min(1, st.shown - yi));
  // a spike's base and tip at morph m (0 = circle, 1 = timelines)
  function geom(s, g = grownOf(s.yi)) {
    const a = ang(s.d);
    const len = s.c / 125;
    const pb = [cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)], pt = [cx + (r0 + len * L) * Math.cos(a), cy + (r0 + len * L) * Math.sin(a)];
    const lb = [xLin(s.d), yBase[s.yi]], lt = [xLin(s.d), yBase[s.yi] - len * lenLin];
    const m = st.m;
    const tip_ = [pt[0] * (1 - m) + lt[0] * m, pt[1] * (1 - m) + lt[1] * m];
    const base = [pb[0] * (1 - m) + lb[0] * m, pb[1] * (1 - m) + lb[1] * m];
    return [base, [base[0] + (tip_[0] - base[0]) * g, base[1] + (tip_[1] - base[1]) * g]];
  }
  const visible = (h) => st.filter === "all" || (st.filter === "moving" ? h.moving : !h.moving);
  const ghost = (yi) => st.m < 0.5 && yi < st.cur; // earlier years on the circle: grey
  function draw() {
    gGuide.selectAll("*").remove();
    if (st.m < 0.5) {
      gGuide.append("circle").attr("cx", cx).attr("cy", cy).attr("r", r0).attr("fill", "none").attr("stroke", N.context).attr("opacity", 1 - st.m * 2);
      d3.range(12).forEach((k) => {
        const a = ang(doy(`2025-${String(k + 1).padStart(2, "0")}-01`) + 14);
        gGuide.append("text").attr("x", cx + (r0 - 14) * Math.cos(a)).attr("y", cy + (r0 - 14) * Math.sin(a) + 3).attr("text-anchor", "middle")
          .attr("font-size", 10).attr("fill", N.muted).attr("opacity", 1 - st.m * 2).text(d3.utcFormat("%b")(new Date(Date.UTC(2025, k, 1))));
      });
      if (st.shown > 0) gGuide.append("text").attr("x", cx).attr("y", cy + 5).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", 700)
        .attr("fill", N.ink).attr("opacity", 1 - st.m * 2).text(YEARS[Math.min(2, Math.round(st.cur))]);
    } else {
      // three timelines, each drawn only over the days its year covers
      YEARS.forEach((y, yi) => {
        gGuide.append("line").attr("x1", xLin(cov[yi][0])).attr("x2", xLin(cov[yi][1])).attr("y1", yBase[yi]).attr("y2", yBase[yi]).attr("stroke", N.context).attr("opacity", st.m * 2 - 1);
        gGuide.append("text").attr("x", xLin(0)).attr("y", yBase[yi] - lenLin - 6).attr("font-size", 11).attr("font-weight", 700).attr("fill", N.ink)
          .attr("opacity", st.m * 2 - 1).text(yearLabel[yi]);
      });
      d3.range(12).forEach((k) => gGuide.append("text").attr("x", xLin(doy(`2025-${String(k + 1).padStart(2, "0")}-01`) + 14)).attr("y", yBase[2] + 14)
        .attr("text-anchor", "middle").attr("font-size", 10).attr("fill", N.muted).attr("opacity", st.m * 2 - 1).text(d3.utcFormat("%b")(new Date(Date.UTC(2025, k, 1)))));
    }
    const sp = gSp.selectAll("line").data(spikes).join("line").attr("stroke-linecap", "round");
    sp.each(function (s) {
      const [b, t] = geom(s);
      d3.select(this).attr("x1", b[0]).attr("y1", b[1]).attr("x2", t[0]).attr("y2", t[1]);
    })
      .attr("stroke", (s) => (ghost(s.yi) ? N.ghost : COL(s.h)))
      .attr("stroke-width", (s) => (st.selected === s.h ? 2.6 : 1.8))
      .attr("opacity", (s) => (grownOf(s.yi) === 0 ? 0 : !visible(s.h) ? 0.15 : st.selected && st.selected !== s.h ? 0.35 : 1));
    // step 4: each holiday's peaks joined across the years (tip of one year's peak to the next year's)
    const links = [];
    hols.forEach((h) => {
      const ps = peaks.filter((p) => p.h === h && p.yi >= 0).sort((a, b) => a.day.localeCompare(b.day));
      for (let k = 1; k < ps.length; k++) links.push({ h, a: ps[k - 1], b: ps[k] });
    });
    const tipOf = (p) => [xLin(p.d), yBase[p.yi] - (p.c / 125) * lenLin];
    gCon.selectAll("line").data(st.conn > 0 ? links : []).join("line")
      .attr("x1", (l) => tipOf(l.a)[0]).attr("y1", (l) => tipOf(l.a)[1])
      .attr("x2", (l) => tipOf(l.a)[0] + (tipOf(l.b)[0] - tipOf(l.a)[0]) * st.conn).attr("y2", (l) => tipOf(l.a)[1] + (tipOf(l.b)[1] - tipOf(l.a)[1]) * st.conn)
      .attr("stroke", (l) => COL(l.h)).attr("stroke-width", 1).attr("opacity", (l) => (visible(l.h) ? 0.8 : 0.15));
    drawLabels();
  }
  function drawLabels() {
    // on the circle: each holiday of the year in color, at its peak there; on the timelines: at its first peak
    const yr = Math.round(st.cur);
    const items = hols.map((h) => {
      const own = peaks.filter((p) => p.h === h);
      const p = st.m >= 0.5 ? own.slice().sort((a, b) => a.day.localeCompare(b.day))[0] : own.find((q) => q.yi === yr);
      if (!p || (st.m < 0.5 && grownOf(p.yi) < 0.5)) return null;
      const [, t] = geom(p, 1);
      const moved = h.moving && st.m < 0.5 && yr === 2 && h.shift_days ? ` · ${Math.abs(h.shift_days)} day${Math.abs(h.shift_days) === 1 ? "" : "s"} ${h.shift_days < 0 ? "earlier" : "later"}` : "";
      return { h, x: t[0], y: t[1], text: h.name + moved };
    }).filter(Boolean);
    if (st.m < 0.5) {
      [true, false].forEach((right) => {
        const side = items.filter((d) => (d.x >= cx) === right).sort((a, b) => a.y - b.y);
        for (let i = 1; i < side.length; i++) if (side[i].y - side[i - 1].y < 13) side[i].y = side[i - 1].y + 13;
      });
    } else {
      // timelines: place labels left to right; a label rises 13 px at a time until it clears every label already
      // placed that it would overlap (estimated width from its text)
      const byX = items.slice().sort((a, b) => a.x - b.x);
      const wOf = (d) => d.text.length * 6.2;
      const placed = [];
      byX.forEach((d) => {
        const clash = () => placed.find((q) => Math.abs(q.y - d.y) < 13 && Math.abs(q.x - d.x) < (wOf(q) + wOf(d)) / 2 + 6);
        let guard = 0;
        while (clash() && guard++ < 30) d.y -= 13;
        placed.push(d);
      });
    }
    const g = gLab.selectAll("g").data(st.shown > 0.5 ? items : [], (d) => d.h.name).join((en) => { const gg = en.append("g").style("cursor", "pointer"); gg.append("text").attr("class", "halo"); return gg; });
    g.select("text").attr("x", (d) => d.x + (st.m < 0.5 ? (d.x >= cx ? 4 : -4) : 0)).attr("y", (d) => d.y - 4)
      .attr("text-anchor", (d) => (st.m >= 0.5 ? (d.x < 60 ? "start" : d.x > W - 60 ? "end" : "middle") : d.x >= cx ? "start" : "end")).attr("font-size", 11).attr("font-weight", 700)
      .attr("fill", (d) => COL(d.h)).attr("opacity", (d) => (visible(d.h) ? 1 : 0.2)).text((d) => d.text);
    g.on("click", (ev, d) => { ev.stopPropagation(); select(d.h); });
  }
  function tweenTo(target, dur, done) {
    const from = { ...st };
    if (!dur) { Object.assign(st, target); draw(); done && done(); return; }
    d3.select(svg.node()).interrupt().transition().duration(dur).ease(d3.easeCubicInOut).tween("morph", () => (t) => {
      Object.keys(target).forEach((k) => { st[k] = from[k] + (target[k] - from[k]) * t; });
      draw();
    }).on("end", () => { Object.assign(st, target); draw(); done && done(); });
  }
  // steps: 1 = 2024, 2 = 2025 over 2024, 3 = 2026 over both; 4 = timelines with the peaks joined
  const STATES = [
    { shown: 1, cur: 0, m: 0, conn: 0 },
    { shown: 2, cur: 1, m: 0, conn: 0 },
    { shown: 3, cur: 2, m: 0, conn: 0 },
    { shown: 3, cur: 2, m: 1, conn: 1 },
  ];
  const DUR = [800, 900, 900, 1400];
  const BEFORE = { shown: 0, cur: 0, m: 0, conn: 0 };
  function go(i, animate) {
    st.step = i;
    legEarlier.style.visibility = i >= 1 ? "visible" : "hidden";
    const target = i < 0 ? BEFORE : STATES[i];
    st.cur = target.cur; // the year in color changes at once; growth and the unrolling are tweened
    if (!animate || reducedMotion()) tweenTo(target, 0);
    else tweenTo(target, DUR[i]);
    if (i === 3 && !st.selected) {
      const ram = hols.find((h) => h.name === "Ramadan");
      if (animate) setTimeout(() => { if (!st.selected) select(ram, true); }, 900); else select(ram, true);
    }
    unlock(i === 3);
  }

  // ------------------------------------------------------------------ click a holiday: countries during the period
  const iso2name = new Map(cl.countries.map((c) => [c.iso2, c.name]));
  const isoById = new Map(cl.countries.map((c) => [c.id, c.iso2]));
  const land = world; // shared land (lib/world.js)
  after.innerHTML = `
    <div class="controls hc-controls" role="group" aria-label="Show">
      <span class="rd-show">Show:</span>
      <button type="button" data-f="all" aria-pressed="true" disabled>All</button>
      <button type="button" data-f="fixed" aria-pressed="false" disabled><i class="swatch" style="background:${G.green}"></i> Fixed dates</button>
      <button type="button" data-f="moving" aria-pressed="false" disabled><i class="swatch" style="background:${G.blue}"></i> Moving dates</button>
      <span class="hc-pick"></span>
    </div>
    <div class="hc-explore"><div class="hc-map"></div><p class="result hc-text" aria-live="polite"></p></div>`;
  const fb = after.querySelectorAll("[data-f]");
  const pick = document.createElement("select");
  pick.setAttribute("aria-label", "Pick a holiday");
  pick.disabled = true;
  pick.innerHTML = `<option value="">Pick a holiday</option>` + hols.map((h) => `<option>${h.name}</option>`).join("");
  after.querySelector(".hc-pick").appendChild(pick);
  pick.addEventListener("change", () => { const h = hols.find((x) => x.name === pick.value); if (h) select(h); });
  function unlock(on) {
    if (!on) return;
    fb.forEach((b) => { b.disabled = false; });
    pick.disabled = false;
  }
  fb.forEach((b) => b.addEventListener("click", () => {
    st.filter = b.dataset.f;
    fb.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw();
  }));
  const mapEl = after.querySelector(".hc-map");
  const textEl = after.querySelector(".hc-text");
  const msvg = d3.select(mapEl).append("svg").attr("role", "img");
  const PRIORITY = ["JP", "MX", "BR", "AR", "US", "GB", "IN", "ID", "NG", "KR", "DE", "FR", "SA", "PK", "IR", "TR", "EG", "AU", "CA", "ZA"];
  const fmtD = d3.utcFormat("%b. %-d, %Y");
  function select(h, quiet) {
    st.selected = h;
    pick.value = h.name;
    draw();
    const Wm = Math.min(mapEl.clientWidth || 420, 520);
    const proj = d3.geoEqualEarth().fitWidth(Wm, { type: "FeatureCollection", features: land });
    const path = d3.geoPath(proj);
    const Hm = Math.ceil(path.bounds({ type: "FeatureCollection", features: land })[1][1]) + 2;
    const any = new Set(h.countries_any);
    msvg.attr("viewBox", `0 0 ${Wm} ${Hm}`).attr("width", Wm).attr("height", Hm)
      .attr("aria-label", `Map of the ${h.countries_any_n} countries where ${h.name} trended during the period.`);
    msvg.selectAll("path").data(land).join("path").attr("d", path).attr("stroke", N.paper).attr("stroke-width", 0.4)
      .transition().duration(ms(300)).attr("fill", (f) => (any.has(isoById.get(f.id)) ? COL(h) : N.land));
    const incl = PRIORITY.filter((c) => any.has(c)).slice(0, 4).map((c) => iso2name.get(c));
    const occ = h.occurrences;
    const widest = occ.map((o) => `${o.peak_countries} countries in ${o.year}`).join(", ");
    const when = h.moving ? ` Its date: ${occ.map((o) => fmtD(new Date(o.date))).join(" → ")}.` : "";
    textEl.innerHTML = `${h.name} trended in ${h.countries_any_n} countries during the period${incl.length ? `, including ${incl.slice(0, -1).join(", ")}${incl.length > 1 ? " and " : ""}${incl[incl.length - 1]}` : ""}. Its widest days: ${widest}.${when}`;
    if (!quiet) announce(textEl.textContent);
  }
  // hover a spike: holiday, day, countries
  const fmt = d3.utcFormat("%B %-d, %Y");
  gSp.on("pointermove", (ev) => {
    const s = d3.select(ev.target).datum();
    if (!s || !s.h) return;
    tip.show(`<div class="tt-title">${s.h.name}</div><div>${fmt(new Date(s.day))}: ${s.c} countries</div><div class="tt-muted">${s.h.moving ? "moving date" : "fixed date"}</div>`, ev);
  }).on("pointerleave", () => tip.hide())
    .on("click", (ev) => { const s = d3.select(ev.target).datum(); if (s && s.h && st.step >= 3) { ev.stopPropagation(); select(s.h); } });
  keyNav(svg.node(), {
    items: () => hols.map((h) => ({ h, el: null })),
    onFocus: ({ h }) => { st.selected = h; draw(); tip.show(`<div class="tt-title">${h.name}</div><div>${h.occurrences.map((o) => `${o.year}: ${o.peak_countries} countries`).join(" · ")}</div>`, null, gLab.node()); },
    onEnter: ({ h }) => select(h),
    onEscape: () => { tip.hide(true); },
    onBlur: () => tip.hide(),
  });
  onEscape(() => tip.hide(true));

  showTheData(after, {
    methodology: "holidays",
    caption: "Holidays: date rule, widest day each time, and countries during the period",
    columns: [{ key: "name", label: "Holiday" }, { key: "type", label: "Date" },
      { key: "d1", label: "First date" }, { key: "p1", label: "Widest day, first (countries)", num: true },
      { key: "d2", label: "Second date" }, { key: "p2", label: "Widest day, second", num: true },
      { key: "countries_any_n", label: "Countries during the period", num: true }],
    rows: hols.map((h) => ({ ...h, type: h.moving ? "moving" : "fixed", d1: h.occurrences[0].date, p1: h.occurrences[0].peak_countries, d2: h.occurrences[1].date, p2: h.occurrences[1].peak_countries })),
  });

  layout();
  draw();
  scrolly(scrollyEl, (i, dir, { animate }) => go(i, animate));
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { layout(); draw(); if (st.selected) select(st.selected, true); }, 150); }).observe(wrap);
}

// Chapter 3 · Appointments (docs/SPEC.md, Chapter 3): a calendar of every day (one square per day, rows Mon–Sun,
// columns by week), shaded by the number of scheduled events in 15+ countries or by the widest event's reach; four
// scroll steps change emphasis only; then a filter (football / any sport) and a measure toggle. Plus the
// guess-first comparison: three groups of scheduled events (football, other sport, everything else) and the Oscars.
import * as d3 from "d3";
import { scrolly } from "../lib/scrolly.js";
import { createTooltip } from "../lib/tooltip.js";
import { showTheData } from "../lib/table.js";
import { keyNav, ms, reducedMotion, liveRegion, onEscape } from "../lib/a11y.js";
import { pubu, neutral, hatchPattern } from "../lib/colors.js";

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WD_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const COUNT_BINS = [{ lo: 0, hi: 0, label: "0" }, { lo: 1, hi: 4, label: "1–4" }, { lo: 5, hi: 9, label: "5–9" },
  { lo: 10, hi: 19, label: "10–19" }, { lo: 20, hi: 29, label: "20–29" }, { lo: 30, hi: 1e9, label: "30+" }];
const REACH_BINS = [{ lo: 0, hi: 14, label: "none" }, { lo: 15, hi: 49, label: "15–49" }, { lo: 50, hi: 79, label: "50–79" },
  { lo: 80, hi: 99, label: "80–99" }, { lo: 100, hi: 114, label: "100–114" }, { lo: 115, hi: 125, label: "115–125" }];
const LABELLED = { "2026-03-15": "Oscars", "2025-01-20": "Inauguration", "2025-05-08": "Conclave" };
const LABEL_BELOW = new Set(["2026-03-15"]); // the Oscars (a Sunday, the bottom row): label under the month labels
const FILTERS = { all: "Everything", no_football: "Without football", no_sport: "Without any sport" };

export function mountAppointments(root, data) {
  const P = pubu();
  const N = neutral();
  const SH = [P[0], P[2], P[3], P[4], P[5], P[6]];
  const days = data.days;
  const S = data.summary;
  const scrollyEl = document.getElementById("appt-scrolly");
  const after = document.getElementById("appt-after");
  const announce = liveRegion(root);

  root.innerHTML = `
    <p class="chart-title">Scheduled events that trended in 15 or more countries, by day</p>
    <p class="chart-sub ap-sub"></p>
    <div class="controls ap-controls">
      <span class="seg" role="group" aria-label="Filter">${Object.entries(FILTERS).map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="${k === "all"}" disabled>${v}</button>`).join("")}</span>
      <span class="seg" role="group" aria-label="Measure"><button type="button" data-m="count" aria-pressed="true" disabled>Number of events</button><button type="button" data-m="reach" aria-pressed="false" disabled>Widest reach</button></span>
    </div>
    <div class="legend ap-legend" aria-hidden="true"></div>
    <div class="ap-cal"></div>
    <p class="result ap-sentence" aria-live="polite"></p>`;
  const cal = root.querySelector(".ap-cal");
  const sub = root.querySelector(".ap-sub");
  const legend = root.querySelector(".ap-legend");
  const sentence = root.querySelector(".ap-sentence");
  const tip = createTooltip(root);

  const st = { step: -1, filter: "all", measure: "count", unlocked: false, touched: false, hover: null, filled: false };
  const evKey = { all: "events", no_football: "events_no_football", no_sport: "events_no_sport" };
  const wKey = { all: "widest", no_football: "widest_no_football", no_sport: "widest_no_sport" };
  const value = (d) => (st.measure === "count" ? d[evKey[st.filter]] : (d[wKey[st.filter]] || { reach: 0 }).reach);
  const binOf = (v) => (st.measure === "count" ? COUNT_BINS : REACH_BINS).findIndex((b) => v >= b.lo && v <= b.hi);

  // ------------------------------------------------------------------ layout (desktop: weeks as columns; phones:
  // three panels of weeks as rows, Mon–Sun as columns)
  const t0 = d3.utcMonday.floor(new Date(days[0].date));
  const weekOf = (d) => d3.utcMonday.count(t0, new Date(d.date));
  const nWeeks = weekOf(days[days.length - 1]) + 1;
  const svg = d3.select(cal).append("svg").attr("role", "img").attr("aria-roledescription", "calendar")
    .attr("aria-label", `${data.takeaway} Calendar of ${days.length} days, one square per day; arrow keys move day by day.`);
  const hatch = hatchPattern(svg);
  const gCells = svg.append("g");
  const gLeaders = svg.append("g"); // over the tiles, under the axis text (the Oscars leader crosses the month labels)
  const gAxis = svg.append("g");
  const gNotes = svg.append("g");
  let cells, W, phone, pos;

  function render() {
    W = cal.clientWidth || 720;
    phone = W < 560;
    let H;
    if (!phone) {
      const left = 52, right = 56;
      const c = Math.min(16, Math.floor((W - left - right) / nWeeks));
      const g = c >= 9 ? 2 : 1;
      // top band: event labels (y 12) with leaders, then the year over each January 1 rule (y top - 5)
      const top = 46;
      pos = (d) => ({ x: left + weekOf(d) * c, y: top + d.weekday * c, s: c - g, g });
      H = top + 7 * c + 40; // room under the month labels for the Oscars label
      gAxis.selectAll("*").remove();
      WD.forEach((w, i) => { if (i % 2 === 0) gAxis.append("text").attr("x", left - 6).attr("y", top + i * c + c * 0.7).attr("text-anchor", "end").attr("font-size", 10).attr("fill", N.muted).text(w); });
      // months under the grid (month names only); the years are their own row, over the January 1 rules (v2.1)
      d3.utcMonths(new Date(days[0].date), new Date(days[days.length - 1].date)).forEach((m) => {
        const x = left + d3.utcMonday.count(t0, d3.utcMonday.ceil(m)) * c;
        gAxis.append("text").attr("class", "halo").attr("x", x).attr("y", top + 7 * c + 13).attr("font-size", 10).attr("fill", N.muted)
          .text(d3.utcFormat("%b")(m));
      });
      // a thin rule at each January 1, in the gap before the week that contains it, with the year above it
      d3.utcYears(d3.utcYear.ceil(new Date(days[0].date)), new Date(days[days.length - 1].date)).forEach((yr) => {
        const x = left + d3.utcMonday.count(t0, yr) * c - g / 2;
        // from the year label's height down through the grid (it shows in the gap between columns and above the grid)
        gAxis.append("line").attr("x1", x).attr("x2", x).attr("y1", top - 15).attr("y2", top + 7 * c - g + 3)
          .attr("stroke", N.yearRule).attr("stroke-width", 1);
        gAxis.append("text").attr("x", x + 3).attr("y", top - 5).attr("font-size", 10).attr("font-weight", 700).attr("fill", N.ink).text(yr.getUTCFullYear());
      });
      gAxis.append("g").attr("class", "wdavg");
      svg.node().__rowX = left + nWeeks * c + 6;
      svg.node().__rowY = (i) => top + i * c + c * 0.7;
    } else {
      const panels = 3;
      const per = Math.ceil(nWeeks / panels);
      const pw = (W - 8 * (panels - 1)) / panels;
      const c = Math.floor((pw - 34) / 7);
      pos = (d) => {
        const w = weekOf(d);
        const p = Math.floor(w / per);
        return { x: p * (pw + 8) + 34 + d.weekday * c, y: 16 + (w % per) * c, s: c - 1 };
      };
      H = 16 + per * c + 8;
      gAxis.selectAll("*").remove();
      for (let p = 0; p < panels; p++) {
        ["M", "T", "W", "T", "F", "S", "S"].forEach((w, i) => gAxis.append("text").attr("x", p * (pw + 8) + 34 + i * c + c / 2)
          .attr("y", 11).attr("text-anchor", "middle").attr("font-size", 9).attr("fill", N.muted).text(w));
      }
      d3.utcMonths(new Date(days[0].date), new Date(days[days.length - 1].date)).forEach((m) => {
        const w = d3.utcMonday.count(t0, d3.utcMonday.ceil(m));
        const p = Math.floor(w / per);
        gAxis.append("text").attr("x", p * (pw + 8) + 31).attr("y", 16 + (w % per) * c + c * 0.75).attr("text-anchor", "end")
          .attr("font-size", 9).attr("fill", N.muted).text(d3.utcFormat(m.getUTCMonth() === 0 ? "%b ’%y" : "%b")(m));
      });
    }
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    cells = gCells.selectAll("rect.day").data(days, (d) => d.date).join("rect")
      .attr("class", "day mark").attr("id", (d) => `ap-${d.date}`)
      .each(function (d) { const p = pos(d); d3.select(this).attr("x", p.x).attr("y", p.y).attr("width", p.s).attr("height", p.s); })
      .attr("rx", 1).style("cursor", "pointer");
    bindCells();
    paint(0);
  }

  // ------------------------------------------------------------------ painting
  function fillOf(d) {
    if (d.gap) return hatch;
    return SH[Math.max(0, binOf(value(d)))];
  }
  function outlineOf(d) {
    if (st.hover && st.hover.date === d.date) return N.ink;
    if (st.step === 2 && !st.touched) return (d.widest && d.widest.reach >= 100) ? N.ink : null;
    if (st.step === 3 && !st.touched) return d.events_no_sport > 0 ? N.ink : null;
    return null;
  }
  function opacityOf(d) {
    if (st.step < 0 && !st.filled) return 0;
    if (st.step === 1 && !st.touched) return d.weekday >= 5 ? 1 : 0.4;
    return 1;
  }
  function paint(dur = ms(300)) {
    cells.interrupt("paint").transition("paint").duration(dur)
      .attr("fill", fillOf).attr("opacity", opacityOf);
    cells.attr("stroke", (d) => outlineOf(d) || "none").attr("stroke-width", (d) => (outlineOf(d) ? (st.hover && st.hover.date === d.date ? 2 : 1) : 0));
    // gap squares get a thin border so the hatch reads as a square
    cells.filter((d) => d.gap && !outlineOf(d)).attr("stroke", N.hatch).attr("stroke-width", 0.5);
    drawLegend();
    drawNotes();
    drawSentence();
  }
  function drawLegend() {
    const bins = st.measure === "count" ? COUNT_BINS : REACH_BINS;
    legend.innerHTML = `<span>${st.measure === "count" ? "Scheduled events that day:" : "Widest event that day, countries:"}</span>` +
      bins.map((b, i) => `<span><i class="swatch" style="background:${SH[i]}"></i>${b.label}</span>`).join("") +
      `<span><i class="swatch hatched" style="border:1px solid ${N.hatch}"></i>gap in the data</span>`;
    sub.textContent = st.measure === "count"
      ? "Each square is one day; the darker, the more scheduled events trended in 15 or more countries that day."
      : "Each square is one day; the darker, the more countries the day's widest scheduled event reached.";
  }
  function drawNotes() {
    gNotes.selectAll("*").remove();
    gLeaders.selectAll("*").remove();
    // weekday averages at the end of each row (desktop, step 2 and later)
    if (!phone && st.step >= 1) {
      const rx = svg.node().__rowX, ry = svg.node().__rowY;
      const avg = st.measure === "count" ? S.mean_events_by_weekday : S.mean_widest_reach_by_weekday;
      const showAvg = st.filter === "all";
      if (showAvg) WD.forEach((w, i) => gNotes.append("text").attr("x", rx).attr("y", ry(i)).attr("font-size", 10)
        .attr("font-weight", i >= 5 ? 700 : 400).attr("fill", N.ink).text(Math.round(avg[i])));
      if (showAvg) gNotes.append("text").attr("x", rx).attr("y", ry(0) - 13).attr("font-size", 9).attr("fill", N.muted).text("per day, avg");
    }
    if (st.step >= 3 || st.unlocked) {
      // labels in the margin above the calendar; the leader (white, 1.5 px, with a 0.5 px grey edge so it shows on
      // pale and hatched tiles) runs over the tiles straight down to the day's center (v2.1; phones: no labels)
      if (!phone) days.filter((d) => LABELLED[d.date]).forEach((d) => {
        const p = pos(d);
        const lx = p.x + p.s / 2, y2 = p.y + p.s / 2;
        const below = LABEL_BELOW.has(d.date);
        const gridBottom = svg.node().__rowY(6) + 10; // under the Sunday row
        const y1 = below ? gridBottom + 16 : 16, ty = below ? gridBottom + 27 : 12; // below: past the month labels
        gLeaders.append("line").attr("x1", lx).attr("x2", lx).attr("y1", y1).attr("y2", below ? y2 - 0.5 : y2 + 0.5).attr("stroke", N.muted).attr("stroke-width", 2.5);
        gLeaders.append("line").attr("x1", lx).attr("x2", lx).attr("y1", below ? y1 - 0.5 : y1 + 0.5).attr("y2", y2).attr("stroke", N.paper).attr("stroke-width", 1.5);
        // a month label the leader would cross (Mar 2026 for the Oscars) moves left so the line clears its text
        if (below) gAxis.selectAll("text").each(function () {
          const b = this.getBBox();
          if (b.y > p.y && b.x < lx + 4 && b.x + b.width > lx - 4) d3.select(this).attr("x", +this.getAttribute("x") - (b.x + b.width - (lx - 4)));
        });
        gNotes.append("text").attr("x", lx).attr("y", ty).attr("text-anchor", "middle")
          .attr("font-size", 10).attr("font-weight", 700).attr("fill", N.ink).text(LABELLED[d.date]);
      });
    }
  }
  function drawSentence() {
    if (!st.touched) {
      sentence.textContent = st.step === 2 ? "Outlined: days whose widest scheduled event reached 100 countries or more."
        : st.step === 3 ? `Outlined: the ${S.days_with_event.no_sport} days with a scheduled event outside sport in 15 or more countries.` : "";
      return;
    }
    const n = S.days_with_event[st.filter];
    const med = S.median_events[st.filter] || "none";
    const lead = { all: "With everything", no_football: "Without football", no_sport: "Without any sport" }[st.filter];
    sentence.textContent = `${lead}: ${n} of ${S.full_days} days had a scheduled event in 15 or more countries; a typical day had ${med}.`;
  }

  // ------------------------------------------------------------------ hover, tap, keyboard
  const fmt = d3.utcFormat("%B %-d, %Y");
  function html(d) {
    const head = `<div class="tt-title">${WD_LONG[d.weekday]}, ${fmt(new Date(d.date))}</div>`;
    if (d.gap) return `${head}<div class="tt-muted">Google's collection had a gap this day, so counts are lower.</div>${d.events ? `<div>${d.events} events</div>` : ""}`;
    const n = d[evKey[st.filter]];
    const w = d[wKey[st.filter]];
    const lab = { all: "scheduled events", no_football: "scheduled events without football", no_sport: "scheduled events outside sport" }[st.filter];
    return `${head}<div>${n} ${lab} in 15+ countries</div>` +
      (w ? `<div>Widest: <b>${w.event}</b>, ${w.reach} countries</div>` : "") +
      (st.filter === "all" && d.searches && d.searches.length ? `<div class="tt-muted">Searched as ${d.searches.map((q) => `“${q}”`).join(", ")}</div>` : "");
  }
  function setHover(d, ev, el) {
    st.hover = d;
    paint(0);
    if (d) tip.show(html(d), ev, el); else tip.hide();
  }
  function bindCells() {
    cells.on("pointerenter", (ev, d) => { if (ev.pointerType !== "touch") setHover(d, ev); })
      .on("pointermove", (ev) => { if (ev.pointerType !== "touch") tip.move(ev); })
      .on("pointerleave", (ev) => { if (ev.pointerType !== "touch" && !tip.pinned) setHover(null); })
      .on("click", (ev, d) => { ev.stopPropagation(); setHover(d, ev, ev.currentTarget); });
  }
  keyNav(svg.node(), {
    items: () => days.map((d) => ({ d, el: document.getElementById(`ap-${d.date}`) })),
    onFocus: ({ d, el }) => setHover(d, null, el),
    onEnter: ({ d, el }) => tip.pin(html(d), el),
    onEscape: () => { tip.hide(true); setHover(null); },
    onBlur: () => { if (!tip.pinned) setHover(null); },
  });
  onEscape(() => { if (st.hover) setHover(null); });

  // ------------------------------------------------------------------ controls (unlock after step 4)
  const btns = root.querySelectorAll(".ap-controls button");
  function unlock() {
    if (st.unlocked) return;
    st.unlocked = true;
    btns.forEach((b) => { b.disabled = false; });
    paint();
  }
  root.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => {
    st.touched = true;
    st.filter = b.dataset.f;
    root.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint(ms(600));
    announce(sentence.textContent);
  }));
  root.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => {
    st.touched = true;
    st.measure = b.dataset.m;
    root.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint(ms(600));
  }));
  function setMeasure(m) {
    st.measure = m;
    root.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === m)));
  }

  // ------------------------------------------------------------------ steps
  function fillIn() {
    st.filled = true;
    if (reducedMotion()) { paint(0); return; }
    cells.attr("opacity", 0).interrupt("paint").transition("paint").delay((d) => (weekOf(d) / nWeeks) * 1200).duration(200)
      .attr("fill", fillOf).attr("opacity", opacityOf);
  }
  // the sticky calendar covers the top of the screen: steps follow its bottom edge (scrolly "cover", recomputed on
  // every sync, so resizes and the calendar growing are followed). The first card is current once fully visible, each
  // later one as soon as the previous card reaches the calendar; cards are 40 px apart, so the next one is fully
  // visible by then. Phones (the cards go over the chart): the usual line at the middle of the screen.
  const graphicEl = scrollyEl.querySelector(".graphic");
  const phoneNow = () => window.matchMedia("(max-width: 699px)").matches;
  const coverEdge = () => graphicEl.getBoundingClientRect().bottom;
  // the cards pin 24 px under the calendar's stuck height (sticky at top 0), kept in a CSS variable for the CSS rule
  const pinAt = () => graphicEl.offsetHeight + 24;
  const setPin = () => scrollyEl.style.setProperty("--appt-pin", `${pinAt()}px`);
  new ResizeObserver(setPin).observe(graphicEl);
  setPin();
  scrolly(scrollyEl, (i, dir, { animate }) => {
    if (i < 0 && !st.filled) return; // before the first step: the calendar is still empty
    st.step = Math.max(0, i);
    if (!st.touched) setMeasure(st.step >= 2 ? "reach" : "count");
    if (i === 3) unlock(); // the last step, or past it
    if (!st.filled) {
      if (animate && i === 0) { fillIn(); drawNotes(); drawLegend(); drawSentence(); return; }
      st.filled = true;
    }
    paint(animate ? ms(i === 2 ? 600 : 300) : 0);
  }, { offset: () => (phoneNow() ? window.innerHeight * 0.5 : coverEdge() + 40), cover: phoneNow() ? null : coverEdge,
    stick: phoneNow() ? null : pinAt });

  // ------------------------------------------------------------------ after: Show the data · Methodology
  after.innerHTML = "";
  after.classList.add("m-wide"); // the Methodology panel opens at the full chart width
  showTheData(after, {
    methodology: "appointments",
    caption: `Scheduled events in 15 or more countries, per UTC day (${days.length} days; gap days flagged)`,
    columns: [
      { key: "date", label: "Date" },
      { key: "weekday", label: "Weekday", format: (v) => WD[v] },
      { key: "events", label: "Events", num: true },
      { key: "events_no_football", label: "Without football", num: true },
      { key: "events_no_sport", label: "Without any sport", num: true },
      { key: "widest", label: "Widest event", format: (v) => (v ? v.event : "") },
      { key: "widest", label: "Its reach", num: true, format: (v) => (v ? v.reach : ""), sortValue: (r) => (r.widest ? r.widest.reach : -1) },
      { key: "gap", label: "Gap day", format: (v) => (v ? "yes" : "") },
    ],
    rows: days,
  });

  render();
  if (reducedMotion()) { st.filled = true; paint(0); }
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(render, 150); }).observe(cal);
}

// ==================================================================== guess first, then three groups on one axis
// (docs/SPEC.md, Appointments v2): the widest football match anchors the question; the reader guesses the Oscars 2026;
// the reveal shows the 5 widest of Football, Other sport and Everything else (the Oscars as a 6th bar, after a gap).
export function mountCompare(root, data) {
  const P = pubu();
  const N = neutral();
  const anchor = data.anchor, q = data.question;
  const all = data.groups;
  const fmtDate = (s) => d3.utcFormat("%B %-d, %Y")(new Date(s));
  const name = anchor.event.match(/^(.*) \((.*)\)$/); // "Club World Cup final (Chelsea vs PSG)"
  const anchorText = name ? `the ${name[1]} (${name[2]}, ${fmtDate(anchor.date)})` : `${anchor.event} (${fmtDate(anchor.date)})`;
  let guess = null;

  root.innerHTML = `
    <p class="chart-title">Countries reached by scheduled events</p>
    <p class="ap-q">The most-searched football match, ${anchorText}, trended in ${anchor.reach} countries. <b>How many searched the ${q.event}?</b></p>
    <div class="cmp-svg"></div>
    <div class="controls"><button type="button" class="cmp-reveal">Reveal</button><button type="button" class="linkish cmp-skip">Skip</button></div>
    <p class="result cmp-text" aria-live="polite"></p>
    <div class="cmp-data"></div>`;
  const wrap = root.querySelector(".cmp-svg");
  const svg = d3.select(wrap).append("svg").attr("role", "img");
  let W, x, revealed = false;
  const scale = () => {
    W = wrap.clientWidth || 640;
    const L = Math.min(230, W * 0.4);
    x = d3.scaleLinear([0, 125], [L, W - 46]);
    return L;
  };
  const axis = () => svg.append("g").attr("transform", "translate(0,14)").call(d3.axisTop(x).tickValues([0, 25, 50, 75, 100, 125]).tickSize(0))
    .call((g) => g.select(".domain").remove()).call((g) => g.selectAll("text").attr("fill", N.faint).attr("font-size", 10));

  function drawGuess() {
    const L = scale();
    const H = 92;
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H)
      .attr("aria-label", `${anchor.event}: ${anchor.reach} countries. Your guess for the ${q.event}: ${guess == null ? "not set" : guess}.`);
    svg.selectAll("*").remove();
    axis();
    const row = (y, label, v, color) => {
      svg.append("text").attr("x", L - 8).attr("y", y + 11).attr("text-anchor", "end").attr("font-size", 12)
        .attr("font-weight", 700).attr("fill", N.ink).text(label);
      svg.append("rect").attr("x", x(0)).attr("y", y).attr("width", x(125) - x(0)).attr("height", 14).attr("fill", N.gap);
      if (v != null) {
        svg.append("rect").attr("x", x(0)).attr("y", y).attr("width", x(v) - x(0)).attr("height", 14).attr("fill", color);
        svg.append("text").attr("x", x(v) + 6).attr("y", y + 11).attr("font-size", 12).attr("font-weight", 700).attr("fill", N.ink).text(v);
      }
    };
    row(24, anchor.event, anchor.reach, P[6]);
    row(50, q.event, guess, P[3]);
    const hx = x(guess == null ? 60 : guess);
    const handle = svg.append("circle").attr("class", "cmp-handle").attr("cx", hx).attr("cy", 57).attr("r", 9)
      .attr("fill", N.ink).attr("stroke", N.paper).attr("stroke-width", 2).style("cursor", "ew-resize")
      .attr("tabindex", 0).attr("role", "slider").attr("aria-label", `Your guess for the ${q.event}, in countries`)
      .attr("aria-valuemin", 0).attr("aria-valuemax", 125).attr("aria-valuenow", guess ?? 60);
    svg.append("text").attr("class", "prompt").attr("x", x(0)).attr("y", 88).attr("font-size", 13).attr("fill", N.muted)
      .text(guess == null ? "Drag the dot, or use the arrow keys, to guess →" : `your guess: ${guess}`);
    const setG = (v) => { guess = Math.max(0, Math.min(125, Math.round(v))); drawGuess(); svg.select(".cmp-handle").node().focus(); };
    svg.call(d3.drag().on("start drag", (ev) => { if (!revealed) { guess = Math.max(0, Math.min(125, Math.round(x.invert(ev.x)))); drawGuess(); } }));
    handle.on("keydown", (ev) => {
      if (revealed) return;
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key];
      if (step) { ev.preventDefault(); setG((guess ?? 60) + step); }
    });
  }

  function reveal(skip) {
    if (revealed) return;
    revealed = true;
    if (skip) guess = null;
    root.querySelector(".cmp-reveal").disabled = true;
    root.querySelector(".cmp-skip").disabled = true;
    drawBars();
    const [fb, os, ee] = all;
    const lo = Math.min(...fb.items.map((e) => e.reach)), hi = Math.max(...fb.items.map((e) => e.reach));
    const maxOf = (g) => Math.max(...g.items.filter((e) => !e.extra).map((e) => e.reach));
    root.querySelector(".cmp-text").textContent =
      `The ${q.event} reached ${q.reach} countries.${guess != null ? ` You guessed ${guess}.` : ""} Football leads the appointments: its five widest matches reached ${lo === hi ? hi : `${lo} to ${hi}`} countries, more than any other sport (${maxOf(os)} at most) or anything else (${maxOf(ee)} at most).`;
  }

  function drawBars() {
    const L = scale();
    const rowH = 18;
    let y = 26;
    const rows = [];
    all.forEach((g) => {
      rows.push({ head: g.label, y });
      y += 20;
      g.items.forEach((e) => { if (e.extra) y += 8; rows.push({ e, y }); y += rowH; }); // the Oscars: after a small gap
      y += 12;
    });
    const H = y + 4;
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H)
      .attr("aria-label", `Countries reached by scheduled events, the five widest of each group. ${all.map((g) => `${g.label}: ${g.items.filter((e) => !e.extra).map((e) => `${e.event} ${e.reach}`).join(", ")}`).join(". ")}. ${q.event}: ${q.reach}${guess != null ? `; your guess ${guess}` : ""}.`);
    svg.selectAll("*").remove();
    axis();
    rows.forEach((r) => {
      if (r.head) {
        svg.append("text").attr("x", L - 8).attr("y", r.y + 12).attr("text-anchor", "end").attr("font-size", 12).attr("font-weight", 700).attr("fill", N.ink).text(r.head);
        return;
      }
      const hl = (r.e.event === anchor.event && r.e.date === anchor.date) || r.e.event === q.event;
      svg.append("text").attr("x", L - 8).attr("y", r.y + 11).attr("text-anchor", "end").attr("font-size", 11)
        .attr("font-weight", hl ? 700 : 400).attr("fill", N.ink).text(r.e.event);
      svg.append("rect").attr("x", x(0)).attr("y", r.y + 2).attr("height", 12).attr("fill", hl ? P[6] : P[3])
        .attr("width", 0).transition().duration(ms(600)).ease(d3.easeCubicInOut).attr("width", x(r.e.reach) - x(0));
      svg.append("text").attr("x", x(r.e.reach) + 5).attr("y", r.y + 12).attr("font-size", 11).attr("font-weight", hl ? 700 : 400)
        .attr("fill", N.ink).text(r.e.reach);
    });
    if (guess != null) {
      const qr = rows.find((r) => r.e && r.e.event === q.event);
      svg.append("line").attr("x1", x(guess)).attr("x2", x(guess)).attr("y1", qr.y - 2).attr("y2", qr.y + 18).attr("stroke", N.ink).attr("stroke-width", 2);
      svg.append("text").attr("class", "halo").attr("x", x(guess) + 4).attr("y", qr.y - 3).attr("font-size", 10).attr("fill", N.ink).text(`your guess: ${guess}`);
    }
  }

  root.querySelector(".cmp-reveal").addEventListener("click", () => reveal(false));
  root.querySelector(".cmp-skip").addEventListener("click", () => reveal(true));
  showTheData(root.querySelector(".cmp-data"), {
    methodology: "compare",
    caption: "Countries reached by scheduled events: the five widest football matches, other sport and everything else, plus the Oscars 2026",
    columns: [{ key: "group", label: "Group" }, { key: "event", label: "Event" }, { key: "date", label: "Date" },
      { key: "reach", label: "Countries", num: true }],
    rows: all.flatMap((g) => g.items.map((e) => ({ group: g.label + (e.extra ? " (outside the top 5)" : ""), ...e }))),
  });
  drawGuess();
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => (revealed ? drawBars() : drawGuess()), 150); }).observe(wrap);
}

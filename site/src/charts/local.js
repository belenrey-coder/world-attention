// Chapter 1 · Most searches stay local (docs/SPEC.md, Chapter 1).
// Guess first; then real searches rain down (step 1) and settle into three piles whose heights are proportional
// to the share of topics that reached 1, 2 to 14, or 15+ countries (step 2).
import * as d3 from "d3";
import { scrolly } from "../lib/scrolly.js";
import { createTooltip } from "../lib/tooltip.js";
import { methodologyToggle } from "../lib/table.js";
import { ms, reducedMotion, onMotionChange, onEscape } from "../lib/a11y.js";
import { pubu, neutral } from "../lib/colors.js";

const FONT = 10;
const LINE = 13;
const RAIN_ROW = 20;   // rain rows: at least this far apart (font 10 px)
const RAIN_GAP = 18;   // smallest horizontal gap between two falling words
const RAIN_FALL = 140; // every word falls the same distance
const RAIN_MS = 2000;  // the rain's delay bands, bottom row first

export function mountLocal(root, data) {
  const P = pubu();
  const N = neutral();
  const WORD = "#BCC4CF"; // pile words: neutral grey (spec)
  const PILE_COLOR = { "1": P[3], "2-14": P[5], "15+": P[6] }; // how many countries: PuBu, light → dark
  const piles = data.piles;
  const shown = (p) => p.estimate.display; // the pile's number as printed (best estimate)
  const sh = (p) => p.estimate.share;
  const scrollyEl = document.getElementById("local-scrolly");
  const after = document.getElementById("local-after");

  // ------------------------------------------------------------------ guess first: five bands
  const est = piles[0].estimate; // best estimate and range (docs/PILES_INTERVALS.md, part 4)
  const pct = (v) => `${Math.round(v * 100)}%`;
  const BANDS = [
    { label: "Less than half", lo: 0, hi: 0.5 },
    { label: "50–70%", lo: 0.5, hi: 0.7 },
    { label: "70–80%", lo: 0.7, hi: 0.8 },
    { label: "80–90%", lo: 0.8, hi: 0.9 },
    { label: "More than 90%", lo: 0.9, hi: 1.01 },
  ];
  const right = BANDS.findIndex((bd) => est.share >= bd.lo && est.share < bd.hi);
  const guessEl = document.getElementById("local-guess");
  guessEl.innerHTML = `
    <div class="guess">
      <p class="chart-title" id="lg-q">What share of trending topics do you think never left their own country?</p>
      <div class="controls lg-bands" role="group" aria-labelledby="lg-q">
        ${BANDS.map((bd, i) => `<button type="button" class="lg-band" data-i="${i}" aria-pressed="false">${bd.label}</button>`).join("")}
        <button type="button" class="lg-skip linkish">Skip</button>
      </div>
      <p class="result lg-text" aria-live="polite"></p>
    </div>`;
  const bandBtns = [...guessEl.querySelectorAll(".lg-band")];
  function reveal(i) {
    bandBtns.forEach((btn, j) => {
      btn.disabled = true;
      btn.setAttribute("aria-pressed", String(j === i));
      btn.classList.toggle("is-chosen", j === i);
      btn.classList.toggle("is-right", j === right);
      if (j === right) btn.setAttribute("aria-label", `${BANDS[j].label}, the right answer`);
    });
    guessEl.querySelector(".lg-skip").disabled = true;
    const fact = `about ${pct(est.share)} of topics trended in only one country, between ${pct(est.low)} and ${pct(est.high)}.`;
    const cap = fact[0].toUpperCase() + fact.slice(1);
    guessEl.querySelector(".lg-text").textContent =
      i == null ? cap : i === right ? `Yes: ${fact}` : `You guessed ${BANDS[i].label.replace(/^L/, "l").replace(/^M/, "m")}. ${cap}`;
  }
  bandBtns.forEach((btn, i) => btn.addEventListener("click", () => reveal(i)));
  guessEl.querySelector(".lg-skip").addEventListener("click", () => reveal(null));

  // ------------------------------------------------------------------ piles chart
  root.innerHTML = `<p class="chart-title">Trending topics by number of countries reached, Nov. 2024–May 2026</p><div class="lp-svg"></div>`;
  const svgWrap = root.querySelector(".lp-svg");
  const svg = d3.select(svgWrap).append("svg").attr("role", "img")
    .attr("aria-label", `${data.takeaway} Three piles of real searches: ${piles.map((p) => `${shown(p)} ${p.label}`).join(", ")}.`);
  const gLabels = svg.append("g").attr("class", "lp-labels");
  const gWords = svg.append("g").attr("class", "lp-words");
  const tip = createTooltip(root);

  let stage = -1; // -1 empty, 0 rain, 1 settled
  let focusWord = null;
  let laid = [];

  function layout() {
    const W = svgWrap.clientWidth || 720;
    const vh = window.innerHeight;
    const phone = W < 560;
    const gap = phone ? 0 : 24;
    const colW = phone ? W : (W - 2 * gap) / 3;
    const maxH = phone ? Math.min(260, vh * 0.32) : Math.min(470, vh * 0.58);
    // room above the local pile for its range band (its top, at the high end, sits above the pile) and the band label
    const e0 = piles[0].estimate;
    const pad = e0.high != null ? Math.ceil(((e0.high - e0.share) / e0.share) * maxH) + 18 : 0;
    const labelH = (phone ? 96 : 166) + pad;
    // heights proportional to share; the smallest pile is drawn at least one line tall (noted in the source)
    const hs = piles.map((p) => Math.max(LINE, (sh(p) / sh(piles[0])) * maxH));
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `${FONT}px "Libre Franklin", sans-serif`;
    const words = phone ? subsetForPhone(data.words) : data.words;
    const out = [];
    let H = 0;
    const boxes = [];
    piles.forEach((p, i) => {
      const x0 = phone ? 0 : i * (colW + gap);
      const yBase = phone ? (boxes.length ? boxes[i - 1].yBase + labelH + hs[i] + 20 : labelH + hs[0]) : labelH + maxH;
      const top = yBase - hs[i];
      boxes.push({ p, x0, top, yBase, w: colW, h: hs[i], scale: maxH / sh(piles[0]) });
      // flow words line by line from the bottom of the pile up
      const list = words.filter((w) => w.pile === p.group && !w.named);
      let line = 0, cx = 0;
      for (const w of list) {
        const tw = ctx.measureText(w.text).width;
        if (cx + tw > colW && cx > 0) { line += 1; cx = 0; }
        const y = yBase - line * LINE - 3;
        if (y - FONT < top - 1) break;
        out.push({ w, x: x0 + cx, y, pile: i });
        cx += tw + 7;
      }
      H = Math.max(H, yBase + 8);
    });
    rainSpots(out, W, H, ctx);
    return { W, H, boxes, words: out, phone, pad };
  }
  // Rain: every word gets its own spot, so no two words ever overlap, standing or falling. Words are packed into
  // rows (at least RAIN_ROW apart) with random gaps and a small vertical jitter; each falls the same distance on the
  // same easing, and rows fall from the bottom up in delay bands that do not overlap, so a word is always above
  // every word of the row below it. The random gaps spread each row over the full width.
  function rainSpots(list, W, H, ctx) {
    const rnd = d3.randomLcg(42);
    const rows = Math.max(1, Math.floor((H - 24) / RAIN_ROW));
    const order = d3.shuffle(list.slice(), rnd);
    order.forEach((d) => { d.tw = ctx.measureText(d.w.text).width; });
    const perRow = Math.max(1, Math.ceil(order.length / rows));
    const used = Math.min(rows, Math.ceil(order.length / perRow));
    const pitch = (H - 24) / used;
    let i = 0;
    for (let r = 0; r < used; r++) {
      const row = order.slice(i, i + perRow); i += perRow;
      const free = Math.max(0, W - d3.sum(row, (d) => d.tw) - RAIN_GAP * (row.length - 1));
      const shares = row.map(() => 0.4 + rnd()).concat([0.4 + rnd()]); // free width: one share before each word, one at the end
      const sum = d3.sum(shares);
      let x = 0;
      row.forEach((d, j) => {
        x += (shares[j] / sum) * free;
        d.rx = x; x += d.tw + RAIN_GAP;
        d.ry = 18 + (r + 0.5) * pitch + (rnd() - 0.5) * Math.max(0, pitch - LINE);
        d.row = r;
      });
    }
    const band = RAIN_MS / used;
    list.forEach((d) => { d.delay = (used - 1 - d.row) * band + rnd() * band * 0.9; });
  }
  function subsetForPhone(all) {
    const cap = { "1": 150, "2-14": 40, "15+": 16 };
    const n = {};
    return all.filter((w) => { n[w.pile] = (n[w.pile] || 0) + 1; return n[w.pile] <= cap[w.pile]; });
  }

  let L;
  function render() {
    L = layout();
    svg.attr("viewBox", `0 0 ${L.W} ${L.H}`).attr("width", L.W).attr("height", L.H);
    laid = L.words;

    // labels per pile
    gLabels.selectAll("g.pl").data(L.boxes).join((en) => {
      const g = en.append("g").attr("class", "pl");
      g.append("rect").attr("class", "range");
      g.append("text").attr("class", "range-lab");
      g.append("line").attr("class", "rule");
      g.append("text").attr("class", "num");
      g.append("text").attr("class", "lab");
      [0, 1].forEach((j) => { g.append("text").attr("class", `exn${j}`); g.append("text").attr("class", `exd${j}`); });
      return g;
    }).each(function (b) {
      const g = d3.select(this);
      const col = PILE_COLOR[b.p.group];
      const y = b.top - (L.phone ? 96 : 166) - (b.p.group === "1" ? L.pad : 0);
      const named = data.words.filter((w) => w.pile === b.p.group && w.named);
      // the local pile's range (81% to 86%): a light band behind the top of the pile
      const e = b.p.estimate;
      const has = e.low != null && e.high != null;
      const rTop = b.yBase - (has ? e.high : 0) * b.scale, rBot = b.yBase - (has ? e.low : 0) * b.scale;
      g.select(".range").attr("x", b.x0).attr("y", rTop).attr("width", has ? b.w : 0).attr("height", Math.max(0, rBot - rTop))
        .attr("fill", col).attr("opacity", has ? 0.22 : 0);
      g.select(".range-lab").attr("x", b.x0 + b.w).attr("y", rTop - 4).attr("text-anchor", "end").attr("font-size", 11)
        .attr("fill", N.muted).text(has ? `range ${Math.round(e.low * 100)}–${Math.round(e.high * 100)}%` : "");
      g.select(".rule").attr("x1", b.x0).attr("x2", b.x0 + Math.min(b.w, 220)).attr("y1", y).attr("y2", y)
        .attr("stroke", col).attr("stroke-width", 3);
      g.select(".num").attr("x", b.x0).attr("y", y + (L.phone ? 34 : 50)).style("font-family", "var(--serif)")
        .attr("font-size", L.phone ? 32 : 50).style("font-weight", 700).attr("fill", col)
        .html(() => { const m = shown(b.p).match(/^(\D*?)\s*([\d.]+%)$/); // "about" / "less than" smaller, the number full size
          return m && m[1] ? `<tspan font-size="0.5em">${esc(m[1])} </tspan>${m[2]}` : esc(shown(b.p)); });
      g.select(".lab").attr("x", b.x0).attr("y", y + (L.phone ? 52 : 72)).attr("font-size", 13).attr("font-weight", 700)
        .attr("fill", N.ink).text(b.p.label);
      // two named examples, each on two short lines: name · countries, then what it is
      // phones: one example per pile, on one line
      g.selectAll("[class^=exn], [class^=exd]").text("");
      named.slice(0, L.phone ? 1 : 2).forEach((w, j) => {
        const y0 = y + (L.phone ? 82 : 106) + j * 30;
        const where = b.p.group === "1" ? (w.country_names[0] || "") : `${w.countries} countries`;
        g.select(`.exn${j}`).attr("x", b.x0).attr("y", y0).attr("font-size", 12).attr("fill", N.ink)
          .html(`<tspan font-weight="700">${esc(w.label || w.translation || w.text)}</tspan><tspan fill="${N.muted}"> · ${esc(where)}</tspan>`);
        g.select(`.exd${j}`).attr("x", b.x0).attr("y", y0 + 14).attr("font-size", 12).attr("fill", N.muted)
          .text(L.phone ? "" : w.note || "");
      });
    });

    const sel = gWords.selectAll("text.w").data(laid, (d) => d.w.text + d.pile).join("text")
      .attr("class", "w mark").attr("font-size", FONT)
      .attr("id", (d, i) => `lw-${i}`)
      .text((d) => d.w.text)
      .style("cursor", "pointer");
    bind(sel);
    applyStage(0);
  }
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  const wordFill = () => WORD; // every pile word the same grey; the examples are only in the labels
  const wordOpacity = () => (stage < 0 ? 0 : 1);
  function applyStage(dur) {
    const words = gWords.selectAll("text.w");
    if (stage <= 0) {
      gLabels.transition().duration(dur ? ms(300) : 0).attr("opacity", 0);
    }
    if (stage < 0) {
      words.interrupt().attr("x", (d) => d.rx).attr("y", (d) => d.ry - RAIN_FALL).attr("opacity", 0);
      return;
    }
    if (stage === 0) {
      words.interrupt();
      if (dur && !reducedMotion()) {
        words.attr("x", (d) => d.rx).attr("y", (d) => d.ry - RAIN_FALL).attr("opacity", 0)
          .transition().delay((d) => d.delay).duration(1000).ease(d3.easeQuadOut)
          .attr("y", (d) => d.ry).attr("opacity", 1);
      } else {
        words.attr("x", (d) => d.rx).attr("y", (d) => d.ry).attr("opacity", 1);
      }
      words.attr("fill", WORD);
      return;
    }
    // settled
    words.interrupt();
    const t = dur && !reducedMotion() ? 800 : 0;
    words.transition().duration(t).ease(d3.easeCubicInOut)
      .attr("x", (d) => d.x).attr("y", (d) => d.y).attr("opacity", wordOpacity).attr("fill", wordFill);
    gLabels.transition().delay(t ? t + 300 : 0).duration(t ? 300 : 0).attr("opacity", 1);
    replay.hidden = reducedMotion();
  }
  function recolor() {
    gWords.selectAll("text.w").transition().duration(ms(300)).attr("fill", wordFill).attr("opacity", wordOpacity)
      .attr("stroke", (d) => (d === focusWord ? N.ink : "none")).attr("stroke-width", 0.6);
  }

  // ------------------------------------------------------------------ tooltip, tap, keyboard
  function html(d) {
    // two lines only: the search, then how many countries it reached
    const w = d.w;
    return `<div class="tt-title">${esc(w.text)}</div><div>Trended in ${w.countries} ${w.countries === 1 ? "country" : "countries"}</div>`;
  }
  function bind(sel) {
    sel.on("pointerenter", (ev, d) => { if (ev.pointerType !== "touch" && stage >= 0) tip.show(html(d), ev); })
      .on("pointermove", (ev) => { if (ev.pointerType !== "touch") tip.move(ev); })
      .on("pointerleave", (ev) => { if (ev.pointerType !== "touch") tip.hide(); })
      .on("click", (ev, d) => { ev.stopPropagation(); if (stage >= 0) tip.show(html(d), ev, ev.currentTarget); });
  }
  // keyboard: Tab to each pile; arrows step through its words; Enter opens the tooltip
  const keyLayer = d3.select(root).append("div").attr("class", "lp-keys sr-focus");
  function keyButtons() {
    keyLayer.selectAll("button").data(piles).join("button").attr("type", "button")
      .attr("class", "lp-key").text((p) => `${shown(p)} pile: ${p.label}. Arrow keys step through its words.`)
      .on("keydown", function (ev, p) {
        const list = laid.filter((d) => d.w.pile === p.group);
        if (!list.length) return;
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
        let i = list.indexOf(focusWord);
        if (step) {
          ev.preventDefault();
          i = i < 0 ? 0 : Math.max(0, Math.min(list.length - 1, i + step));
          focusWord = list[i];
          recolor();
          const el = gWords.selectAll("text.w").filter((d) => d === focusWord).node();
          tip.show(html(focusWord), null, el);
        } else if (ev.key === "Enter" && focusWord) {
          ev.preventDefault();
          const el = gWords.selectAll("text.w").filter((d) => d === focusWord).node();
          tip.pin(html(focusWord), el);
        }
      })
      .on("blur", () => { if (!tip.pinned) { focusWord = null; tip.hide(); recolor(); } });
  }
  onEscape(() => { focusWord = null; recolor(); });

  // ------------------------------------------------------------------ after the chart: Replay · Methodology
  // one row aligned with the piles (the graphic column); the Methodology panel opens at the full stage width
  after.classList.add("lp-after");
  after.innerHTML = `<div class="lp-controls"><button type="button" class="lp-replay">↻ Replay the rain</button></div>`;
  const ctlRow = after.querySelector(".lp-controls");
  const replay = after.querySelector(".lp-replay");
  replay.hidden = true;
  replay.addEventListener("click", () => {
    stage = 0; applyStage(1);
    setTimeout(() => { stage = 1; applyStage(1); }, RAIN_MS + 1200);
  });
  methodologyToggle(after, "local", ctlRow);
  const indent = () => {
    const g = scrollyEl.querySelector(".graphic").getBoundingClientRect().left - after.getBoundingClientRect().left;
    after.style.setProperty("--lp-indent", `${Math.max(0, Math.round(g))}px`);
  };
  new ResizeObserver(indent).observe(scrollyEl);
  indent();

  // ------------------------------------------------------------------ steps
  render();
  keyButtons();
  stage = reducedMotion() ? 1 : -1;
  applyStage(0);
  scrolly(scrollyEl, (i, dir, { animate }) => {
    if (reducedMotion()) { stage = i < 0 ? -1 : 1; applyStage(0); return; }
    stage = i;
    applyStage(animate ? 1 : 0);
  });
  onMotionChange((red) => { if (red) { stage = 1; applyStage(0); } replay.hidden = red || stage < 1; });
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const s = stage; render(); stage = s; applyStage(0); }, 150); }).observe(svgWrap);
}

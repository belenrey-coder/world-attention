// Your turn v2 (docs/SPEC.md, "Your turn v2: your country's four moments", trial): every hour of the 18 months on a
// map colored by the kind of shared moment each country is in (frames loaded per month on demand), an hour slider,
// Play and a date picker; the country card lists its own Shock, Appointment, Wave and Ritual, and clicking one jumps
// the map to that day and the country's peak hour, with the country outlined.
import * as d3 from "d3";
import { worldLand, bindTerritoryTips } from "../lib/world.js";
import { onEnterView } from "../lib/scrolly.js";
import { createTooltip } from "../lib/tooltip.js";
import { showTheData } from "../lib/table.js";
import { ms, reducedMotion, liveRegion, onEscape } from "../lib/a11y.js";
import { gnbu, neutral, hatchPattern } from "../lib/colors.js";
import { loadData } from "../lib/data.js";

const fmtDay = d3.utcFormat("%A, %B %-d, %Y");
const fmtDate = d3.utcFormat("%b. %-d, %Y");
// country names read with "the" in a sentence ("What the United States searched")
const THE = new Set(["United States", "United Kingdom", "Netherlands", "Philippines", "United Arab Emirates", "Dominican Republic"]);
const theName = (n) => (THE.has(n) ? `the ${n}` : n);
const fmtMonth = d3.utcFormat("%B %Y");
const pct = (v) => `${Math.round(v * 100)}%`;
const clock = (h) => (h === 0 ? "midnight" : h === 12 ? "noon" : `${h % 12} ${h < 12 ? "a.m." : "p.m."}`);
const KIND = { s: "Shock", a: "Appointment", w: "Wave", r: "Ritual", o: "Shared, not one of the four kinds", n: "Its own search" };

export async function mountYourTurn(rootEl, daysData) {
  const G = gnbu();
  const N = neutral();
  const COLOR = { s: G.deep, a: G.sky, w: G.teal, r: G.green, o: N.own, n: N.own, "-": N.nodata };
  const [world, cl, wIndex] = await Promise.all([worldLand(), loadData("countries.json"), loadData("wrapped/index.json")]);
  const isoById = new Map(cl.countries.map((c) => [c.id, c.iso2]));
  const tzOf = new Map(cl.countries.map((c) => [c.iso2, c.tz]));
  const nameOf = new Map(cl.countries.map((c) => [c.iso2, c.name]));
  const land = world; // shared land (lib/world.js)
  const days = daysData.days;
  const dayIdx = new Map(days.map((d, i) => [d.date, i]));
  const main = document.getElementById("yt-main");
  const cardEl = document.getElementById("yt-card");
  const announce = liveRegion(main);
  const sw = (k) => `<i class="swatch" style="background:${COLOR[k]}"></i>`;

  main.innerHTML = `
    <p class="chart-title">What each country was searching, hour by hour</p>
    <p class="chart-sub">Each country is colored by the kind of its most-searched shared topic, hour by hour.</p>
    <p class="chart-sub yt-when" aria-live="polite"></p>
    <div class="legend yt-kinds" aria-hidden="true"><span>${sw("s")}Shock</span><span>${sw("a")}Appointment</span><span>${sw("w")}Wave</span><span>${sw("r")}Ritual</span><span>${sw("n")}Its own search</span><span>${sw("-")}No data</span></div>
    <div class="yt-map" tabindex="0" role="img" aria-roledescription="map"></div>
    <p class="chart-sub yt-opening">This is the hour when much of the world searched for the same thing, the morning Pope Francis died, but most hours look very different.</p>
    <p class="result yt-gapmsg" hidden>No data for this hour: Google’s collection had a gap.</p>
    <div class="controls yt-hour">
      <button type="button" class="yt-play">▶ Play</button>
      <label class="sr-only" for="yt-range">Hour of the day (world time)</label>
      <input id="yt-range" type="range" min="0" max="23" step="1" value="8">
      <span class="yt-hlabel"></span>
      <label class="yt-datel" for="yt-date">Day</label>
      <input id="yt-date" type="date" min="${days[0].date}" max="${days[days.length - 1].date}">
    </div>`;
  const mapWrap = main.querySelector(".yt-map");
  const when = main.querySelector(".yt-when");
  const gapMsg = main.querySelector(".yt-gapmsg");
  const openingLine = main.querySelector(".yt-opening");
  let picked = false; // the opening line shows only in the opening state (Apr. 21, 2025, 08:00, nothing picked)
  const range = main.querySelector("#yt-range");
  const hlabel = main.querySelector(".yt-hlabel");
  const playBtn = main.querySelector(".yt-play");
  const dateIn = main.querySelector("#yt-date");
  const tip = createTooltip(main);

  // ------------------------------------------------------------------ map
  const svg = d3.select(mapWrap).append("svg");
  const hatch = hatchPattern(svg);
  const gLand = svg.append("g");
  const gSel = svg.append("g").attr("pointer-events", "none"); // hover and outline, drawn above every country
  const loading = svg.append("text").attr("class", "halo").attr("text-anchor", "middle").attr("font-size", 14).attr("fill", N.muted);
  const proj = d3.geoEqualEarth();
  const path = d3.geoPath(proj);
  let paths, W, H;
  // outline: the card's country after one of its moments was clicked (white 1.25 px, as in the Opening and Rituals)
  // forced: the card moment just clicked; at its day and hour the outlined country takes that moment's kind
  const OPEN_DAY = dayIdx.get("2025-04-21"), OPEN_HOUR = 8;
  const st = { day: OPEN_DAY, hour: OPEN_HOUR, frame: null, month: null, hover: null, timer: null, outline: null, forced: null };
  const isForcedHour = () => st.forced && st.forced.day === st.day && st.forced.hour === st.hour;
  const frames = new Map();
  function frameFor(month) {
    if (!frames.has(month)) frames.set(month, loadData(`frames/${month}.json`));
    return frames.get(month);
  }

  function renderMap() {
    W = mapWrap.clientWidth || 760;
    proj.fitWidth(W, { type: "FeatureCollection", features: land });
    H = Math.ceil(path.bounds({ type: "FeatureCollection", features: land })[1][1]) + 2;
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    paths = gLand.selectAll("path").data(land, (f) => f.id).join("path").attr("d", path)
      .attr("stroke", N.paper).attr("stroke-width", 0.4).attr("fill", N.nodata);
    loading.attr("x", W / 2).attr("y", H / 2);
    bindMap();
    paint(0);
  }

  // what each archive country shows this hour: its kind code, the shared topic behind it, its own top search
  function hourState() {
    const f = st.frame;
    if (!f) return null;
    const key = `${days[st.day].date}T${String(st.hour).padStart(2, "0")}`;
    const i = f.hours.indexOf(key);
    if (i < 0) return { gap: true, i: -1 };
    const gap = f.gap_hours.includes(i);
    const nOf = new Map(f.kn[i]);
    const ofCountry = new Map();
    f.countries.forEach((iso, j) => {
      const code = f.codes[i][j];
      const kt = f.ktop[i][j];
      ofCountry.set(iso, { code, topic: kt >= 0 ? f.topics[kt][0] : null, n: kt >= 0 ? nOf.get(kt) : null,
        own: f.top[i][j] >= 0 ? f.topics[f.top[i][j]][0] : null });
    });
    if (isForcedHour() && ofCountry.has(st.forced.iso)) {
      const c = ofCountry.get(st.forced.iso);
      ofCountry.set(st.forced.iso, { ...c, code: st.forced.code, topic: st.forced.name, n: null, reach: st.forced.reach, forced: true });
    }
    return { gap, i, ofCountry };
  }
  function fillFor(iso, hs) {
    if (!hs || hs.gap) return hs && hs.gap ? hatch : N.nodata;
    const c = hs.ofCountry.get(iso);
    return c ? COLOR[c.code] : N.nodata;
  }
  function paint(dur = ms(300)) {
    const hs = hourState();
    loading.text(st.frame ? "" : `Loading ${fmtMonth(new Date(days[st.day].date))}…`);
    paths.transition().duration(dur).attr("fill", (f) => (isoById.has(f.id) ? fillFor(isoById.get(f.id), hs) : N.nodata));
    const hi = (f) => isoById.get(f.id);
    // hover and outline as in the Opening and Rituals: a white 1.25 px outline; on the pale fills (no data,
    // its own search, a gap) a grey ring outside it
    const isPale = (iso) => { const c = hs && !hs.gap && hs.ofCountry.get(iso); return !c || !"sawr".includes(c.code); };
    const sel = [...new Set([st.outline, st.hover].filter(Boolean))]
      .map((iso) => ({ iso, f: land.find((f) => hi(f) === iso) })).filter((x) => x.f);
    gSel.selectAll("g.sel").data(sel, (d) => d.iso).join((en) => {
      const g = en.append("g").attr("class", "sel");
      g.append("path").attr("class", "ring");
      g.append("path").attr("class", "edge");
      return g;
    }).each(function ({ iso, f }) {
      const g = d3.select(this);
      g.select(".ring").attr("d", path(f)).attr("fill", "none").attr("stroke", N.muted).attr("stroke-width", 2.75)
        .attr("stroke-linejoin", "round").attr("visibility", isPale(iso) ? "visible" : "hidden");
      g.select(".edge").attr("d", path(f)).attr("fill", "none").attr("stroke", N.paper).attr("stroke-width", 1.25).attr("stroke-linejoin", "round");
    });
    gapMsg.hidden = !(hs && hs.gap);
    openingLine.hidden = picked || st.forced != null || st.day !== OPEN_DAY || st.hour !== OPEN_HOUR;
    const date = new Date(days[st.day].date);
    when.innerHTML = `${fmtDay(date)} <span class="chart-sub">${String(st.hour).padStart(2, "0")}:00 world time</span>`;
    range.value = String(st.hour);
    range.setAttribute("aria-valuetext", `${String(st.hour).padStart(2, "0")}:00 world time`);
    hlabel.textContent = `${String(st.hour).padStart(2, "0")}:00`;
    dateIn.value = days[st.day].date;
    if (hs && !hs.gap) {
      const cnt = { s: 0, a: 0, w: 0, r: 0 };
      hs.ofCountry.forEach((c) => { if (c.code in cnt) cnt[c.code] += 1; });
      mapWrap.setAttribute("aria-label", `${fmtDay(date)}, ${String(st.hour).padStart(2, "0")}:00 world time. Countries in a shock: ${cnt.s}, an appointment: ${cnt.a}, a wave: ${cnt.w}, a ritual: ${cnt.r}. Left and right arrows change the hour, Page Up and Page Down the day.`);
    } else mapWrap.setAttribute("aria-label", `${fmtDay(date)}, ${String(st.hour).padStart(2, "0")}:00 world time.`);
    if (table) table.update(hourRows(hs));
  }
  function hourRows(hs) {
    if (!hs || hs.gap) return [];
    return [...hs.ofCountry.entries()].map(([iso, c]) => ({ name: nameOf.get(iso), kind: KIND[c.code] || "No data",
      topic: c.topic || c.own || "", n: c.n || "" })).sort((a, b) => a.name.localeCompare(b.name));
  }
  let table = null;
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  async function go(day, hour, { fade = false } = {}) {
    st.day = Math.max(0, Math.min(days.length - 1, day));
    st.hour = (hour + 24) % 24;
    const month = days[st.day].date.slice(0, 7);
    if (st.month !== month) {
      st.month = month;
      st.frame = null;
      paint(0);
      const f = await frameFor(month);
      if (st.month !== month) return;
      st.frame = f;
    }
    paint(fade ? ms(600) : ms(300));
  }

  // tooltip: country · local time · the topic it searched · kind · how many countries shared it
  function tipHtml(iso) {
    const hs = hourState();
    const name = nameOf.get(iso);
    const tz = tzOf.get(iso);
    const t = new Date(`${days[st.day].date}T${String(st.hour).padStart(2, "0")}:00:00Z`);
    const local = tz ? t.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }) : "";
    if (!hs || hs.gap) return `<div class="tt-title">${name}</div><div class="tt-muted">No data for this hour.</div>`;
    const c = hs.ofCountry.get(iso);
    if (!c || c.code === "-") return `<div class="tt-title">${name}</div><div class="tt-muted">${local} local time</div><div class="tt-muted">No trend active this hour.</div>`;
    const topic = c.code === "n" ? c.own : c.topic || c.own;
    return `<div class="tt-title">${name}</div><div class="tt-muted">${local} local time</div>` +
      `<div><b>${esc(topic)}</b></div><div>${KIND[c.code]}</div>` +
      (c.forced ? `<div class="tt-muted">${c.reach}</div>` : c.n ? `<div class="tt-muted">${c.n} countries searching it this hour</div>` : "");
  }
  function bindMap() {
    paths.filter((f) => isoById.has(f.id))
      .on("pointerenter", (ev, f) => { if (ev.pointerType === "touch") return; st.hover = isoById.get(f.id); paint(0); tip.show(tipHtml(st.hover), ev); })
      .on("pointermove", (ev) => { if (ev.pointerType !== "touch") tip.move(ev); })
      .on("pointerleave", (ev) => { if (ev.pointerType === "touch") return; st.hover = null; paint(0); tip.hide(); })
      .on("click", (ev, f) => { ev.stopPropagation(); st.hover = isoById.get(f.id); paint(0); tip.show(tipHtml(st.hover), ev, ev.currentTarget); });
    bindTerritoryTips(paths, tip, (f) => isoById.has(f.id));
  }
  onEscape(() => { st.hover = null; tip.hide(true); paint(0); stop(); });

  // ------------------------------------------------------------------ hour slider, play, date picker, keys
  function stop() { clearInterval(st.timer); st.timer = null; playBtn.textContent = reducedMotion() ? "▶ Next hour" : "▶ Play"; }
  playBtn.addEventListener("click", () => {
    if (reducedMotion()) { go(st.day, st.hour + 1); return; }
    if (st.timer) { stop(); return; }
    playBtn.textContent = "❚❚ Pause";
    st.timer = setInterval(() => { if (st.hour >= 23) { stop(); return; } go(st.day, st.hour + 1); }, 1000);
  });
  range.addEventListener("input", () => { stop(); go(st.day, +range.value); });
  dateIn.addEventListener("change", () => { if (dayIdx.has(dateIn.value)) { stop(); go(dayIdx.get(dateIn.value), st.hour, { fade: true }); } });
  function keys(ev) {
    const k = ev.key;
    if (k === "ArrowRight" || k === "ArrowLeft") { ev.preventDefault(); stop(); go(st.day, st.hour + (k === "ArrowRight" ? 1 : -1)); announce(when.textContent); }
    else if (k === "PageDown" || k === "PageUp") { ev.preventDefault(); stop(); go(st.day + (k === "PageDown" ? 1 : -1), st.hour); announce(when.textContent); }
  }
  mapWrap.addEventListener("keydown", keys);

  // ------------------------------------------------------------------ the country card: its four moments
  const locale = (navigator.languages || [navigator.language || ""]).map((l) => (l.split("-")[1] || "").toUpperCase()).find((r) => wIndex.countries.some((c) => c.iso2 === r));
  cardEl.innerHTML = `<p class="yt-cardtitle">Pick your country</p><label class="sr-only" for="yt-country">Your country</label>
    <select id="yt-country">${wIndex.countries.map((c) => `<option value="${c.iso2}">${c.name}</option>`).join("")}</select>
    <div class="yt-cardbody" aria-live="polite"></div>`;
  const csel = cardEl.querySelector("#yt-country");
  const body = cardEl.querySelector(".yt-cardbody");
  function jumpTo(iso, utc, code, name, reach) {
    const t = new Date(utc.replace("Z", ":00Z"));
    const day = d3.utcFormat("%Y-%m-%d")(t);
    if (!dayIdx.has(day)) return;
    stop();
    picked = true;
    st.outline = iso;
    st.forced = { iso, code, name, reach, day: dayIdx.get(day), hour: t.getUTCHours() };
    go(dayIdx.get(day), t.getUTCHours(), { fade: true });
    announce(`${nameOf.get(iso)}, ${fmtDay(t)}, ${String(t.getUTCHours()).padStart(2, "0")}:00 world time`);
  }
  async function showCard(iso) {
    const c = await loadData(`wrapped/${iso}.json`);
    const m = c.moments || {};
    const T = m.top10 || {};
    const dateOf = (x) => fmtDate(new Date(x.date));
    const weatherName = (x) => `Weather at ${clock(x.hour)}${x.phrasing ? ` · ${esc(x.phrasing)}${x.phrasing_example ? ` (e.g. “${esc(x.phrasing_example)}”)` : ""}` : ""}`;
    // each kind: [label, main text of an item, its line below, empty message]
    const KINDS = {
      s: ["Shock", "shock", (x) => esc(x.name), (x) => `${dateOf(x)} · ${x.countries} countries`, "None it joined"],
      a: ["Appointment", "appointment", (x) => esc(x.name), (x) => `${dateOf(x)} · ${x.countries} countries`, "None it joined"],
      w: ["Wave", "wave", (x) => esc(x.name), (x) => `trended here in ${x.months_joined} of the ${x.months_15plus} months it was searched in 15+ countries; widest in ${fmtMonth(new Date(x.month + "-01"))} (${x.countries} countries)`, "None it joined"],
      r: ["Ritual", "ritual", (x) => (x.kind === "weather" ? weatherName(x) : esc(x.name)),
        (x) => (x.kind === "weather" ? `${fmtDate(new Date(x.day))} · ${x.countries_same_hour} countries in the same hour` : `${dateOf(x)} · ${x.countries} countries`),
        "Too few searches"],
    };
    const btn = (k, x, cls, inner) => `<button type="button" class="${cls}" data-utc="${x.utc}" data-k="${k}" data-name="${esc(KINDS[k][2](x).replace(/<[^>]+>/g, "").replace(/&[^;]+;/g, (e) => ({ "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" })[e] || e))}" data-reach="${esc(KINDS[k][3](x))}">${inner}</button>`;
    const item = (k) => {
      const [label, key, main_, sub, none] = KINDS[k];
      const mo = m[key];
      if (!mo || !mo.utc) return `<li class="yt-none"><span class="yt-mk">${sw(k)}${label}</span><span class="yt-ms">${none}</span></li>`;
      const list = (T[key] || []).filter((x) => x.utc);
      const top = list.length > 1
        ? `<button type="button" class="yt-more" aria-expanded="false" aria-controls="yt-top-${k}">See top ${list.length} ▸</button>
          <ol class="yt-top" id="yt-top-${k}" hidden>${list.map((x) => `<li>${btn(k, x, "yt-topi", `<span class="yt-tn">${main_(x)}</span><span class="yt-ts">${sub(x)}</span>`)}</li>`).join("")}</ol>`
        : "";
      return `<li>${btn(k, mo, "yt-moment", `<span class="yt-mk">${sw(k)}${label}</span><span class="yt-mn">${main_(mo)}</span><span class="yt-ms">${sub(mo)}</span>`)}${top}</li>`;
    };
    // headline: the share of the world's shared moments (15+ countries within an hour) the country was part of
    const who = theName(c.name);
    const Who = `${who[0].toUpperCase()}${who.slice(1)}`;
    const pct = Math.round((100 * c.global_joined) / c.global_total);
    const head = `${Who} was part of about ${pct}% of the moments the world shared.`;
    // the median country's share (from the Wrapped export), skipped when this country rounds to the same value
    const typ = c.global_typical != null ? Math.round(100 * c.global_typical) : null;
    const only = c.piles.pct["1"];
    const kept = (c.kept || []).map((x) => `<li><span class="yt-kn">${esc(x.search)}</span>${x.gloss ? `<span class="yt-ks">${esc(x.gloss)}</span>` : ""}</li>`).join("");
    body.innerHTML = `
      <p class="yt-head">${esc(head)}</p>${typ != null && pct !== typ ? `<p class="yt-small yt-grey yt-typical">A typical country: about ${typ}%.</p>` : ""}
      <p class="yt-sec">Its biggest of each kind</p>
      <p class="yt-small yt-grey">Click a moment to see it on the map.</p>
      <ul class="yt-moments">${["s", "a", "w", "r"].map(item).join("")}</ul>
      <p class="yt-sec">What it kept to itself</p>
      <p class="yt-small yt-grey">${only}% of its topics trended only here.</p>
      ${kept ? `<ul class="yt-kept">${kept}</ul>` : ""}
      ${c.low_data ? `<p class="source">This country has little data, so read its numbers with care.</p>` : ""}`;
    body.querySelectorAll(".yt-moment, .yt-topi").forEach((b) => b.addEventListener("click", () => jumpTo(iso, b.dataset.utc, b.dataset.k, b.dataset.name, b.dataset.reach)));
    body.querySelectorAll(".yt-more").forEach((b) => b.addEventListener("click", () => {
      const ol = document.getElementById(b.getAttribute("aria-controls"));
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      ol.hidden = !open;
      b.textContent = `${open ? "Hide" : "See"} top ${ol.children.length} ${open ? "▾" : "▸"}`;
    }));
  }
  csel.value = locale || "MX";
  csel.addEventListener("change", () => { picked = true; st.outline = null; st.forced = null; paint(0); showCard(csel.value); });
  showCard(csel.value);

  table = showTheData(main, {
    methodology: "yourturn",
    caption: "This hour: each country's kind of shared moment, the topic and how many countries shared it (world time)",
    columns: [{ key: "name", label: "Country" }, { key: "kind", label: "Kind" }, { key: "topic", label: "Topic" },
      { key: "n", label: "Countries sharing it", num: true }],
    rows: [],
  });
  // the Data · Methodology buttons stay under the map; their panels open below the map and the card, at the full width
  // of the section (as in the Opening), so the Methodology's two columns are as wide as in the other panels
  const sd = main.lastElementChild;
  const afterEl = document.getElementById("yourturn-after");
  if (sd && afterEl) { const bar = sd.querySelector(".sd-toggles"); afterEl.appendChild(sd); main.appendChild(bar); }
  // ------------------------------------------------------------------ start: Apr 21, 2025, 08:00
  renderMap();
  if (reducedMotion()) playBtn.textContent = "▶ Next hour";
  // the default frame loads at once (in the background); the map fades in when the section enters view
  go(st.day, st.hour);
  if (!reducedMotion()) {
    svg.style("opacity", 0);
    onEnterView(main, (animate) => { if (animate) svg.transition().duration(600).style("opacity", 1); else svg.style("opacity", 1); }, { offset: 0.95 });
    setTimeout(() => svg.style("opacity", 1), 4000); // safety: never leave the map hidden
  }
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { renderMap(); }, 150); }).observe(mapWrap);
}

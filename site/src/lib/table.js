import { methodologyHtml, methodologyGroupHtml } from "../methodology.js";
import { reducedMotion } from "./a11y.js";
// "Show the data": a toggle that reveals the plain HTML table behind a chart, sortable, with no download
// (docs/SPEC.md, "Methodology and Show the data, one style").

/**
 * container: element to mount into.
 * columns: [{ key, label, num?: bool, format?: (v, row) => string, sortValue?: (row) => any }]
 * rows: array of objects. caption: string.
 */
/**
 * methodology: a key of METHODS (src/methodology.js): adds a "Methodology" toggle beside "Show the data".
 */
// an opened panel that starts below the bottom of the screen is scrolled up into view, so the click visibly does something
function reveal(el) {
  if (el.getBoundingClientRect().top > window.innerHeight - 120) el.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
}

// one sortable table (built on first open)
function buildTable({ columns, rows, caption }) {
  const table = document.createElement("table");
  table.className = "data";
  const cap = document.createElement("caption");
  cap.textContent = caption;
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");
  table.append(cap, thead, tbody);
  let sortKey = null;
  let sortDir = 1;
  let data = rows.slice();
  const hr = document.createElement("tr");
  columns.forEach((c) => {
    const th = document.createElement("th");
    th.scope = "col";
    if (c.num) th.className = "num";
    th.setAttribute("aria-sort", "none");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = c.label;
    b.addEventListener("click", () => {
      sortDir = sortKey === c.key ? -sortDir : 1;
      sortKey = c.key;
      [...hr.children].forEach((x) => x.setAttribute("aria-sort", "none"));
      th.setAttribute("aria-sort", sortDir === 1 ? "ascending" : "descending");
      const v = c.sortValue || ((r) => r[c.key]);
      data.sort((a, b2) => {
        const x = v(a), y = v(b2);
        if (x == null && y == null) return 0;
        if (x == null) return 1;
        if (y == null) return -1;
        return (x > y ? 1 : x < y ? -1 : 0) * sortDir;
      });
      render();
    });
    th.appendChild(b);
    hr.appendChild(th);
  });
  thead.appendChild(hr);
  const cell = (c, r) => { const v = r[c.key]; return c.format ? c.format(v, r) : v == null ? "" : String(v); };
  function render() {
    tbody.replaceChildren(...data.map((r) => {
      const tr = document.createElement("tr");
      columns.forEach((c) => {
        const td = document.createElement("td");
        if (c.num) td.className = "num";
        td.textContent = cell(c, r);
        tr.appendChild(td);
      });
      return tr;
    }));
  }
  return {
    el: table,
    render: () => { if (!tbody.children.length) render(); },
    update(newRows) { data = newRows.slice(); if (tbody.children.length) render(); },
  };
}

/**
 * One "Show the data" toggle (one or several tables) and, with `methodology`, one "Methodology" toggle.
 * tables: [{ heading, columns, rows, caption }] (or columns / rows / caption for a single table);
 * methodology: a key of METHODS, or [{ key, heading }] for one panel with several texts under small headings.
 */
export function showTheData(container, { columns, rows, caption, tables = null, label = "Show the data", methodology = null }) {
  const wrap = document.createElement("div");
  wrap.className = "show-data";
  wrap.dataset.open = "false";
  const id = `tbl-${Math.random().toString(36).slice(2, 8)}`;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", id);
  toggle.textContent = `▸ ${label}`;

  const tw = document.createElement("div");
  tw.className = "table-wrap";
  tw.id = id;
  const built = (tables || [{ columns, rows, caption }]).map((t) => {
    if (t.heading) {
      const h = document.createElement("p");
      h.className = "t-head";
      h.textContent = t.heading;
      tw.appendChild(h);
    }
    const b = buildTable(t);
    tw.appendChild(b.el);
    return b;
  });

  toggle.addEventListener("click", () => {
    const open = wrap.dataset.open !== "true";
    wrap.dataset.open = String(open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = `${open ? "▾" : "▸"} ${label}`;
    if (open) built.forEach((b) => b.render());
    if (open) reveal(tw);
  });

  const bar = document.createElement("div");
  bar.className = "sd-toggles";
  bar.appendChild(toggle);
  const parts = [bar, tw];
  if (methodology) parts.push(methodologyPanel(methodology, bar, `${id}-m`));
  wrap.append(...parts);
  container.appendChild(wrap);
  return { update(newRows) { built[0].update(newRows); } };
}

/**
 * Several charts sharing one Show the data · Methodology row (e.g. the weather map and the usual day): each chart
 * registers its part ({ order, heading, columns, rows, caption, methodology }); once all n have arrived (charts
 * mount at different times) the row is built, in `order`.
 */
export function dataGroup(container, n) {
  const got = [];
  return (part) => {
    got.push(part);
    if (got.length < n) return;
    got.sort((a, b) => a.order - b.order);
    showTheData(container, {
      tables: got.map(({ heading, columns, rows, caption }) => ({ heading, columns, rows, caption })),
      methodology: got.filter((g) => g.methodology).map((g) => ({ key: g.methodology, heading: g.heading })),
    });
  };
}

// the Methodology button (appended to `bar`) and its panel (returned, hidden until the button is pressed)
function methodologyPanel(key, bar, mid) {
  const mt = document.createElement("button");
  mt.type = "button";
  mt.setAttribute("aria-expanded", "false");
  mt.setAttribute("aria-controls", mid);
  mt.textContent = "▸ Methodology";
  const mp = document.createElement("div");
  mp.className = "methodology";
  mp.id = mid;
  mp.hidden = true;
  mp.innerHTML = Array.isArray(key) ? methodologyGroupHtml(key) : methodologyHtml(key);
  mt.addEventListener("click", () => {
    mp.hidden = !mp.hidden;
    mt.setAttribute("aria-expanded", String(!mp.hidden));
    mt.textContent = `${mp.hidden ? "▸" : "▾"} Methodology`;
    if (!mp.hidden) reveal(mp);
  });
  bar.appendChild(mt);
  return mp;
}

/** A Methodology toggle alone (no Show the data): the button goes into `bar` (default: a new .sd-toggles row in
 * `container`), the panel at the end of `container`. */
export function methodologyToggle(container, key, bar = null) {
  if (!bar) { bar = document.createElement("div"); container.appendChild(bar); }
  bar.classList.add("sd-toggles");
  const mp = methodologyPanel(key, bar, `m-${key}-${Math.random().toString(36).slice(2, 6)}`);
  container.appendChild(mp);
  return mp;
}

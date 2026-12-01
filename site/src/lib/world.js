// The land every map draws: Natural Earth (world-atlas countries-50m, ISO numeric ids), without Antarctica, with
// overseas territories split out of their parent shapes so each is its own feature (Nov. 28, 2026). A territory
// that is not one of the 125 feeds is drawn as no-data land and its tooltip says so; Puerto Rico and Hong Kong have
// their own feeds and keep their data. Alaska, Hawaii, the Canary Islands, the Azores and Madeira stay with their
// countries. Display only: no count reads these shapes.
import { feature } from "topojson-client";
import { geoCentroid } from "d3";
import worldUrl from "world-atlas/countries-50m.json?url";

// pieces of a parent shape that become their own feature: polygon centroid test → new feature
const SPLITS = {
  "250": [ // France
    { id: "254", name: "French Guiana", test: ([x, y]) => x > -55 && x < -51 && y > 1 && y < 6.5 },
    { id: "312", name: "Guadeloupe", test: ([x, y]) => x > -62 && x < -60.9 && y > 15.7 && y < 16.6 },
    { id: "474", name: "Martinique", test: ([x, y]) => x > -61.3 && x < -60.7 && y > 14.3 && y < 14.9 },
    { id: "638", name: "Réunion", test: ([x, y]) => x > 55 && x < 56 && y > -21.5 && y < -20.8 },
    { id: "175", name: "Mayotte", test: ([x, y]) => x > 44.9 && x < 45.4 && y > -13.1 && y < -12.5 },
  ],
  "578": [ // Norway: Svalbard (incl. Bjørnøya) and Jan Mayen
    { id: "744", name: "Svalbard and Jan Mayen", test: ([x, y]) => y > 74 || x < 0 },
  ],
  "528": [ // Netherlands: Bonaire, Sint Eustatius and Saba
    { id: "535", name: "Caribbean Netherlands", test: ([x]) => x < -60 },
  ],
  "554": [ // New Zealand: Tokelau (the Chatham Islands stay with New Zealand)
    { id: "772", name: "Tokelau", test: ([x, y]) => x < -170 && y > -10 },
  ],
};

// territories (separate in Natural Earth or split above): display name and the country they belong to
export const TERRITORIES = {
  "254": ["French Guiana", "France"], "312": ["Guadeloupe", "France"], "474": ["Martinique", "France"],
  "638": ["Réunion", "France"], "175": ["Mayotte", "France"], "540": ["New Caledonia", "France"],
  "258": ["French Polynesia", "France"], "876": ["Wallis and Futuna", "France"],
  "666": ["Saint Pierre and Miquelon", "France"], "652": ["Saint Barthélemy", "France"],
  "260": ["French Southern and Antarctic Lands", "France"],
  "744": ["Svalbard and Jan Mayen", "Norway"],
  "238": ["Falkland Islands", "United Kingdom"], "239": ["South Georgia and the South Sandwich Islands", "United Kingdom"],
  "654": ["Saint Helena", "United Kingdom"], "086": ["British Indian Ocean Territory", "United Kingdom"],
  "612": ["Pitcairn Islands", "United Kingdom"], "660": ["Anguilla", "United Kingdom"],
  "136": ["Cayman Islands", "United Kingdom"], "060": ["Bermuda", "United Kingdom"],
  "092": ["British Virgin Islands", "United Kingdom"], "796": ["Turks and Caicos Islands", "United Kingdom"],
  "500": ["Montserrat", "United Kingdom"], "832": ["Jersey", "United Kingdom"], "831": ["Guernsey", "United Kingdom"],
  "833": ["Isle of Man", "United Kingdom"],
  "304": ["Greenland", "Denmark"], "234": ["Faroe Islands", "Denmark"],
  "630": ["Puerto Rico", "United States"], "316": ["Guam", "United States"],
  "580": ["Northern Mariana Islands", "United States"], "850": ["U.S. Virgin Islands", "United States"],
  "016": ["American Samoa", "United States"],
  "535": ["Caribbean Netherlands", "Netherlands"], "533": ["Aruba", "Netherlands"], "531": ["Curaçao", "Netherlands"],
  "534": ["Sint Maarten", "Netherlands"],
  "772": ["Tokelau", "New Zealand"], "570": ["Niue", "New Zealand"], "184": ["Cook Islands", "New Zealand"],
  "334": ["Heard Island and McDonald Islands", "Australia"], "574": ["Norfolk Island", "Australia"],
  "AC": ["Ashmore and Cartier Islands", "Australia"], "IOT": ["Indian Ocean Territories", "Australia"],
  "344": ["Hong Kong", "China"], "446": ["Macao", "China"],
};

// features Natural Earth ships without an ISO id (or with its parent's): give them their own key
const NO_ID = { "Ashmore and Cartier Is.": "AC", "Indian Ocean Ter.": "IOT", "Somaliland": "SOL", "Kosovo": "XK",
  "N. Cyprus": "NCY", "Siachen Glacier": "SIA" };

function build(world) {
  const out = [];
  for (const f of feature(world, world.objects.countries).features) {
    if (f.id === "010") continue; // no Antarctica
    const g = { ...f, properties: { ...f.properties } };
    if (NO_ID[g.properties.name]) g.id = NO_ID[g.properties.name];
    const rules = SPLITS[g.id];
    if (rules && g.geometry.type === "MultiPolygon") {
      const keep = [];
      const parts = new Map(rules.map((r) => [r, []]));
      for (const poly of g.geometry.coordinates) {
        const c = geoCentroid({ type: "Polygon", coordinates: poly });
        const r = rules.find((x) => x.test(c));
        (r ? parts.get(r) : keep).push(poly);
      }
      g.geometry = { type: "MultiPolygon", coordinates: keep };
      out.push(g);
      for (const [r, polys] of parts) {
        if (polys.length) out.push({ type: "Feature", id: r.id, properties: { name: r.name }, geometry: { type: "MultiPolygon", coordinates: polys } });
      }
    } else out.push(g);
  }
  return out;
}

let landP = null;
/** Promise of the land features (shared by every map). */
export const worldLand = () => (landP ||= fetch(worldUrl).then((r) => r.json()).then(build));

/** "French Guiana (France) · not in the archive" for a territory without its own feed, else null. */
export function territoryNote(f, inArchive) {
  const t = TERRITORIES[f.id];
  if (!t || inArchive(f)) return null;
  return `${t[0]} (${t[1]}) · not in the archive`;
}

/** Hover / click tooltips for territories without their own feed on a map's country paths. */
// A territory under a resting cursor while a sticky map scrolls past is not a hover: no tooltip while the page is
// scrolling (and for 250 ms after), and a scroll hides an unpinned one, so it never reads as a label on the map.
let lastScroll = -1e9;
let scrollBound = false;
export function bindTerritoryTips(paths, tip, inArchive) {
  if (!scrollBound) {
    scrollBound = true;
    window.addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });
  }
  const shown = new Set();
  window.addEventListener("scroll", () => { if (!tip.pinned && shown.size) { tip.hide(); shown.clear(); } }, { passive: true });
  const still = () => performance.now() - lastScroll > 250;
  const show = (ev, f) => { tip.show(`<div class="tt-title">${territoryNote(f, inArchive)}</div>`, ev); shown.add(f.id); };
  paths.filter((f) => territoryNote(f, inArchive))
    .style("cursor", "default")
    .on("pointerenter.terr", (ev, f) => { if (ev.pointerType !== "touch" && !tip.pinned && still()) show(ev, f); })
    .on("pointermove.terr", (ev, f) => {
      if (ev.pointerType === "touch" || tip.pinned || !still()) return;
      if (!shown.has(f.id)) show(ev, f); else tip.move(ev);
    })
    .on("pointerleave.terr", (ev, f) => { shown.delete(f.id); if (ev.pointerType !== "touch" && !tip.pinned) tip.hide(); })
    .on("click.terr", (ev, f) => { ev.stopPropagation(); tip.show(`<div class="tt-title">${territoryNote(f, inArchive)}</div>`, ev, ev.currentTarget); });
}

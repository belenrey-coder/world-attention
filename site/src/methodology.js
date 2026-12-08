// "Methodology" text for every chart (docs/SPEC.md, Global rules · Interaction). One entry per chart, in story
// order. Each covers: source and collection, what counts, how countries and searches are counted, time rules.
// The Opening text follows the spec; the others are drafts from the spec, the boards and the data notes (for review).

const SOURCE = "Source: Google Trends “Trending Now” national feeds for 125 countries, archived every 10 minutes from Nov. 27, 2024, to May 17, 2026 (GoogleTrendArchive on Hugging Face). This analysis uses the GoogleTrendArchive snapshot from Nov. 27, 2024, to May 17, 2026 (revision 29ffe37172a0c9b73297493141789d9732eca09b); the archive has since been extended to Nov. 13, 2026. English topic names, translations and the short descriptions in Your turn were generated with Claude, an AI model, and spot-checked by hand; a description is shown only when the model marked it as certain.";
const FEEDS = "Every count uses the 125 national feeds. Only for the weather hour in the United States, Canada and Russia, which span many time zones, do we use their regional feeds, each region in its own zone.";
const MAPS = "Borders from Natural Earth; overseas territories are shown separately and appear without data unless they have their own feed.";
const GAPS = "Google’s collection has gaps on a few days; those days are hatched and their counts are lower bounds.";

export const METHODS = {
  // Chart-specific only (docs/SPEC.md, "Methodology panel · Opening"); shared material is in How we made this.
  opening: [
    "<b>What a country joining means.</b> A country joins at the first 10-minute refresh in which any topic of the Pope Francis event appears on its national Trending Now list. Countries in the same refresh tie; we cannot order them within it. The event is moment 671190 plus the topics accepted as the same event, from 2 hours before to 24 hours after. 123 of the 125 countries joined within 24 hours (not Libya or Yemen): 22 at 07:50 UTC, 67 by 08:00, 114 by 08:50.",
    "<b>Checked by hand for this chart.</b> The event group was reviewed topic by topic. A country-by-country check of what each feed showed found 21 local-language titles the automatic grouping had missed (e.g. Japan “ローマ教皇”, Spain “papa” at 07:50 with 500k searches); we added their 13 whole topics, the same rule as the other 59 shocks. Eleven countries moved earlier or joined, and the counts went from 20 / 63 / 109 / 120 to 22 / 67 / 114 / 123. We also checked “searched as” for all 123 countries and the local time of the 13 countries with several time zones.",
    "<b>Time.</b> All times are UTC. The announcement time, 07:45 UTC, is 9:45 a.m. in Rome as reported by <a href=\"https://x.com/VaticanNews/status/1914273634257940588\">Vatican News</a>; the <a href=\"https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2025/04/21/250421a.html\">Holy See Press Office bulletin</a> gives 9:47 (07:47 UTC). 07:50 is the first refresh that shows him trending. Local time uses each country’s capital on that date (Washington, D.C. for the United States, Brasília for Brazil, Moscow for Russia); at 07:50 UTC it was 3:50 a.m. in Washington and 12:50 a.m. in Los Angeles.",
    "<b>“Searched as.”</b> Up to three Pope titles that trended in that country at its first refresh, local-language titles first, then by searches. The archive does not record a feed’s order, so we do not claim which came first. Titles appear as they trended, in lower case; 33 of 123 countries had no local-language title, because many search world news in English.",
    "<b>Why a map and squares.</b> The map answers where; the squares answer how many and how fast. One square per country, one column per refresh, so each column’s height is its count, read by length rather than by color (Cleveland & McGill, 1984). Map and squares are linked, so pointing at either highlights both (Becker & Cleveland, 1987); this also gives microstates such as Vatican City a target large enough to click. Darker means earlier, on the article’s scale palette.",
    "<b>What this chart cannot show.</b> Each country counts once, whatever its population. A feed that refreshes less often may join later than its people did. Other local titles may still be missing from the event.",
  ],
  local: [
    `${SOURCE}`,
    "<b>What a topic is.</b> A topic is every search Google’s feeds group under one subject, merged across languages by our pipeline, so every spelling and language of the same thing counts once (683,397 topics in 18 months). Each topic is counted by the countries whose national list ever had it trending, a country counting once: 1 country, 2 to 14, or 15 or more. The share depends on what counts as a topic. As grouped, it is 84.9% for merged topics (junk entries removed, as in this chart), 82.0% for unmerged search strings, and 50.1% when only topics that trended at least 3 times are counted, because many single-country topics are one-off spikes. Correcting the merged topics for grouping errors gives about 83% (between 81% and 85%).",
    "<b>The falling words.</b> A fixed random sample of real searches from each group (the most common phrasing of each topic, with an English translation when it differs), not one word per topic. Every sampled topic trended at least 3 times; junk topics and hidden topics are left out, and so are people who trended in fewer than 15 countries, to protect private individuals. The two examples under each pile were chosen by hand from the same groups.",
    "<b>Shares are estimates.</b> Some searches about the same story were not grouped together, which makes topics look more local than they are; others were grouped by mistake. Checking a random sample of 50 possible missed matches by hand, about half were the same story. Correcting for both, about 83% of topics were local (between 81% and 85%). Before correcting for grouping errors: 579,959 local topics, 92,204 in 2–14 countries and 11,234 in 15 or more.",
    "<b>Pile heights</b> are proportional to the best estimates (about 83 : 15 : 2); each pile also gives its estimated range: 81% to 85% for one country, 13% to 17% for 2 to 14, and 1.6% to 1.9% for 15 or more. The smallest pile is drawn at least one line tall. Data as of May 17, 2026.",
  ],
  shocks: [
    `${SOURCE}`,
    "A global moment is a topic trending in 15 or more countries within one hour. A shock is a global moment nobody scheduled. These are 25 shocks, the top 5% of the estimated 474 (25 of the 589 shocks; ties at the cutoff are broken by how many countries searched within the first hour), each checked by hand and counted at event level: the main topic plus the topics accepted as the same event, from 2 hours before the moment to 24 hours after.",
    "We also searched for shocks split across many small searches, by grouping same-hour searches with the same meaning. This found one more, South Korea’s martial law crisis (92 countries), which was checked by hand and added. Searches for the country’s name alone were not counted. The Myanmar and Kamchatka earthquakes reached 85 and 90 countries, below the top 25.",
    "Each line counts the countries trending every 10 minutes for 3 hours, timed from the third country to start (so one early feed doesn’t set the clock). Types: deaths and outages from a keyword rule and hand labels; politics or conflict and other from the pipeline’s sub-kind rule.",
    "Times are UTC; countries in the same 10-minute refresh tie. The steps color one type at a time and then label the widest shock of each type; 21 of the 25 reached half of their 24-hour countries within an hour of the third country. Outages count every topic of the same event, including searches for an alternative while a service was down (ChatGPT and Gemini) and the services that went down with Cloudflare. Each event card’s description comes from the event’s searches, topics and hand labels; two (Diogo Jota, Chuck Norris) come from news reports.",
    "A shock is a global moment (15 or more countries within an hour of the third) of an unscheduled event; types from hand labels and a keyword rule. Each line merges the topics about the same event, from 2 hours before to 24 hours after. As of 2026-05-17.",
    MAPS,
  ],
  appointments: [
    `${SOURCE}`,
    "An appointment is a global moment (15 or more countries within an hour) that was on the calendar: a match, a ceremony, a launch. Each event counts once, on the day of its scheduled start (or of its first moment). Its reach is the number of countries where any topic about it trended in its window.",
    "Days are UTC days. “Without football” and “without any sport” remove those events and recount. Typical-day figures use full-coverage days only. " + GAPS,
    "Trending Now lists searches that surged compared with their usual interest, not the most searched terms, so these counts measure sudden attention, not search volume. Number of events counts every simultaneous match separately; widest reach counts only how far the day’s biggest event traveled.",
    "The sentences count only the 486 days with full coverage. A scheduled event is a global moment (15 or more countries within an hour of the third) that was planned in advance; each event counts once, on the day of its scheduled start. An event's reach counts every country where any topic about it trended in its window. As of 2026-05-17.",
  ],
  compare: [
    `${SOURCE}`,
    "Reach = countries where any topic about the event trended in its window (2 hours before to 24 hours after). Football matches are identified from their searches (a “team vs team” topic); a match’s other searches, such as each club’s name, are not added, so its count is a lower bound. Finals in the catalogue (the Club World Cup, Champions League and Europa League finals) group all their topics.",
    "Groups: Football is every sport event not identified as another sport; Other sport is an event whose name, sport evidence or Wikidata description points to another sport (NBA, NFL, tennis, the Olympics…); Everything else is the catalogue of events outside sport, checked by hand (ceremonies, elections, launches, religion), without events made of a single topic (such as “Samsung” or “BTS”). Each group shows its five widest.",
    "Football’s widest is a three-way tie at 125 countries: the Club World Cup final, Barcelona vs Inter Milan and the Europa League final; the question uses the Club World Cup final. The Oscars 2026 (81 countries) are outside the top five of Everything else and are shown as a sixth bar, after a gap, for the guess. As of 2026-05-17.",
  ],
  ridge: [
    `${SOURCE}`,
    "A wave is a story that keeps coming back. These 18 are a selection, not every wave: of the 360 topics that met the wave rule (353 under the final rule), only about 57% of a hand-checked sample were real recurring stories, so the chart shows stories from the top of the list ranked by months with 15 or more countries, each checked by hand. The selection favors long-running stories; the three groups are an editorial grouping. Venezuela and Nicolás Maduro are merged. Each row counts, per month, the countries where any of the story’s topics trended at least once.",
    "Partial months are hatched and labeled with their days collected (Nov. 2024 4/30, Sep. 2025 21/30, Dec. 2025 28/31, Jan. 2026 5/31, May 2026 17/31); values there are lower bounds. What brought a story back comes from hand-written notes, else the month’s biggest moment. Labels appear only where the cause of a peak is documented in the searches or in news reports. As of 2026-05-17.",
  ],
  weathermap: [
    `${SOURCE}`,
    `Weather is the only daily ritual the data shows clearly; a search for weekly patterns found only local ones (lottery draws, Friday messages), none in more than 5 countries. Weather counts only “today” searches (“clima”, “tempo”, “天気”…); “weather tomorrow” is left out. Each country’s hour is the local hour with the most weather trends over the archive (20 or more trends). ${FEEDS}`,
    "The map shows world time (UTC) with solar-time meridians; a country lights up when it is 6 a.m. there on its typical clock. 120 countries have 20 or more weather trends. As of 2026-05-17.",
    MAPS,
  ],
  usualday: [
    `${SOURCE}`,
    "Same weather searches as the map. For each local hour, the mean number of countries where a weather trend started, over the 472 fully covered local days (6 a.m.: mean 19.75, median 19). Each row of the grid is one local day; days on or next to a collection gap are light grey.",
    "Hours are each country’s local clock, not UTC. As of 2026-05-17.",
  ],
  holidays: [
    `${SOURCE}`,
    "These are 10 widely observed holidays whose topic groups were checked by hand (54 of 60 sampled topics correct). Halloween, Diwali and Eid al-Adha appear only once in the archive and are left out. Countries are counted per UTC day, from 10 days before each holiday date to 5 days after.",
    "One circle per calendar year: 2024 (collected from Nov. 27 only), 2025 (the full year) and 2026 (until May 17); each spike is drawn in the year of its day. A holiday is “fixed” when it falls on the same calendar date every year (New Year, Christmas, Valentine’s Day, International Women’s Day) and “moving” when a weekday rule or a lunar calendar sets it (Black Friday, Mother’s Day, Easter, Ramadan, Eid al-Fitr, Lunar New Year). Clicking a holiday shows the countries where it trended in any of its windows during the period. A national trend can come from a minority community, travelers or the news. As of 2026-05-17.",
    MAPS,
  ],
  clocks: [
    `${SOURCE}`,
    `One row per country, east at the top, by the capital’s UTC offset on Apr. 21, 2025. Weather = the hour its “today” weather searches usually peak. Pope Francis = its first trend on Apr. 21, 2025, as in the Opening, on the capital’s clock. New Year’s Eve 2025/26 = its peak, for the 48 countries with a clear one (2 or more trends in the peak 10 minutes, no tie).`,
    `World time is UTC (the weather day runs 15:00 to 15:00 UTC so the morning stays in one piece); local time is each country’s wall clock. ${FEEDS} As of 2026-05-17.`,
  ],
  yourturn: [
    `${SOURCE}`,
    "Each hour, a country takes the color of the kind of shared moment it is living: a shock, an appointment, a wave or a ritual. A shared topic is one active in two or more countries that hour. A country in several takes the one it searched most, by Google’s search-volume range for its trend (ties go to the topic shared by more countries), and a shared topic counts for a country only from the hour it started trending there up to 6 hours later; after that, or when its shared topic is none of the four kinds, the country shows its own search in grey. Hidden topics never appear: they are sensitive searches (crime, death, sexual content and the like) seen in two countries or fewer, plus junk entries such as single characters; they still count in totals.",
    "A moment the world shared is a topic that trended in 15 or more countries within an hour. A country was part of it if the topic trended there during that moment. Countries with gaps in Google’s data may look less connected than they were. Countries whose Google list has fewer trends a day, often smaller ones, have fewer chances to join a shared moment, so part of their low share comes from the data.",
    "Shock: the event the country searched most, by the volume range of its largest trend of the event (ties go to the wider event reach, then the earlier date), counted by event and only among hand-verified shocks or those the model labelled with confidence above 0.8.",
    "Appointment: the scheduled event the country searched most, by the same volume rule.",
    "Only here: the share of the topics in the country’s own list that never trended in another country’s list at any time in the 18 months (the piles’ first bin). It is measured as grouped, like the piles: some searches about shared stories were not connected, so it is probably a few points too high.",
    "The piles count each topic once, so the many topics searched in only one country dominate. A country’s share counts the topics in its own list, and the widely shared ones appear in almost every list. That is why the world is about 83% local while a typical country keeps about 21% to itself.",
    "What it kept: three of its most-searched topics that trended only there (5 or more trends; no sport, weather or near-duplicates), shown by its most common search, with a short English description below when there is one.",
    "Wave: the story the country joined in the most months with 15 or more countries (ties go to the story the country searched most, by the same volume rule), shown at the widest of the months it joined.",
    "Ritual: the holiday or the weather the country searched most, by the same volume rule; a holiday counts from 10 days before to 5 days after its date, and the weather shows the country’s usual weather hour, on the day the most countries started a weather search in that same hour, with its most-searched phrasing typed mostly in that country.",
    "Each “See top 10” list ranks the country’s moments of that kind by the same rule as the one shown, and clicking any of them opens the map on the hour of the country’s largest trend of it, with the country outlined and colored by that moment even if it searched something else more that hour. Times are UTC unless marked local; hatched countries are gaps in the data. As of 2026-05-17.",
    "With the keyboard, pick a country from the menu; the arrow keys move the hour and Page Up / Page Down the day.",
    GAPS,
    MAPS,
  ],
};

/** The Methodology panel's HTML for a chart key. */
// every panel ends with a link to the closing section, which holds the shared material
// the end of every panel: links that open "How we made this" at the closest part
const HOW_PARTS = {
  data: "Source and snapshot", topics: "From searches to topics", kinds: "Four kinds of moments", map: "The maps",
  color: "Color", charts: "Why each chart", interaction: "Interactions",
};
const HOW_FOR = {
  opening: ["topics", "map"], local: ["topics"], shocks: ["kinds"], appointments: ["kinds"], compare: ["kinds"],
  ridge: ["kinds"], weathermap: ["kinds", "map"], usualday: ["kinds"],
  holidays: ["kinds"], clocks: ["charts"], yourturn: ["data", "interaction"],
};
export const howLink = (key) => `<p class="m-how">→ How we made this: ${(HOW_FOR[key] || ["data"])
  .map((k) => `<a href="#how-${k}">${HOW_PARTS[k]}</a>`).join(" · ")}</p>`;
export const methodologyHtml = (key) => (METHODS[key] || []).map((p) => `<p>${p}</p>`).join("") + howLink(key);
/** One panel for several charts: each chart's text under a small heading, then one link line (their parts, once). */
export function methodologyGroupHtml(items) {
  const parts = [...new Set(items.flatMap(({ key }) => HOW_FOR[key] || ["data"]))];
  // a paragraph the charts share (the source) is shown once, under the first chart that has it
  const seen = new Set();
  return items.map(({ key, heading }) => `<p class="m-head">${heading}</p>` +
    (METHODS[key] || []).filter((p) => !seen.has(p) && seen.add(p)).map((p) => `<p>${p}</p>`).join("")).join("") +
    `<p class="m-how">→ How we made this: ${parts.map((k) => `<a href="#how-${k}">${HOW_PARTS[k]}</a>`).join(" · ")}</p>`;
}

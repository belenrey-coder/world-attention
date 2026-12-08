// "Methodology" text for every chart, one entry per chart in story order (text: docs/METHODOLOGY_REWRITE.md, part B).
// Each covers: source and collection, what counts, how countries and searches are counted, time rules.

const SOURCE = "The data come from Google Trends’ “Trending Now” lists for 125 countries, which GoogleTrendArchive saved every 10 minutes and published on Hugging Face. We use the snapshot from Nov. 27, 2024, to May 17, 2026 (revision 29ffe37172a0c9b73297493141789d9732eca09b), even though the archive has since been extended to Nov. 13, 2026, because all our hand checks were done on that version. The English topic names, the translations and the short descriptions in Your turn were generated with Claude, an AI model, and we spot-checked them by hand; in Your turn, we only show a description when the model marked it as certain.";
const FEEDS = "All counts use the 125 national lists. The only exception is the usual weather hour in the United States, Canada and Russia, which span several time zones, so for those three countries we use their regional lists, each region on its own clock.";
const MAPS = "Borders come from Natural Earth. Overseas territories are drawn separately, and they appear without data unless they have their own list.";
const GAPS = "Google’s collection has gaps on some days, which are hatched in the charts, and the counts on those days should be read as lower bounds.";

export const METHODS = {
  // Chart-specific text (docs/METHODOLOGY_REWRITE.md, part B); shared material is in Methodology of the article.
  opening: [
    `A country joins the map at the first 10-minute update in which any topic about the death of Pope Francis appears on its Trending Now list. Countries that join in the same update are tied, since the data doesn’t tell us which one came first within those 10 minutes. The event includes the main topic and every topic we accepted as part of the same event, from 2 hours before to 24 hours after. Within 24 hours, 123 of the 125 countries had joined (all except Libya and Yemen): 22 at 07:50 UTC, 67 by 08:00 and 114 by 08:50.`,
    `We checked this event by hand, topic by topic. When we compared what each country’s list showed, we found 21 titles in local languages that the automatic grouping had missed (e.g., “ローマ教皇” in Japan, or “papa” in Spain at 07:50 with more than 500,000 searches), so we added the 13 topics they belong to, following the same rule we used for the other shocks. With these additions, eleven countries joined earlier or joined at all, and the counts went from 20, 63, 109 and 120 to 22, 67, 114 and 123. We also checked the titles under “Searched as” for all 123 countries, and the local time of the 13 countries that span several time zones.`,
    `All times are in UTC. The Vatican announced the death at 07:45 UTC, i.e., 9:45 a.m. in Rome, as reported by <a href="https://x.com/VaticanNews/status/1914273634257940588">Vatican News</a>, while the <a href="https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2025/04/21/250421a.html">Holy See Press Office bulletin</a> gives 9:47 (07:47 UTC), and 07:50 is the first update in which he appears as trending. Local times use each country’s capital on that day (Washington, D.C. for the United States, Brasília for Brazil and Moscow for Russia), so at 07:50 UTC it was 3:50 a.m. in Washington and 12:50 a.m. in Los Angeles.`,
    `“Searched as” shows up to three titles about the Pope that were trending in each country when it joined, first the titles in the local language and then the most searched ones. Since the archive doesn’t save the order of each list, we don’t claim which title appeared first. Titles appear in lower case, as they were saved, and 33 of the 123 countries had no title in their own language, because many people search for world news in English.`,
    `We used a map and a column of squares because they answer different questions: the map shows where, and the squares show how many countries and how fast. Each square is one country and each column one 10-minute update, so the height of a column is its count, which is easier to compare than color (Cleveland & McGill, 1984). The map and the squares are linked, so pointing at one highlights the other (Becker & Cleveland, 1987), which also makes very small countries such as Vatican City easy to select. Darker squares joined earlier, following the article’s palette for amounts.`,
    `This chart can’t show population, since each country counts once regardless of its size. Also, a country whose list updates less often may appear later than when people actually started searching, and some titles in local languages may still be missing from the event.`,
  ],
  local: [
    SOURCE,
    `A topic groups every search that Google’s lists file under the same subject, and we merged those groups across languages, so that every spelling and language of the same thing counts once (683,397 topics in 18 months). We then count, for each topic, the countries where it ever appeared as trending, each country once, and place it in one of three piles: 1 country, 2 to 14, or 15 or more. The shares depend on what we count as a topic. With our grouping, 84.9% of topics trended in one country, while with the raw searches, without merging them, it would be 82.0%, and if we only counted topics that trended at least 3 times, it would drop to 50.1%, because many local topics are one-time spikes.`,
    `The falling words are a fixed random sample of real searches from each pile, shown as the most common way each topic was searched, with an English translation when it’s different. Every sampled topic trended at least 3 times, and we left out junk entries, hidden topics, and people who trended in fewer than 15 countries, to protect private individuals. We chose the two examples under each pile by hand, from the same piles.`,
    `The shares are estimates, since our grouping is not perfect: some searches about the same story were not merged, which makes topics look more local than they are, and others were merged by mistake, which does the opposite. To measure this, we checked by hand a random sample of 50 possible missed matches, and about half of them were the same story. After correcting for both errors, about 83% of topics were local (between 81% and 85%). Before the correction, there were 579,959 local topics, 92,204 in 2 to 14 countries and 11,234 in 15 or more.`,
    `The height of each pile is proportional to its best estimate (about 83, 15 and 2), and each pile shows its range below the number: 81% to 85% for one country, 13% to 17% for 2 to 14, and 1.6% to 1.9% for 15 or more. The smallest pile is drawn at least one line tall so it stays visible. Data as of May 17, 2026.`,
  ],
  shocks: [
    SOURCE,
    `We call a global moment any topic that trended in 15 or more countries within one hour, and a shock any global moment that nobody scheduled. This chart shows 25 shocks, the top 5% of the estimated 474 (25 of the 589 that the rule found), and we checked each one by hand. When two shocks tied at the cutoff, we kept the one that more countries searched within the first hour. Each shock is counted as an event, i.e., its main topic plus all the topics we accepted as the same event, from 2 hours before the moment to 24 hours after.`,
    `Since the automatic grouping can split one event into many small searches, we also looked for shocks that were missed for that reason, by grouping searches from the same hour that meant the same thing. This found one more, South Korea’s martial law crisis (92 countries), which we checked by hand and added, without counting searches for the country’s name alone. The Myanmar and Kamchatka earthquakes reached 85 and 90 countries, which is below the top 25.`,
    `Each line counts the countries where the shock was trending every 10 minutes for 3 hours, starting from the third country to search for it, so that a single early list doesn’t set the clock. Deaths and outages were identified with a keyword rule and hand labels, and politics or conflict and other shocks with the pipeline’s classification.`,
    `Times are in UTC, and countries in the same 10-minute update are tied. As you scroll, the chart colors one type at a time and then labels the widest shock of each type, and 21 of the 25 reached half of their countries within an hour of the third. For outages, we count every topic of the same event, including searches for an alternative while a service was down (e.g., Gemini while ChatGPT was down) and the services that went down together with Cloudflare. Each card’s description comes from the event’s searches, topics and hand labels, except for two (Diogo Jota and Chuck Norris), which come from news reports. Data as of May 17, 2026.`,
    MAPS,
  ],
  appointments: [
    SOURCE,
    `An appointment is a global moment (15 or more countries within an hour) that was on the calendar, such as a match, a ceremony or a launch. Each event is counted once, on the day it was scheduled to start (or the day of its first moment), and its reach is the number of countries where any topic about it trended in that window.`,
    `Days are in UTC. The “Without football” and “Without any sport” options remove those events and count again, and the figures for a typical day only use days with full data. ${GAPS}`,
    `Trending Now lists searches that grew suddenly compared with their usual interest, not the most searched terms, so these counts measure sudden attention rather than search volume. This is why we offer two measures: the number of events counts every match separately, even when many are played at the same time, while the widest reach only counts how far the day’s biggest event traveled.`,
    `The numbers in the text only count the 486 days with full data. Data as of May 17, 2026.`,
  ],
  compare: [
    SOURCE,
    `Reach is the number of countries where any topic about the event trended in its window, from 2 hours before to 24 hours after. We identified football matches from their searches (a “team vs team” topic), but we didn’t add the match’s other searches, such as each club’s name, so its count is a lower bound. The finals in our catalogue (the Club World Cup, Champions League and Europa League finals) include all their topics.`,
    `The groups are defined as follows: Football is any sport event that we didn’t identify as another sport; Other sport is any event whose name, sport evidence or Wikidata description points to another sport (e.g., NBA, NFL, tennis or the Olympics); and Everything else is our catalogue of events outside sport, which we checked by hand (ceremonies, elections, launches and religious events), leaving out events made of a single topic, such as “Samsung” or “BTS”. Each group shows its five widest events.`,
    `The widest football match is a three-way tie at 125 countries between the Club World Cup final, Barcelona vs Inter Milan and the Europa League final, and the question uses the Club World Cup final. The Oscars 2026 (81 countries) are not among the five widest of Everything else, so we show them as a sixth bar, after a gap, for the guess. Data as of May 17, 2026.`,
  ],
  ridge: [
    SOURCE,
    `A wave is a story that keeps coming back. These 18 stories are a selection, not all the waves: of the 360 topics that met our wave rule (353 under the final rule), only about 57% of a sample we checked by hand were real recurring stories, so the chart shows stories from the top of the list, ranked by the number of months with 15 or more countries, each checked by hand. This means the selection favors long-running stories. The three groups are our own editorial grouping, and Venezuela and Nicolás Maduro are merged into one story. Each row counts, for each month, the countries where any topic of the story trended at least once.`,
    `Months with incomplete data are hatched and labeled with the number of days collected (Nov. 2024: 4 of 30, Sep. 2025: 21 of 30, Dec. 2025: 28 of 31, Jan. 2026: 5 of 31, May 2026: 17 of 31), and their values are lower bounds. What brought a story back comes from notes we wrote by hand or, when there are none, from the biggest moment of that month, and we only label a peak when its cause is documented in the searches or in news reports. Data as of May 17, 2026.`,
  ],
  weathermap: [
    SOURCE,
    `Weather is the only daily ritual that the data shows clearly, since when we looked for weekly patterns we only found local ones (lottery draws or Friday messages), none of them in more than 5 countries. We only count searches about today’s weather (“clima”, “tempo”, “天気”…), leaving out searches such as “weather tomorrow”, and each country’s hour is the local hour with the most weather trends across the archive (for countries with 20 or more of them). ${FEEDS}`,
    `The map shows world time (UTC) with lines of solar time, and a country lights up when it’s 6 a.m. there on its usual clock. 120 countries have 20 or more weather trends. Data as of May 17, 2026.`,
    MAPS,
  ],
  usualday: [
    SOURCE,
    `This chart uses the same weather searches as the map. For each local hour, we show the average number of countries where a weather trend started, over the 472 local days with full data (at 6 a.m., the average is 19.75 and the median 19). Each row of the grid below is one local day, and the days on or next to a gap in the data are light grey.`,
    `Hours are each country’s local time, not UTC. Data as of May 17, 2026.`,
  ],
  holidays: [
    SOURCE,
    `These are 10 widely celebrated holidays whose topic groups we checked by hand (54 of 60 sampled topics were correct). Halloween, Diwali and Eid al-Adha only appear once in the archive, so we left them out. We count countries per UTC day, from 10 days before each holiday to 5 days after.`,
    `There is one circle per calendar year: 2024 (only from Nov. 27), 2025 (the whole year) and 2026 (until May 17), and each spike is drawn in the year of its day. A holiday is “fixed” when it falls on the same date every year (New Year, Christmas, Valentine’s Day and International Women’s Day), and “moving” when its date depends on a weekday or a lunar calendar (Black Friday, Mother’s Day, Easter, Ramadan, Eid al-Fitr and Lunar New Year). Clicking a holiday shows the countries where it trended in any of its windows. Note that a holiday trending in a country can come from a minority community, travelers or the news. Data as of May 17, 2026.`,
    MAPS,
  ],
  clocks: [
    SOURCE,
    `Each row is a country, ordered from east (top) to west (bottom) by its capital’s UTC offset on April 21, 2025. For the weather, each dot is the hour when the country’s searches about today’s weather usually peak; for Pope Francis, it’s the moment the country first had him trending on April 21, 2025, as in the opening, on its capital’s clock; and for New Year’s Eve 2025/26, it’s the country’s peak, only for the 48 countries with a clear one (2 or more trends in the peak 10 minutes, with no tie).`,
    `World time is UTC (for the weather, the day runs from 15:00 to 15:00 UTC, so that the morning isn’t split in two), and local time is each country’s own clock. ${FEEDS} Data as of May 17, 2026.`,
  ],
  yourturn: [
    SOURCE,
    `Each hour, a country takes the color of the kind of shared moment it was living: a shock, an appointment, a wave or a ritual. A topic counts as shared when it’s active in two or more countries in that hour, and when a country is part of several, it takes the one it searched the most, according to Google’s search-volume range for each trend (ties go to the topic shared by more countries). A shared topic only counts for a country from the hour it started trending there until 6 hours later, and after that, or when its shared topic doesn’t belong to any of the four kinds, the country shows its own search in grey. We never show hidden topics, i.e., sensitive searches (such as crime, death or sexual content) seen in two countries or fewer, and junk entries such as single characters, but they still count in the totals.`,
    `A moment the world shared is a topic that trended in 15 or more countries within an hour, and a country was part of it if the topic was trending there during that moment. The typical country, shown under each country’s number, is the median of the 125 countries. Countries with gaps in Google’s data may look less connected than they were, and so do countries whose lists have fewer trends a day, often smaller ones, since they have fewer chances to join a shared moment, which means part of their low share comes from the data.`,
    `For each kind, the card shows the country’s biggest moment. The shock is the event the country searched the most, according to the volume range of its largest trend (ties go to the event with the wider reach, and then to the earlier one), only among the shocks we checked by hand or those the model labelled with a confidence above 0.8. The appointment is the scheduled event the country searched the most, with the same volume rule. The wave is the story the country joined in the most months with 15 or more countries (ties go to the story the country searched the most), shown in the widest of those months. The ritual is the holiday or the weather that the country searched the most; a holiday counts from 10 days before to 5 days after its date, and the weather shows the country’s usual weather hour, on the day when the most countries started a weather search at that same hour, with the phrasing most searched in that country.`,
    `Under “What it kept to itself”, the share is the percentage of topics in the country’s list that never trended in any other country during the 18 months. It is measured with our grouping, like the piles, so it’s probably a few points too high, since some searches about shared stories were not connected. This number is lower than the piles’ 83% because of how each one counts: the piles count each topic once, so the many topics searched in only one country dominate, while a country’s share counts the topics in its own list, and the most shared ones appear in almost every list. This is why the world is about 83% local, while a typical country keeps about 21% of its topics to itself. The three topics are among its most searched topics that trended only there (5 or more trends, with no sport, weather or near-duplicates), shown by their most common search, with a short English description below when there is one.`,
    `Each “See top 10” list ranks the country’s moments of that kind with the same rule as the one shown, and clicking any of them opens the map at the hour of the country’s largest trend, with the country outlined and colored by that moment, even if it searched something else more at that hour. Times are in UTC unless marked as local, and hatched countries have gaps in the data. With the keyboard, you can pick a country from the menu, move the hour with the arrow keys, and change the day with Page Up and Page Down. Data as of May 17, 2026.`,
    GAPS,
    MAPS,
  ],
};

/** The Methodology panel's HTML for a chart key. */
// every panel ends with a link to the closing section, which holds the shared material
// the end of every panel: links that open "Methodology of the article" at the closest part
const HOW_PARTS = {
  data: "The data: Google’s trending lists", topics: "Grouping searches into topics", kinds: "Sorting moments into four kinds",
  map: "Map projection and borders", color: "Color choices", charts: "Chart decisions", interaction: "Interaction decisions",
};
const HOW_FOR = {
  opening: ["topics", "map"], local: ["topics"], shocks: ["kinds"], appointments: ["kinds"], compare: ["kinds"],
  ridge: ["kinds"], weathermap: ["kinds", "map"], usualday: ["kinds"],
  holidays: ["kinds"], clocks: ["charts"], yourturn: ["data", "interaction"],
};
export const howLink = (key) => `<p class="m-how">→ Methodology of the article: ${(HOW_FOR[key] || ["data"])
  .map((k) => `<a href="#how-${k}">${HOW_PARTS[k]}</a>`).join(" · ")}</p>`;
export const methodologyHtml = (key) => (METHODS[key] || []).map((p) => `<p>${p}</p>`).join("") + howLink(key);
/** One panel for several charts: each chart's text under a small heading, then one link line (their parts, once). */
export function methodologyGroupHtml(items) {
  const parts = [...new Set(items.flatMap(({ key }) => HOW_FOR[key] || ["data"]))];
  // a paragraph the charts share (the source) is shown once, under the first chart that has it
  const seen = new Set();
  return items.map(({ key, heading }) => `<p class="m-head">${heading}</p>` +
    (METHODS[key] || []).filter((p) => !seen.has(p) && seen.add(p)).map((p) => `<p>${p}</p>`).join("")).join("") +
    `<p class="m-how">→ Methodology of the article: ${parts.map((k) => `<a href="#how-${k}">${HOW_PARTS[k]}</a>`).join(" · ")}</p>`;
}

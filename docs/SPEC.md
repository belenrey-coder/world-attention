# All at Once: Interaction and Build Spec

Nov 26, 2026 · @Someone

## How to use this spec

This is the build contract for the article: every chart, what readers see, what they can do, when things move, and how it degrades on phones, keyboards and reduced motion. The final boards on the design canvas are the visual reference; where a board and this doc disagree, this doc wins. Each chapter lists its data, its scroll steps, its interactions (trigger → behavior), its states, and its phone, keyboard and reduced-motion versions.

**Story order (8 chapters):** Opening · Most searches stay home · Shocks · Appointments · Waves · Rituals · Closing · Your turn · How we made this. Cut and not to be built: the Gemini twist, the bridge from Appointments to Shocks, "is it down?", and "weather tomorrow".

**Writing rule: one anchor for "global" (Belen, Dec. 1).** The main text always starts from the piles: the 1.6% of topics that reached 15 or more countries. Each chapter then states its own extra condition in plain words: shocks reached 15+ countries within an hour, unscheduled, outside sport; appointments reached 15+ within an hour and were on the calendar; waves reached 15+ countries in at least 3 separate months; rituals come back on a clock or a calendar. The term "global moment" and the count 7,999 appear only in Methodology panels and How we made this. The four kinds are "four ways" of traveling, never four groups that add up to the 1.6%. Shocks and appointments are counted as events ("this happened about 470 times"), not topics.

**Prologue merged (Belen, Dec. 1).** The Opening and "Most searches stay local" become one continuous prologue with no chapter title or kicker between them. Sequence: map (4 steps) → "The case of Pope Francis was unusual. Over the 18 months analyzed, about 683,000 topics trended somewhere in the 125 countries of the dataset." → "So how often does the whole world search for the same thing?" → guess "What share of trending topics do you think never left their own country?" → the piles (rain, then sorted; step 2 reveals the answer) → "That 1.6% is where the rest of this story lives. The searches that crossed borders did so in four ways:" + the four kinds (one per scroll) + "The rest of this story is about those four." The old closing block after the map ("How often does the whole world… four ways") is removed so the four kinds appear once. No hint before the guess (Kim, Reinecke & Hullman, 2017).

**Headings and chart titles (Belen, Dec. 1).** Each chapter has one heading only, the kind of moment in black bold (Shocks, Appointments, Waves, Rituals; the closing and Your turn keep their names). No numbered kicker and no interpretive tagline. Chart titles describe what the chart shows (what is counted, over what period); interpretation stays in the text and the scroll steps. Percentages in the main text must use the same base as the number next to them: the Shocks text says "about 470" and shows "the top 5%, the 25 that reached the most countries" (5% of the estimated 474, ties kept). The main text uses percentages, not "X in Y" phrasings.

**Chart titles (final, Dec. 1).** Opening map: "Pope Francis on Google's trending lists, April 21, 2025" / "Each country shaded by the 10-minute refresh in which he first appeared (UTC)". Piles: "Trending topics by number of countries reached, Nov. 2024–May 2026". Shocks: "The top 5% of shocks in 18 months" / "Each line is one event, timed from the third country to start searching." Appointments calendar: "Scheduled events that trended in 15 or more countries, by day". Appointments comparison: "Countries reached by scheduled events". Waves: "Some recurring stories: countries reached each month". Rituals: "Countries where it is 6 a.m., hour by hour, and where weather searches peak"; "Countries where weather starts trending, by local hour"; "Countries searching each holiday, by day, across the 18-month period". Closing: "Three searches on world time and local time: the weather, Pope Francis and New Year's Eve". Your turn: "What each country was searching, hour by hour". Other subtitles stay as they are.

**Shocks legend and toggle (Belen, Dec. 1).** The legend (types) and the measure toggle are visible from the start of the chart, not only after step 5; scroll steps still drive the colors, and a step change clears any filter the reader set.

**Methodology and Show the data, one style (Belen, Dec. 1).** Every Methodology toggle in the article uses the Opening's style: the same button, and a panel that opens at full stage width in two columns at 15 px, ending with its link into How we made this. Show the data tables are plain, sortable HTML tables with no download: remove every CSV download link (and the download of sampled searches). This overrides any "+ CSV" mention in the chapter tables.

## Global rules

**Color.** Two schemes, one job each. Nothing else gets a hue.

| Role | Scheme | Values |
| --- | --- | --- |
| How many countries (scale, ordered) | PuBu | #ECE7F2 · #D0D1E6 · #A6BDDB · #74A9CF · #3690C0 · #0570B0 · #023858 |
| Which topic or kind (identity) | GnBu steps | deep #084081 · blue #0868AC · sky #43A2CA · teal #2E9A8C · green #5BAA6E · aqua #7BCCC4 · mint #A8DDB5 |
| Ink, muted text, faint text | neutral | #121A26 · #5B6675 · #8A94A3 |
| Rules, land, gaps, context marks | neutral | rule #DDE3EA · land #E9ECEF · gap #F3F4F7 · context lines #CDD3DA · other data #C5CAD6 |

Topic colors are always labeled directly; color is never the only cue. Missing or partial data is hatched (45°, #DDE1E7 on white) and labeled with its days (e.g. "5/31 days").

**Type.** Headlines and body: Source Serif 4 (body 18–20 px, line-height 1.5). Labels, captions, controls: Libre Franklin (11–14 px). Kickers: Libre Franklin 800, uppercase, letter-spacing .06em.

**Layout.** Text column 640 px; charts 1,100 px wide on desktop. Desktop only (confirmed with the professor, Nov. 26): design and test for 1280–1920 px wide screens, minimum 1024 px. The "Phones" notes in each chapter are no longer required. Below 1024 px, show the article as is with a one-line note: "Best read on a computer." Scroll steps sit in a text card on the left of a sticky chart.

**Motion.** One rule: motion only presents a change; the end state is always static and readable.

- Default transition 600 ms, cubic-in-out; color-only changes 300 ms.
- A step change starts when its text card crosses 50% of the viewport (Scrollama offset 0.5) and reverses when scrolling back.
- Nothing moves position between scroll steps unless the spec says so; steps change emphasis, color or axis only.
- `prefers-reduced-motion`: no tweening. Steps cut straight to their end state; autoplay is off and replaced by a Play button.

**Interaction.** Everything that works on hover also works on click; click targets are at least 32 px. Tooltips follow the pointer. Escape closes any tooltip, card or open row. Every chart has two toggles side by side: "Show the data" (a plain HTML table) and "Methodology" (how the chart was made: source, what counts, how countries and searches are counted, time rules), and an `aria-label` sentence stating its takeaway.

**Keyboard.** Tab moves through controls in reading order; arrow keys move through marks inside a focused chart (countries, lines, rows, days); Enter opens; Escape closes. A visible focus ring (2 px #121A26).

**Data.** Charts read small, aggregated JSON files built from the pipeline. Nothing private is ever published: no API keys, samples, verification or review files, shocks.json, data/export, SHOCK\_VALIDATION reports, CSV or parquet. Every chart file carries its source note and as-of date.

## Chapter 0 · Title screen and Opening (v2, Belen, Nov. 26)

The article opens on a quiet title screen, then tells the Pope Francis morning in three scroll steps on a map and a square chart that share one screen.

**Title screen (first view).** Only the title and subtitle, centered vertically and horizontally on a white page:

- Title: **All at Once**
- Subtitle: *The world rarely searches for the same thing, and when it does, it happens in four ways.*
- Below, in small Libre Franklin (12 px, #5B6675): "Data: Google Trends · Trending Now, via GoogleTrendArchive \[link to the dataset on Hugging Face\] · 18 months, Nov. 27, 2024 – May 17, 2026 · 125 countries". The link opens in a new tab.
- A small "Scroll ↓" cue at the bottom (fades out after the first scroll).

**Header (on first scroll).** The title and subtitle move up and shrink into the article header (600 ms); the byline appears under them: "By Belen Reyes · Dec. 10, 2026". The data line stays under the byline. Reduced motion: the header is shown in place, no movement.

**Data:** `opening.json`, one row per country: ISO code, name, first-trending refresh (UTC; 07:50, 08:00 … 08:50, Later), minutes after the first refresh, local time in the reference city, reference city name, and the search as typed in that country (see the checks below).

**Layout.** One sticky graphic that fits a single screen: the Equal Earth map (about 760 px wide, the size of the Your turn map) with the square chart directly under it (about 180 px tall). The step paragraphs stack in a text column above the graphic: each new paragraph appears below the previous ones, which stay visible in muted grey (#5B6675).

| Step | Text (accumulates) | Map and squares | Timing |
| --- | --- | --- | --- |
| 1 | "Just before 7:50 a.m. Greenwich time on April 21, 2025, the Vatican announced that Pope Francis had died. When Google next refreshed its lists of what was trending, he was already on them in 22 countries." | The 22 countries of the 07:50 refresh fill (darkest PuBu); their column of 22 squares drops in | 700 ms |
| 2 | "Ten minutes later it was 67." | The 08:00 countries fill; their squares drop in; counter 67 | 700 ms |
| 3 | "Within the hour, 114." | The 08:10 to 08:50 refreshes fill in order; squares drop in column by column; counter 114 | 5 × 500 ms |
| After the steps | Step 4 adds: "By the end of the day, 123 countries had searched for him." | The "Later" countries fill (up to 123 in 24 hours) with the note "123 by the end of the day"; then ▶ Replay the moment, Show the data and Methodology appear | 600 ms |

**Replay the moment.** Reruns steps 1–3 on the graphic without scrolling (about 6 s); a scrubber lets readers stop at any refresh.

**Show the data · Methodology** (two toggles side by side, under every chart in the article). Methodology for this chart covers: the source and collection (national Trending Now feeds, refreshed every 10 minutes, so countries in the same refresh tie); what counts as trending (the topic appears on a country's list); the merged topic (all spellings and languages of Pope Francis count as one); how countries are counted (125 in the archive, 123 where he trended within 24 hours; not Libya or Yemen); UTC; and the local-time rule below.

**Find your country.** Search box (125 countries). Result sentence, generated from the data, always with UTC first: "In Mexico, Pope Francis started trending at 08:20 UTC (2:20 a.m. Mexico City time), thirty minutes after the first countries. By then, 101 of the 123 countries were already searching." First-refresh countries read "…at 07:50 UTC (…), among the first 22 countries." The country gets the selection outline.

**Tooltip (hover or tap).** Three lines only, no commentary:

- **Mexico · 08:20 UTC**
- 2:20 a.m. local time (Mexico City)
- Searched as "pope francis" (Mexico's only Pope title at 08:20)

**Selection outline.** White, 2.5 px, on the selected country and its square (Belen's choice). On the palest fills (08:40 and later) add a 1 px #5B6675 outer ring so the white edge stays visible.

**Vatican City label.** Placed in the sea (south of Sardinia, in the Tyrrhenian Sea), with a thin leader line to the Vatican dot, so no country is covered.

**Checks for Claude Code before building.**

1. *Searched as.* The current site shows the English topic name or the wrong language (Mexico "pope francis", Japan "papa francesco"). Use the trend title exactly as it appeared in that country's own feed at its first-trending refresh (for Japan, e.g., "フランシスコ教皇" or "ローマ教皇"). If a country had several titles, show the first. If the raw title is missing, drop the line rather than guess. Report every country where the title is not in a local language.
2. *Local time.* Google's feeds are national, so the data has no city. Rule: each country's local time uses its capital's time zone on that date (Washington, D.C. for the US, not Chicago; Brasília for Brazil, not São Paulo; Mexico City; Moscow; Canberra; Ottawa). The tooltip always says "local time (capital)". Note in Methodology: "In countries with several time zones the clock differed elsewhere; at 07:50 UTC it was 3:50 a.m. in Washington and 12:50 a.m. in Los Angeles."

**Decided after the checks (Nov. 26).** "Searched as" lists every Pope title that trended in that country at its first refresh (up to 3), local-language titles first, then by searches, joined with " · ". No single title is picked, because the archive does not record feed order and ties produced odd winners (Italy showed a German title). Titles stay lower case, as the archive stores them. Methodology says: "Titles appear as they trended in each country's feed; many countries search world news in English." The 21 local-language titles added to the Pope Francis topic are listed in Methodology.

**Closing text of the chapter** (after the graphic):

> How often does the whole world search for the same thing? Less than you might think. In 18 months of trending searches, most topics never left the country where they started. The ones that traveled did so in one of four ways:
>
> - SHOCKS · news nobody saw coming, like the death of Pope Francis
> - APPOINTMENTS · events everyone had on the calendar, like the Champions League final
> - WAVES · stories that keep coming back, like Iran
> - RITUALS · habits repeated every day or every year, like checking the weather each morning, or Christmas
>
> The rest of this story is about those four.

Format: the four labels in small caps sans (the chapter kicker style), definitions in the body serif, no bold. They appear one per scroll step, then stay together; the closing line appears last.

**Keyboard.** Arrow keys move country by country in order of refresh; Enter pins the tooltip. **Reduced motion.** Steps cut to their filled state; Replay steps one refresh per press.

### Methodology panel · Opening (chart-specific only)

Shown under the Opening graphic, full stage width, two columns. Shared material (data, topics, models, map, color, design principles, biases, references) lives in How we made this; the panel ends with a link to it.

**What a country joining means.** A country joins at the first 10-minute refresh in which any topic of the Pope Francis event appears on its national Trending Now list. Countries in the same refresh tie; we cannot order them within it. The event is moment 671190 plus the topics accepted as the same event, from 2 hours before to 24 hours after. 123 of the 125 countries joined within 24 hours (not Libya or Yemen): 22 at 07:50 UTC, 67 by 08:00, 114 by 08:50.

**Checked by hand for this chart.** The event group was reviewed topic by topic. A country-by-country check of what each feed showed found 21 local-language titles the automatic grouping had missed (e.g. Japan "ローマ教皇", Spain "papa" at 07:50 with 500k searches); we added their 13 whole topics, the same rule as the other 59 shocks. Eleven countries moved earlier or joined, and the counts went from 20 / 63 / 109 / 120 to 22 / 67 / 114 / 123. We also checked "searched as" for all 123 countries and the local time of the 13 countries with several time zones.

**Time.** All times are UTC. The announcement time, 07:45 UTC, is 9:45 a.m. in Rome as reported by Vatican News; the Holy See Press Office bulletin gives 9:47 (07:47 UTC). 07:50 is the first refresh that shows him trending. Local time uses each country's capital on that date (Washington, D.C. for the United States, Brasília for Brazil, Moscow for Russia); at 07:50 UTC it was 3:50 a.m. in Washington and 12:50 a.m. in Los Angeles.

**"Searched as."** Up to three Pope titles that trended in that country at its first refresh, local-language titles first, then by searches. The archive does not record a feed's order, so we do not claim which came first. Titles appear as they trended, in lower case; 33 of 123 countries had no local-language title, because many search world news in English.

**Why a map and squares.** The map answers where; the squares answer how many and how fast. One square per country, one column per refresh, so each column's height is its count, read by length rather than by color (Cleveland & McGill, 1984). Map and squares are linked, so pointing at either highlights both (Becker & Cleveland, 1987); this also gives microstates such as Vatican City a target large enough to click. Darker means earlier, on the article's scale palette.

**What this chart cannot show.** Each country counts once, whatever its population. A feed that refreshes less often may join later than its people did. Other local titles may still be missing from the event.

→ How we made this (data, topics, models, map, color, design and references)

## Chapter 1 · Most searches stay local

Pope Francis was the exception: of about 683,000 topics that trended in 18 months, 84.9% never left one country, 13.5% reached 2 to 14, and 1.6% reached 15 or more.

**Data:** `local.json` (STORY\_NUMBERS): three groups with topic counts (579,959 · 92,204 · 11,234) and shares, plus a sample of real searches per group with translation and countries. **Visual:** three piles of real search words, heights proportional to share (84.9 : 13.5 : 1.6), words in grey #BCC4CF with highlighted examples in PuBu; big number + label above each pile; two named examples per pile.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Guess first | Before the piles | Slider "What share of trending topics never left one country?" (0–100%). Submit reveals the answer next to the guess. "Skip" link | Reveal 600 ms |
| Scroll step 1 · rain | Step card at 50% | Real searches fall from the top | Words fall over about 3 s, staggered |
| Scroll step 2 · settled | Step card at 50% | Words settle into three piles; numbers and labels fade in; Pope Francis highlighted in the 1.6% pile | 800 ms settle, labels 300 ms after |
| ↻ Replay the rain | Click | Reruns step 1 → 2 | About 4 s |
| Hover / tap a search | Pointer or tap a word | Tooltip: original search · English translation · "Trended in N countries: …" · which pile | 150 ms |
| Find a topic | Type a search | Matching word lights up (PuBu #0570B0), all others dim to 30%; card says which pile and how many countries | 300 ms |
| Show the data | Click | Three-row table + download of the sampled searches | Instant |

**States.** Before scroll: empty area with the three labels hidden. Settled: final piles. Search with no match: "Not in our sample; try another word".

**Keyboard.** Tab to each pile; arrows step through words; Enter opens the tooltip. **Reduced motion.** No rain; the settled piles show directly, with Replay hidden.

Not built on purpose: a share-of-slots toggle, the per-country localness ranking (it belongs to Your turn). Bridge sentence: "So when the whole world searches for the same thing, it is the exception."

## Chapter 2 · Shocks

Most shocks reach half their countries within an hour: of the top 5% of shocks (the 25 widest, 5% of the estimated 474, ties kept), each checked by hand, 21 did. They are 17 deaths, 7 outages and 1 moment of politics or conflict.

**Data:** `shocks_chart.json` (to be derived from the pipeline's chart\_top60; see open decisions in the build plan): per shock its name, date, type, countries reached (event level), countries within 1 hour, minutes to half, and a curve of countries every 10 minutes for 3 hours, timed from the third country. **Visual:** step-line chart, x = 0 to 3 hours from the third country, y = countries reached (0–125). Context lines #CDD3DA, 1 px. Types (GnBu): death #084081, outage #43A2CA, politics or conflict #5BAA6E, other #8A94A3. Highlighted lines 3 px with direct labels at the right edge.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Scroll step 1 · four stories | Step card at 50% | 26 lines in context grey; four in their type color with labels: ChatGPT down and Pope Francis (tied as the widest, 123 countries; Pope Francis with half in 10 min), Diogo Jota (slow start, then 122), Venezuela (kept spreading) | Lines draw left to right on first entry, 1.2 s |
| Scroll step 2 · what they were | Step card at 50% | Every line takes its type color; the legend turns into counts (17 deaths, 7 outages, 1 politics or conflict). Nothing moves | Color 300 ms |
| Hover / tap · nearest line | Pointer near any line (Voronoi), or tap | That line goes 3 px and dark; tooltip: name · type · date · countries in 24 h | 150 ms |
| Find a shock | Search box ("e.g. Ozzy") | Matching line highlighted, others fade to 15% | 300 ms |
| Legend as filter | Tap a legend item (after step 2) | Keeps that type in color, fades the rest; tap again to clear | 300 ms |
| Measure toggle | "Countries reached" / "Share of its final reach" | Only the y-axis rescales (0–125 ↔ 0–100%); lines keep their x positions | 600 ms |
| Click a line | Click or Enter | Event card: name · type · date and first trending time · countries in 24 h and within 1 hour · minutes to half · ▶ Replay it on the opening map (same encoding as Chapter 0) | Card 300 ms; replay as Chapter 0 |
| Show the data | Click | 25-row sortable table + CSV | Instant |

**States.** Default: step 1. Filtered: one type in color. Selected: one line + card. Reset button appears whenever a filter, search or selection is active.

**Keyboard.** Arrow keys move through the 25 lines in order of reach; Enter opens the card; Escape closes. **Reduced motion.** No line drawing; step changes are instant.

Not built on purpose: zoom on the time axis, free re-sorting. The Gemini twist is cut.

## Chapter 3 · Appointments

Nine in ten global moments were scheduled (7,236 of 7,999), and 98% of those were sport; on 481 of 486 days at least one scheduled event trended in 15 or more countries.

**Data:** `appointments_daily.json` (per UTC day: event count at 15+ countries, widest event's reach, the same two numbers without football and without any sport, gap flag, top events with real searches) and `appointments_compare.json` (event reach for the comparison). **Visual 1:** calendar of 486 days, one square per day, rows Mon–Sun, columns by week, month labels. Count bins: 0 · 1–4 · 5–9 · 10–19 · 20–29 · 30+ (PuBu); reach bins: 15–49 · 50–79 · 80–99 · 100–114 · 115–125. Gap days hatched. **Visual 2:** the comparison bars.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Step 1 · the calendar | Step card at 50% | Calendar fills week by week; caption "On a typical day there were 13" | Fill 1.2 s, left to right |
| Step 2 · weekends | Step card at 50% | Saturday and Sunday rows stay full strength, weekdays dim to 40%; row labels show averages (24 on Saturday, 7 on Monday) | 300 ms |
| Step 3 · the whole world | Step card at 50% | Switches to widest reach; days over 100 countries outlined (204 days, 199 football). Note: "The news did that 15 times" | 600 ms color |
| Step 4 · the exceptions | Step card at 50% | Non-sport days outlined and labeled: the Oscars, the inauguration, the conclave | 300 ms |
| Filter (unlocks after step 4) | Everything · Without football · Without any sport | Recolors days; sentence updates: 481 → 422 → 61 of 486 days; typical day 13 → 2 | 600 ms |
| Measure toggle | Number of events · Widest reach | Swaps the bins and legend | 600 ms |
| Hover / tap a day | Pointer or tap | Tooltip: date and weekday · number of events · widest event and its reach · up to 3 real searches | 150 ms |
| Caveat box | Always visible after the calendar | Google Trends catches sudden jumps, so football may look more dominant than it is; ▸ How we measured this expands | Expand 300 ms |
| Comparison · guess first | Reader drags a bar | "Real Madrid vs Rayo Vallecano trended in 123 countries. How many searched the Oscars?" Bar follows the drag; Reveal button | Instant |
| Comparison · reveal | Click Reveal (or skip) | Answer: Oscars 81; then the grouped bars (5 widest league matches, 5 widest other sport, 15 non-sport) with the guess marker and a dashed line for a typical match (35 countries) | Bars grow 600 ms |

**States.** Default: count view, Everything. Gap days hatched in every view. Comparison before guess: only the Real Madrid bar and an empty Oscars bar.

**Keyboard.** Arrows move day by day in the calendar; the guess bar takes left and right arrows (step 1 country). **Reduced motion.** No fills; steps cut to their states.

Open: the comparison chart may be replaced (board 3e option A: the 20 widest scheduled events, 15 of them Real Madrid or Barcelona). Build the guess-first version until Belen decides. The bridge to Shocks is cut.

### Appointments v2 (Belen, Dec. 1)

**Calendar labels.** Event labels (the conclave, the Oscars, the inauguration) sit outside the calendar, in the margin above or below, with thin leader lines to their day. No label covers a square.

**Years.** Month labels show the year at every January and at the first month: "Nov 2024", "Jan 2025", "Jan 2026". A thin vertical rule (#DDE3EA, 1 px) marks each January 1 across the calendar, with the year written above the rule, so the coverage of 2024, 2025 and 2026 is visible.

**Step cards.** The active card is fully legible (ink #121A26 on white, no tint or fading); inactive cards dim to 40% opacity at most. Texts:

1. "On 481 of 486 days, at least one scheduled event trended in 15 or more countries."
2. "Usually, there are more events on weekends than on weekdays. The average number of events on Saturday was 24, while on Monday it was only 7."
3. "Out of the total 486 days, 204 days had an appointment that reached 100 countries or more. Most of them were about football matches."
4. "Other appointments covered the Oscars, the Conclave and Trump's inauguration."

**Caveat removed (Belen, Dec. 1).** The caveat box under the calendar is removed: the claim that Trending Now inflates football cannot be measured with this data. The Appointments Methodology panel keeps one factual line: "Trending Now lists searches that surged compared with their usual interest, not the most searched terms, so these counts measure sudden attention, not search volume." The measure toggle stays, justified by the data: "number of events" counts every simultaneous match separately, while "widest reach" counts only how far the day's biggest event traveled.

**Comparison (replaces the guess-first bars).** Three groups on one axis of countries reached (0–125), widest first in each: Football (the 5 widest matches), Other sport (the 5 widest), Everything else (the 5 widest: ceremonies, elections, launches, religion). Bars in PuBu; group names as labels, no league or nationality in the text. Guess first stays: "The most-searched football match, \[match, date\], trended in \[N\] countries. How many searched the Oscars 2026?" Reveal: the three groups, the Oscars bar marked with the reader's guess. No "typical match" line. Takeaway in the reveal text: football leads the appointments.

**Appointments v2.1 (Belen, Dec. 1).** Years: back to the previous format (a separate year row above the months), not "Jan 2025" inside the month labels; keep the January 1 rules. Selection outline on a day: white (2 px), not black. Leader lines to the conclave, Oscars and inauguration: white, 1.5 px, drawn over the tiles (not in the gaps) from the label straight down to the day, with a 0.5 px grey (#5B6675) edge so they stay visible on pale and hatched tiles.

## Chapter 4 · Waves

What makes a wave is that it comes back, and each return can build slowly or break at once. (Waves v2, below, supersedes this chapter's data line and table: the chapter shows the ridgeline only.)

**Data:** `waves_chart.json` (18 stories in 3 groups, countries per month for 19 months, month coverage with days collected, notes and labels per peak). The Iran and two-returns files are no longer exported. **Visual:** ridgeline, 18 rows on one month axis, groups in GnBu: crises and politics #0868AC, celebrities #2E9A8C, tech and companies #5BAA6E.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Ridgeline step 1 | Step card at 50% | All 18 rows as pale fills in their group color with outlines | Rows fade in top to bottom, 40 ms stagger |
| Step 2 · crises | Step card at 50% | Crises rows fill in blue; others stay pale; one label per lit row (e.g. "Israel–Iran war, US strikes · 113") | 300 ms |
| Step 3 · celebrities | Step card at 50% | Celebrities rows fill in teal; shaded band "awards season" Jan–Mar 2025 and Jan–Mar 2026 | 300 ms |
| Step 4 · tech | Step card at 50% | Tech rows fill in green; band "January 2025" | 300 ms |
| Hover a row | Pointer | Row outline darkens; tooltip at the nearest month: story · month · countries · what brought it back (from notes) | 150 ms |
| Tap a row | Click, tap or Enter | Row opens in place to a daily bar chart of that story with facts of its biggest return; rows below slide down; tap again or Escape to close | 400 ms open/close |
| Group filter | Show only: crises and politics · celebrities · tech and companies | Same as the step states, reader-controlled; "All" resets | 300 ms |

**Partial months.** Hatched with a label of their days: Nov 2024 4/30, Sep 2025 21/30, Dec 2025 28/31, Jan 2026 5/31, May 2026 17/31 (the archive ends May 17). Values there are lower bounds; the note says so.

**States.** Default ridgeline: step 1 (all pale). One row open at a time. **Keyboard.** Up and down arrows move between rows; Enter opens; left and right move through months in a focused row. **Reduced motion.** No drawing or stagger; open rows appear without sliding.

### Waves v2 (Belen, Dec. 1)

**Intro (Belen's text, small fixes only).** "Waves are trending topics that don't have a single spike like shocks or appointments. In contrast, these topics kept coming back during the 18 months covered. The ones shown here fall into three groups: crises and politics, celebrities and tech companies. Because some of these stories unfold slowly over days, each return can also be slow."

**Removed.** The Iran daily chart and the two-returns chart. The chapter goes straight to the ridgeline.

**Ridgeline.** Title: "Some recurring stories: countries reached each month". Subtitle: "Number of countries where each story trended at least once each month." Group label "Stars" becomes "Celebrities" (to match the text). Step cards activate when the card's top edge crosses the middle of the screen (50%).

**Step texts (Belen's text, small fixes only).**

1. "These are some stories that came back several times during the 18-month period analyzed. Each row is one story and each peak, a month when it reached more countries."
2. "The widest returns were political conflicts and crises: the Israel–Iran war, the fall of Assad, the US operation in Venezuela."
3. "Then celebrities came back together, especially in awards season."
4. "Finally, tech also had its own peaks. For example, in January 2025, DeepSeek shook Nvidia, Samsung launched the S25 and Nintendo revealed the Switch 2."

**Peak labels.** Replace vague labels (e.g. "viral video", "controversy", "outage", "earnings", "price and date", "files released", "US operation", "comeback album") with specific ones of 2–5 words that name what happened, sourced from the hand-written notes, the month's searches or Wikidata; proposed list approved before insertion.

**Peak labels, approved (Belen, Dec. 1).** One per story, at its widest month; the peak month's tooltip says the same. Crises and politics: Iran (Jun 2025) "Israel–Iran war, US strikes"; Venezuela (Jan 2026) "US captures Maduro" (CNN, Al Jazeera); Syria (Dec 2024) "Fall of Assad"; Jeffrey Epstein (Feb 2026) "Justice Dept. releases Epstein files"; Emmanuel Macron (May 2025) "Plane-door video with Brigitte Macron". Celebrities: BTS (Mar 2026) "Arirang album release"; Demi Moore (Jan 2025) "Golden Globe for The Substance"; Shakira (Feb 2025) "Grammys, hospitalization, Rio show"; Justin Bieber (Apr 2026) "Coachella headliner"; Sabrina Carpenter (Feb 2025) "At the Grammys"; Dua Lipa (May 2026) "Lawsuit against Samsung"; Ariana Grande (Jun 2025) no label. Tech and companies: Samsung (Feb 2026) "Galaxy S26 Ultra launch"; Nintendo Switch 2 (Apr 2025) "Price reveal, preorders open"; Nvidia stock (Jan 2025) "Stock falls on DeepSeek"; Grok (Jun 2025) no label; OpenAI (Apr 2026) "ChatGPT outage"; Meta (Dec 2024) "Facebook, Instagram, WhatsApp down". The Waves Methodology panel adds: "Labels appear only where the cause of a peak is documented in the searches or in news reports."

## Chapter 5 · Rituals

Some shared moments are habits: on a usual day weather starts trending in about 20 countries at 6 a.m. local time, and every year the world returns to the same holidays, even when their dates move. "Weather tomorrow" is cut.

**Data:** `weather_day.json` (per country: typical UTC hour of the 6 a.m. weather peak, time zone per day, top phrasing; usual day = mean countries starting to trend per local hour over 472 full days; every day × 24 local hours grid; gap days) and `rituals.json` (holiday groups, daily countries per holiday for both occurrences, peak days, fixed vs moving, countries both years). **Visuals:** (1) Equal Earth world map with solar-time meridians; (2) usual-day line (GnBu blue #0868AC) over a day × hour grid (PuBu, scale); (3) holiday circle and its unrolled timelines (fixed dates GnBu green #5BAA6E, moving dates GnBu blue #0868AC, first occurrence as grey ghost #D3D8E0); (4) small map of countries both years.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Weather map | Enters view | Shows 12:00 UTC: countries at their 6 a.m. lit in GnBu blue, others #E1E5EB; the 6 a.m. meridian bold, other hours faint dashed | Static on entry |
| ▶ Play one day | Click | World time runs 00:00 → 23:00; the 6 a.m. line sweeps west and countries light as it passes | 12 s per day (0.5 s per hour), loops once |
| Scrubber | Drag or arrow keys | Stops at any hour; caption updates ("12:00 world time: 6 a.m. in Mexico and Central America") | Instant |
| Pick your country | Select (125) | Country outlined; card: its 6 a.m. in UTC and how it writes the search ("clima", "tempo", "天気") | 300 ms |
| Usual day | Enters view | Line and grid appear together; label "6 a.m.: about 20 countries" | 600 ms fade |
| Hover an hour / a day | Pointer or tap | Hour: its average countries. Day row: date and the countries that searched at 6 a.m. | 150 ms |
| Holiday step 1 | Step card at 50% | Circle of the year with each holiday's first occurrence as spikes (length = countries per day), labeled | Spikes grow 800 ms |
| Step 2 | Step card at 50% | First occurrence turns grey; the second draws over it. Fixed dates land on their ghosts; moving dates rotate, labeled with the shift ("Easter · 15 days earlier") | Rotation 1.2 s |
| Step 3 | Step card at 50% | The circle opens at January 1 into two stacked timelines, first above, second below | 1.2 s morph |
| Step 4 | Step card at 50% | Connectors join each holiday's two peaks: straight for the same date, slanted when it moved | 600 ms |
| Tap a holiday | Click or tap | Small map of countries where it trended both years + sentence (e.g. Ramadan, 77 countries both years) | 300 ms |
| Filter | All · Fixed dates · Moving dates | Fades the other set to 15% | 300 ms |

**States.** Map default 12:00 UTC. Holidays default after steps: unrolled with connectors, Ramadan selected. **Keyboard.** Play is a button; arrows scrub hours; Tab through holidays, Enter opens the map. **Reduced motion.** No play loop (Play steps one hour per press), no rotation or morph: steps swap states.

"Is it down?" is cut; the board's note says so.

### Rituals v2 (Belen, Dec. 2)

**Intro (Belen's text, small fixes only).**

"Rituals are shared traditions or habits. So far, the trending topics in Shocks, Appointments and Waves depended on news and events. Rituals, in contrast, don't depend on news but on daily life and traditions."

"First, let's look at an interesting daily habit."

"The search “weather” trends around 6 a.m. in most countries. The world looks at the weather almost every day around the same hour. Because every country googles the weather in the morning, in its own local time, the searches don't happen at the same UTC time; instead, they circle the Earth. Let's see how it looks."

**Weather map.** Same size and style as the Opening map. Remove the changing caption under it ("12:00 world time: the usual weather hour in …"). Selection outline as in the Opening: white 1.25 px, with the thin grey ring on the palest fills.

**Usual day.** Directly below the map, only the line chart. Title: "Number of countries where weather starts trending, by local hour". Subtitle: "On a usual day, weather starts trending in about 20 countries at 6 a.m." The day-by-hour grid moves behind a toggle under the line chart, "Show every day of the archive ▸", collapsed by default. Methodology: the usual day is, for each local hour, the mean number of countries where a weather trend started, over the 472 fully covered local days (6 a.m.: mean 19.75, median 19).

**Holidays v2 (Belen, Dec. 2).** Lead-in after the weather block: "Now let's look at yearly traditions." Title: "Countries searching each holiday, by day, across the 18-month period". Subtitle: "Each spike is a day, longer when more countries searched for a holiday."

One circle per calendar year instead of first vs. second occurrence: 2024 (data from Nov. 27 only), 2025 (full year), 2026 (until May 17). Steps:

1. "Each holiday during the first year of the dataset, 2024 (from late November only)."
2. "The second year (2025), over the first (now grey)."
3. "The third year (2026, until mid-May), over the first and second (now grey). Note how fixed dates land on their ghosts, while moving traditions rotate: Ramadan, Eid and Easter came earlier, Lunar New Year later."
4. The circle opens at January 1 and unrolls into three stacked timelines, one per year (2024, 2025, 2026, each only as long as its coverage); each holiday's peaks are joined across the years. "Each holiday's peaks are now joined. Click a holiday to see where it was searched during the period."

Fixed vs. moving is defined by the calendar rule, not by the observed shift: fixed = same calendar date every year (New Year, Christmas, Valentine's Day, International Women's Day); moving = set by a weekday rule or a lunar calendar (Black Friday, Mother's Day, Easter, Ramadan, Eid al-Fitr, Lunar New Year). Clicking a holiday opens the map of countries where it trended at any time in the period.

**Text edits (Belen, Dec. 2; small fixes only).** Opening steps: (1) "At 07:45 UTC (Coordinated Universal Time) on April 21, 2025, the Vatican announced that Pope Francis had died. Five minutes later, at 07:50 UTC, the death of Pope Francis was already a trending topic on Google in 22 countries." (2) "Ten minutes later, it was trending in 67." (3) "Within the hour, 114." (4) "By the end of the day, the topic had been trending in 123 countries." Sources for 07:45: Vatican News (9:45 a.m. Rome time); Holy See bulletin says 9:47. Bridge after the piles: "That 1.6% is where the rest of this story lives. The searches that crossed borders did so in four ways:". Shocks step 1: "Let's see the top 5% of shocks, the 25 that reached the most countries. 21 of them reached half of the countries where they trended within an hour." Shocks step 3: "7 were outages: services going down." Holiday map sentence ("Ramadan trended in 90 countries…"): 16 px Source Serif 4 regular, no bold.

## Closing · Two ways to be together

Shocks line up on the world's clock; rituals line up on each country's own: on local clocks 116 of 120 countries search the weather at 6 a.m., while 114 of 123 searched for Pope Francis within the same world hour.

**Data:** `two_clocks.json`: per country (120), its row order east to west, the UTC hour and local hour of its usual weather peak, the UTC and local time it first searched for Pope Francis; New Year's Eve peaks for the 48 countries with a clear one. **Visual:** dot plot, one row per country (east at top, west at bottom, country labels every few rows), x = 24 hours. Weather dots GnBu teal #2E9A8C, Pope Francis dots GnBu blue #0868AC. Toggle World time / Local time.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Step 1 · weather, world clock | Step card at 50% | Weather dots on world time form a staircase (the morning moves west); Chile marked | Dots fade in by row, 15 ms stagger |
| Step 2 · local clock | Step card at 50% | Toggle flips to Local time: dots slide horizontally into one line at 6 a.m.; rows never move | 900 ms |
| Step 3 · Pope Francis | Step card at 50% | Weather dots fade to 20%; Pope dots appear in one column on world time, then scatter on local time (two panels side by side) | 600 ms fade, 900 ms slide |
| Toggle (after steps) | World time · Local time | Moves every visible dot horizontally | 900 ms |
| Event picker | Weather · Pope Francis · New Year's Eve | Swaps the dots (New Year's Eve: each country at its own midnight) | 600 ms |
| Pick your country | Select | Its row lights up in every view (#121A26 ring + label) | 300 ms |
| Hover / tap a dot | Pointer or tap | Tooltip: country · world time · local time · event | 150 ms |

**Closing text.** After the chart: the four kinds in one paragraph, then the admission that our own rule (15 countries within an hour) caught the weather only once (a May morning, 13 European countries), then the hand-off line: "So what did your country share with the world, and what did it keep to itself?"

**States.** Default: weather, world time. **Keyboard.** Toggle with Space; arrows move country by country; picker is a select. **Reduced motion.** Dots jump between clocks without sliding.

No contrasting color here: both events stay in the GnBu family; the clocks are told apart by position.

### Closing v2: a conclusion, not a chapter (Belen, Dec. 2)

No chapter heading ("Two ways to be together" is removed); the text follows Rituals as the article's conclusion. Belen's text, small fixes only:

"In the end, the trending searches over the 18-month period analyzed showed not only four types of events that trended in 15 or more countries, but also two ways for a topic to trend over time: some topics trend at the same time across the world, which means at different local times, like the death of Pope Francis; others trend at the same local time in every country, which means at different world times, like the weather."

"Let's compare three different types of events that trended over the period."

Chart: "Three searches on world time and local time: the weather, Pope Francis and New Year's Eve". Steps:

1. "Each dot represents a country, placed at the hour its weather searches usually peak, from east at the top of the graph to west at the bottom."
2. "Now switch to each country's own clock and see how the staircase collapses. Notice how the usual peak is within an hour of 6 a.m. in 116 countries."
3. "Now let's see how Pope Francis does the opposite. On the world's clock, 114 of 123 countries started searching within the same hour, while on local clocks they scatter."
4. "Among the four types of events, shocks and appointments usually trend on the world's clock, while rituals peak on each country's clock. Waves do a little of both."

After the chart: "Now let's discover what your country shared with the rest of the world." (leads into Your turn).

## Your turn · Pick any hour, then your country

The reader explores alone: every hour of the 18 months on a map where countries searching the same thing share a color, then a Country Wrapped card for their own country.

**Data:** `frames/YYYY-MM.json`, one file per month, loaded on demand (only April 2025 is built today; the pipeline must export all 19 months): per hour, the shared topics active (topic, kind, countries, countries new in the last 3 hours, member countries), each country's top search, gap hours. `days.json`: per day the widest moment and its kind, gap flag. `wrapped/XX.json` per country: local share and rank, global moments joined, shocks joined, first-to-search share, waves ridden, scheduled share, weather hour and phrasing, holidays both years, search twins, biggest day, top local searches. **Visuals:** Equal Earth map, day strip, hour slider, legend list, Wrapped card.

| Element | Trigger | Behavior | Timing |
| --- | --- | --- | --- |
| Default on arrival | Section enters view | Monday, April 21, 2025, 08:00 world time (Pope Francis), so the reader starts on a moment they know | Map fades in 600 ms |
| Map colors | Every frame | Top 5 shared topics colored, in GnBu order: shocks take deep blue #084081 (same as deaths in Shocks), then teal, green, sky, aqua. Strong color when over half of a topic's countries started it in the last 3 hours; pale when it lingers. Country with its own search: #E6E8EC; no data: #F1F2F5 | Color 300 ms |
| Legend list | Every frame | Up to 5 topics: name · "104 countries, 102 in the last 3 hours" or "lingering from earlier"; last row "its own search (hover to see it)" | With the map |
| Hour slider + ▶ | Drag, arrows, or Play | Moves through 24 hours of the chosen day | Play 1 s per hour |
| Day strip | Click a bar or drag the handle | Each bar is the day's widest moment (height = countries; shocks deep blue, appointments grey #AEB8C6, others #C9CFD8); hatched gap days. Choosing a day keeps the hour | Instant; frames file loads in the background with a skeleton map |
| Jump buttons | Click | Pope Francis dies · ChatGPT goes down · Champions League final · New Year's Eve · Iran, US strikes | Map cross-fades 300 ms |
| Hover / tap a country | Pointer or tap | Tooltip: country · local time · its top search (translated) · the shared topic it is part of, if any | 150 ms |
| Gap hour | Day or hour without data | Map hatched with "No data for this hour: Google's collection had a gap" | Instant |
| Country Wrapped | Select a country (dropdown, defaults to the reader's locale if known, else Mexico) | Card: what it kept to itself (share, rank, 5 local searches) · what it shared (global moments joined, biggest shocks joined, first to search\*, waves ridden, scheduled share vs typical, weather hour and phrasing, holidays both years) · search twins · biggest day. Footnote on feed frequency | 300 ms |
| Compare | Below the card | Short lines for Japan, United States, Brazil (or the reader's picks) | Static |

**States.** Loading frames: grey map with "Loading April 2025…". Empty card fields: "Almost everything it searched, it shared." **Keyboard.** Left and right arrows change the hour, Page Up and Page Down the day; Tab to the jump buttons and the country select. **Reduced motion.** Play steps one hour per press; no cross-fades.

Pipeline fix still open: grouped local topics use the shared word as a label ("juarez: becas benito"); use the main member's full name.

### Your turn v2: your country's four moments (Belen, Dec. 2, trial)

**1. Country card (top).** Pick your country (default: the browser's language country, else Mexico). The card shows: how much of what trended there stayed local (its share, e.g. "32% of what trended in Mexico trended nowhere else"); its biggest moment of each kind it joined, one row each, with name, date and countries reached: Shock, Appointment, Wave (the wave story it joined in the most months), Ritual (its usual weather hour and how it writes the search); its search twin (most similar country). Removed from the card: first to search, scheduled share, holidays count, the compare lines for Japan, the US and Brazil.

**2. The four moments are clickable.** Clicking a moment jumps the map to that day and the hour it peaked in that country, with the country outlined (white 1.25 px, as in the Opening). This replaces the jump buttons.

**3. Map, colored by kind.** Each country takes the color of the kind of shared moment it is in at that hour, not of the topic: Shock #084081, Appointment #43A2CA, Wave #2E9A8C, Ritual #5BAA6E (GnBu steps, labeled in the legend), its own search #E6E8EC, no data #F1F2F5. A country in several shared moments takes the widest one. No strong/pale distinction. Hover: country · local time · the topic it searched · kind · how many countries shared it. Hour slider and ▶ Play stay (1 s per hour); changing the day happens through the card's moments or a simple date picker. Removed: the day strip and the five-topic legend.

**4. Show the data · Methodology** under the map, as everywhere.

## How we made this (v2: toggle at the end of the article)

**Presentation.** After Your turn, a single button: "How we made this ▸". Collapsed by default; clicking it opens the full text in the 720 px column with numbered sections and a reference list. Every chart's Methodology panel ends with a link that opens this section and scrolls to the relevant part (#how-data, #how-topics, #how-kinds, #how-map, #how-color, #how-charts, #how-interaction). Written as a methods report: no individuals are named; software is named as tools. Items marked \[verify\] are filled from the pipeline code, DECISIONS.md and METHODOLOGY.md before publishing.

### 1. Source and snapshot {#how-data}

The data are Google Trends "Trending Now" national feeds for 125 countries, archived every 10 minutes by GoogleTrendArchive and published on Hugging Face. This article uses one frozen snapshot: revision 29ffe371 (file googletrendarchive\_preprocessed\_170526.csv), covering Nov. 27, 2024, to May 17, 2026, in UTC. The archive has since been extended to Nov. 13, 2026; the snapshot was kept so that every hand check described below remains valid. Timestamps are stored in Berlin wall-clock time and were converted to UTC. Titles are stored in lower case. Google's collection has gaps: 486 of the 537 days are fully covered, and gap days are hatched in every chart, with counts on those days treated as lower bounds. All counts use the 125 national feeds; regional feeds are used only to find the usual weather hour in the United States, Canada and Russia, which span many time zones. Trending Now lists searches that rise sharply, not the most searched terms, so the archive measures sudden attention, not search volume.

### 2. From searches to topics {#how-topics}

Raw trending searches (923,336 distinct titles across all feeds; 895,618 after normalization) were grouped into topics, so that every spelling and language of the same subject counts once: about 683,000 topics in 18 months (national feeds, junk entries removed). Grouping combines rules and two models. First, the Claude API (Claude Haiku 5.5, claude-haiku-5-5, through the Message Batches API) gave each frequent search an English name, a Wikidata match, a type and a confidence, seeing the raw search, its dates, countries, related searches and Wikidata candidates. Searches were then merged in order: a shared Wikidata entry; the same English name; spelling and word-order rules; near-identical spellings; and finally embedding matches with multilingual-E5-small (intfloat/multilingual-e5-small, 384 dimensions), merging two searches when their cosine similarity was 0.93 or more within 3 days and they shared a related search, or 0.96 or more with a guard against added or swapped words. Merges were joined with union-find, with cannot-link constraints (two different Wikidata entries are never merged, and a confident, different English name blocks a merge) and a cap of 50 strings per group. The same model's English names label topics throughout the article; they were spot-checked by hand. Grouping was validated against 140 hand-labelled pairs (120 in Latin script, 20 in Arabic or Cyrillic): precision 0.970 and recall 0.642. Searches that were grouped together almost always belong together, but about a third of true variants were missed. For that reason every event shown in a chart was reviewed topic by topic by hand (section 4).

### 3. From topics to moments

A moment is one burst of a topic: in each country, trending counts as one session until the topic is absent for 24 hours, and a new moment starts when sessions begin more than 6 hours after the previous one. A global moment is a moment in which the topic trended in 15 or more countries within 60 minutes of the third country to start, so a single early feed cannot set the clock. The archive holds 7,999 global moments (excluding hidden topics; 8,014 in all). Fifteen is an editorial cutoff, about 12% of the countries. Reach falls off smoothly, with no natural break (103,438 topics reached 2 or more countries, 35,306 reached 5 or more, 11,234 reached 15 or more and 4,856 reached 30 or more). Alternative cutoffs were tested: within 60 minutes, the archive holds 14,602 global moments at 10 countries, 8,014 at 15, 4,982 at 20 and 3,495 at 25, so every count in the article is quoted with its rule. The share of topics that stay in one country also depends on what counts as a topic. It is 84.9% for merged topics (junk entries removed, the definition used in this article) and 82.0% for unmerged search strings, but 50.1% when only topics that trended at least 3 times are counted: many single-country topics are one-off spikes. A separate measure, topic reach (the countries where a topic ever trended), is used only in "Most searches stay local": 84.9% of topics trended in one country, 13.5% in 2 to 14, and 1.6% in 15 or more.

Readers see one measure for events: event reach, the number of countries where any topic about the same event trended from 2 hours before the moment to 24 hours after. Event groups (which topics belong to an event) were accepted or rejected by hand for every event shown in a chart; name matching alone is too loose for names such as "Venezuela". Times to half reach are computed on the same event basis, timed from the third country.

**Sport.** A rule separates sport from everything else. A moment is sport when it is about a sporting event: a match, a competition or a result. The rule uses Wikidata roles, sport websites, tournament names, sport-heavy related searches, and a static calendar of tournament windows taken from Wikipedia season pages (tennis Grand Slams, ATP and WTA 1000s and Finals, United Cup and Davis Cup Finals, Formula 1 race weekends, golf majors, cricket's IPL, Champions Trophy and T20 World Cup, and the 2026 Winter Olympics). A death, health emergency, accident outside play, crime or outage involving an athlete is not sport, so it can be a shock; an injury or a surprising result during a match is sport. Checked against hand labels, the rule caught 48 of 54 sport moments and wrongly moved 1 of 46 others; a remaining leak (cricketers on IPL days) is disclosed.

### 4. Four kinds of moments {#how-kinds}

Every global moment received one kind: shock, appointment, ritual, or other. Waves are a property of topics over months, not of single moments, so they form a separate layer.

**Appointments** are global moments whose trigger had a date known in advance: matches, ceremonies, launches, elections. There are 7,236 of them (90% of global moments), and 98% are sport. In the test sample, 27 of the 29 moments the model called scheduled were scheduled by hand label, but the model found only 27 of the 46 hand-labelled scheduled moments; most appointments are sport and are classified by the sport rule, not by the model. An event labelled unscheduled by hand leaves Appointments as a whole (for example, a summit remembered for an unexpected post).

**Shocks** are non-sport global moments that were not scheduled. Each non-sport global moment was classified by the Claude API (Claude Haiku 5.5, through the Message Batches API) given that moment's evidence: its name, date and start time, phrasings, related searches, Wikidata description, countries reached, countries within 60 minutes and minutes to half reach. The model had to choose scheduled or unscheduled and give a confidence from 0 to 1; a moment is a shock when it is called unscheduled with confidence 0.5 or more. The prompt asked only for that choice. Hand labels followed written rules, recorded in the project's design-rationale document: a surprise inside a scheduled event is scheduled (an award winner, an in-match injury); a health emergency is never scheduled; transfers and announcements are unscheduled unless made on a deadline day; a death in a conflict is politics or conflict; searching for an alternative during an outage is part of the outage. Outages are identified by a keyword rule: the moment's own searches must include status-type searches ("is it down").

The rule was built and tested in two rounds. A first sample of 100 moments (half flagged as shocks by an earlier version of the rule, half not, drawn with a fixed seed) was labelled blind by hand and used to choose the rule and its threshold: precision 0.81, recall 0.87. A second, untouched sample of 80 moments (40 and 40) tested it: precision 0.70, recall 0.82. A stricter threshold of 0.6 was compared and rejected because it lost too much recall; the threshold was revisited after the test and kept, and that is disclosed. Pooled over both samples (114 non-sport moments, weighted, 95% bootstrap intervals), precision is 0.75 \[0.64–0.86\] and recall 0.89 \[0.81–0.96\]; counting leaked sport moments as errors, precision is 0.71 and recall 0.90. The rule flagged 601 moments, and 589 remain shocks after the hand labels override it; correcting the rule's 601 by its measured precision (0.706) and recall (0.895) gives an estimate of 474 true shocks (95% interval 399–546), so shock counts in the text are approximate. Hand labels override the model for every hand-labelled moment (272). Named examples in the text come only from hand-verified moments or from model confidence above 0.8, which was correct on every case in both samples.

The Shocks chart shows the 25 hand-verified shocks with the widest event reach: the top 5% of the estimated 474 (25 of the 589 shocks; ties at the cutoff kept). Each of the widest candidates was checked by hand; any found to be scheduled or sport was replaced by the next widest until 60 were verified; the chart shows the widest 25: 17 deaths, 7 outages and 1 moment of politics or conflict. Four outage events combine two or more of these moments (searches for an alternative, or for a service that failed with another, while it was down), so the 589 shocks are 584 events. Because the checked set is the widest shocks, not a random sample, the chart describes the largest shocks, not all of them.

**Waves** are topics that trended in 15 or more countries in at least 3 separate months, excluding sport, athletes and rituals: 360 candidates when they were labelled (353 under the final rule). The same model sorted all 360 into categories, and a stratified sample of 40 was labelled by hand: 23 (57%, 95% interval 45–70%) were real recurring stories; the rest were always-on queries, misgrouped names or athletes. The chapter shows 18 stories checked by hand as recurring, taken from the top of the list ranked by months with 15 or more countries, so it favors long-running stories. What brought each story back comes from hand-written notes. A fair baseline was computed for speed: across the 851 non-sport moments that reached 50 or more countries within 72 hours, the median moment took 12 hours to reach half its countries; shocks took 0.8 hours, appointments 2.8, wave returns 3.7 and everything else 17.7. Waves are therefore defined by recurrence, not by speed.

**Rituals** are searches repeated on a clock or a calendar. Weather uses "today" searches only (every weather trend without a "tomorrow" word), matched in 28 languages ("clima", "tempo", "天気"…), 77,102 trends of 86,682; each country's hour is the local hour with the most weather trends. On a usual day, averaged over the 472 fully covered local days, weather starts trending in about 20 countries at 6 a.m. local time. Across all weather trends, the busiest local hour is 6 a.m., and it stays 6 a.m. when the 14 countries that span several time zones are left out. Weather barely registers as a global moment: 1 of 36,128 weather moments passes the 15-countries-in-an-hour rule, so weather moments are always classified as rituals. Holidays are groups of topics built from holiday names in many languages; rules based on Wikidata and the model's person/place labels remove people and places whose names contain a holiday word (Noel, Pascual, Valentina). A hand check of 60 sampled topics found 54 (90%, 95% interval 80–95%) about the holiday, and the name rules removed all 6 wrong ones. Countries are counted per day from 10 days before each holiday to 5 days after; a holiday is "fixed" when it falls on the same calendar date every year (New Year, Christmas, Valentine's Day, International Women's Day) and "moving" when a weekday rule or a lunar calendar sets it (Black Friday, Mother's Day, Easter, Ramadan, Eid al-Fitr, Lunar New Year). Holidays are drawn by calendar year: 2024 from Nov. 27, 2025, and 2026 until May 17.

### 5. What was checked by hand

- 180 moments labelled blind as scheduled, unscheduled or sport, in two samples, to build and test the shock rule (272 hand-labelled moments in all override the model).
- The 60 widest shocks (the 25 in the Shocks chart) and their types; every event group shown in a chart, topic by topic.
- The Pope Francis event, country by country: 21 local-language titles found in the same refreshes were added as their 13 whole topics, the same rule as other events; the counts became 22 / 67 / 114 / 123.
- 40 wave candidates, the 18 charted stories and their notes.
- 60 holiday topics; the search titles and time zones in the Opening; the non-sport events in the Appointments comparison.

### 6. The maps {#how-map}

All maps use the Equal Earth projection (Šavrič, Patterson & Jenny, 2019). It is equal-area, so every country keeps its true relative size, while keeping a familiar world shape. Mercator was rejected because it inflates high latitudes (Russia and Canada look larger than Africa) and would give northern countries more visual weight than the data does; Robinson was rejected because it is a compromise, not equal-area. Borders come from Natural Earth at 1:50m; overseas territories are drawn separately and appear without data unless they have their own feed. Microstates are dots, and their labels sit in open sea with leader lines so no country is covered (Kong & Agrawala, 2012). Each country counts once on the map, whatever its population.

### 7. Color {#how-color}

Color has two jobs, and each has one scheme. Where color measures how many countries or how soon, the article uses ColorBrewer PuBu, a sequential palette whose lightness changes in one direction (Brewer, 1994; Harrower & Brewer, 2003). Ordered data gets luminance and categories get hue, because luminance is read as order and hue is not (Munzner, 2014). Where color tells topics apart (shock types, wave groups, fixed and moving holidays, the two clocks, topics on the Your turn map), the article uses distinct steps of GnBu, always labelled directly so color is never the only cue. Using two related schemes keeps the article in one cool family while separating "how much" from "which".

About 30 alternatives were compared on the real charts before choosing. Rainbow and contrasting palettes were rejected because they have no perceptual order and create false boundaries between neighboring values (Rogowitz & Treinish, 1998; Borland & Taylor, 2007). Warm scales were rejected because red and orange read as alarm, which misrepresents football and holidays (Lin, Fortuna, Kulkarni, Stone & Heer, 2013). One hue per chapter was rejected because it labelled sections rather than data. A coral accent was dropped once topics had their own scheme. Both schemes stay distinguishable under the common color-vision deficiencies, checked by simulation (Machado, Oliveira & Fernandes, 2009), and in greyscale. Everything else is neutral grey, so color appears only where it carries data (Stone, 2006; Tufte, 1990). Missing data is hatched, never colored.

### 8. Why each chart {#how-charts}

- **Opening, map and squares.** The map answers where; the squares answer how many and how fast. One square per country per refresh turns a count into a length, which is read more accurately than color or area (Cleveland & McGill, 1984); map and squares are linked (Becker & Cleveland, 1987).
- **Most searches stay local, piles of real searches.** Three shares (84.9%, 13.5%, 1.6%) as piles whose heights are the shares, filled with a fixed random sample of real searches, so readers see that each share is made of real things. Area alone is a weak channel, so each pile prints its exact number. Alternatives compared: waffle grids, nested squares, a single paragraph.
- **Shocks, 25 step lines. All 25 shocks as spread curves**, a few highlighted and the rest grey: the grey lines give the distribution, the highlighted ones carry the story. Twenty-five is the top 5% of the estimated 474 shocks (ties at the cutoff kept), few enough for every line to stay readable; all were verified by hand. Lines are timed from the third country, so one early feed does not decide the shape. A toggle re-encodes the y-axis as share of final reach to compare speed regardless of size. Alternatives compared: speed-versus-reach scatter, the 25 over time, composition squares, small multiples.
- **Appointments, a calendar.** The pattern is weekly, so days are laid out as weeks with Monday to Sunday in rows; weekends and match nights appear as stripes. Two measures are offered because Trending Now favors spikes: number of events (inflated by football) and widest reach (fairer). The comparison asks readers to guess the Oscars' reach before revealing it (Kim, Reinecke & Hullman, 2017).
- **Waves, a ridgeline.** 18 stories on one shared month axis. The ridgeline was chosen over small multiples and a heatmap because the point is shape (they keep coming back) and a shared axis lines up returns across stories (Wilke, 2019).
- **Rituals, map, usual day and holiday circle.** The weather map shows the habit travelling west with the sun. The usual day is a straight 24-hour line, which reads as well as or better than a radial clock for daily patterns (Waldner, Diehl, Gračanin, Splechtna, Delrieux & Matković, 2020), drawn over the day-by-hour grid it averages. Holidays start on a circle because the year is a cycle, then unroll into three stacked timelines, one per calendar year, so the years can be compared by position (juxtaposition rather than overlap).
- **Closing, two clocks.** One dot per country, one row per country from east to west, and one toggle between world time and local time. Only the time axis changes, so the same marks show shocks aligning on the world's clock and rituals aligning on each country's own.
- **Your turn, a time machine and a country card.** Every hour of the archive on the same map encoding, then a card for the reader's own country.

### 9. Interactions, and why each is there {#how-interaction}

Each chapter is author-driven first and reader-driven after: scroll steps tell the story with no clicks needed, then controls unlock (the martini glass; Segel & Heer, 2010). Every interaction serves a named task (Yi, Kang, Stasko & Jacko, 2007; Heer & Shneiderman, 2012):

- **Scroll steps** change emphasis, color or one axis, never positions, so readers keep their place (staged transitions; Heer & Robertson, 2007).
- **Replay and scrubbers** (Opening, weather map, Your turn): animation presents change over time, and the end state is static so it can be studied (Robertson, Fernandez, Fisher, Lee & Stasko, 2008; Tversky, Morrison & Bétrancourt, 2002).
- **Hover and click for details**: values and real searches appear on demand, so charts stay uncluttered (Shneiderman, 1996).
- **Search** (Find your country, Find a shock, Find a topic): a locate task, and a way for readers to start from their own place (Hohman, Conlen, Heer & Chau, 2020).
- **Filters** (legend as filter in Shocks, without football in Appointments, groups in Waves, fixed or moving holidays): readers test the takeaway themselves.
- **Measure toggles** (share of final reach; number of events versus widest reach; world versus local time): re-encode tasks that show a second question with the same marks.
- **Guess first** (two places): readers commit to an estimate before seeing the answer, which improves recall (Kim, Reinecke & Hullman, 2017).
- **Open a row** in Waves: details shown in place, without leaving the overview.
- **Show the data and Methodology** under every chart: every visualization is a data table plus encodings, so the table and the method are always one click away.

Motion respects the reader's reduced-motion setting: steps cut to their end state and nothing moves (WCAG 2.2, criterion 2.3.3). Every control works with the keyboard.

### 10. Biases and limits

Every visualization, and every method, is biased. Each country counts once, whatever its population. Trending Now rewards sudden spikes, so football (a new search every match) may look more dominant than it is and slow stories are undercounted. Feeds that refresh less often catch fewer short trends. Topic grouping misses variants (recall 0.642); model labels can be wrong (shock precision 0.71–0.75); the 15-country cutoff is editorial; the 18 waves favor long-running stories; the 25 shocks are the widest, not a random sample. How a chart is framed shapes what readers conclude (Hullman & Diakopoulos, 2011), so each chart states what it cannot show.

### 11. Reproducibility

Pipeline and site code: github.com/belenrey-coder/world-attention. Published data files are aggregated; validation samples and review sheets are not published. The dataset revision is pinned, so every number can be rebuilt. The embedding model (multilingual-E5-small, revision 614241f) and the language model (Claude Haiku 5.5) are recorded in the pipeline configuration. Next step: rerun on the extended 24-month archive and test whether the four kinds hold.

### References

Becker, R. A., & Cleveland, W. S. (1987). Brushing scatterplots. *Technometrics*, 29(2). · Borland, D., & Taylor, R. M. (2007). Rainbow color map (still) considered harmful. *IEEE Computer Graphics and Applications*, 27(2). · Brewer, C. A. (1994). Color use guidelines for mapping and visualization. In *Visualization in Modern Cartography*. · Cleveland, W. S., & McGill, R. (1984). Graphical perception. *Journal of the American Statistical Association*, 79(387). · Harrower, M., & Brewer, C. A. (2003). ColorBrewer.org. *The Cartographic Journal*, 40(1). · Heer, J., & Robertson, G. (2007). Animated transitions in statistical data graphics. *IEEE TVCG*, 13(6). · Heer, J., & Shneiderman, B. (2012). Interactive dynamics for visual analysis. *Communications of the ACM*, 55(4). · Hohman, F., Conlen, M., Heer, J., & Chau, D. H. (2020). Communicating with interactive articles. *Distill*. · Hullman, J., & Diakopoulos, N. (2011). Visualization rhetoric: Framing effects in narrative visualization. *IEEE TVCG*, 17(12). · Kim, Y.-S., Reinecke, K., & Hullman, J. (2017). Explaining the gap: Visualizing one's predictions improves recall and comprehension of data. *CHI*. · Kong, N., & Agrawala, M. (2012). Graphical overlays: Using layered elements to aid chart reading. *IEEE TVCG*, 18(12). · Lin, S., Fortuna, J., Kulkarni, C., Stone, M., & Heer, J. (2013). Selecting semantically-resonant colors for data visualization. *Computer Graphics Forum*, 32(3). · Machado, G. M., Oliveira, M. M., & Fernandes, L. A. F. (2009). A physiologically-based model for simulation of color vision deficiency. *IEEE TVCG*, 15(6). · Munzner, T. (2014). *Visualization Analysis and Design*. CRC Press. · Robertson, G., Fernandez, R., Fisher, D., Lee, B., & Stasko, J. (2008). Effectiveness of animation in trend visualization. *IEEE TVCG*, 14(6). · Rogowitz, B. E., & Treinish, L. A. (1998). Data visualization: The end of the rainbow. *IEEE Spectrum*, 35(12). · Šavrič, B., Patterson, T., & Jenny, B. (2019). The Equal Earth map projection. *International Journal of Geographical Information Science*, 33(3). · Segel, E., & Heer, J. (2010). Narrative visualization: Telling stories with data. *IEEE TVCG*, 16(6). · Shneiderman, B. (1996). The eyes have it: A task by data type taxonomy for information visualizations. *IEEE Symposium on Visual Languages*. · Stone, M. (2006). Choosing colors for data visualization. · Tufte, E. R. (1990). *Envisioning Information*. Graphics Press. · Tversky, B., Morrison, J. B., & Bétrancourt, M. (2002). Animation: Can it facilitate? *International Journal of Human-Computer Studies*, 57(4). · Waldner, M., Diehl, A., Gračanin, D., Splechtna, R., Delrieux, C., & Matković, K. (2020). A comparison of radial and linear charts for visualizing daily patterns. *IEEE TVCG*, 26(1). · W3C (2023). *Web Content Accessibility Guidelines 2.2*. · Wilke, C. O. (2019). *Fundamentals of Data Visualization*. O'Reilly. · Yi, J. S., Kang, Y. A., Stasko, J. T., & Jacko, J. A. (2007). Toward a deeper understanding of the role of interaction in information visualization. *IEEE TVCG*, 13(6).

## Build plan for Claude Code

Build the article as a static site in the `world-attention` repo: Vite + vanilla JavaScript modules + D3 v7 + Scrollama, deployed to GitHub Pages, one chapter per milestone, each reviewed in the browser before the next.

**Stack.** Vite 5; D3 v7 (`d3-geo` `geoEqualEarth`); Scrollama 3 (offset 0.5); TopoJSON `world-atlas` 50m for land and countries; Google Fonts Source Serif 4 and Libre Franklin. No framework. CSS custom properties hold every color in Global rules.

**Files.**

```
site/
  index.html            article text and chapter containers, in story order
  src/main.js           loads data, starts Scrollama, mounts chapters
  src/styles.css        type, layout, color tokens, reduced motion
  src/lib/              tooltip.js, scrolly.js, table.js (Show the data), search.js, a11y.js
  src/charts/           opening.js, local.js, shocks.js, appointments.js, waves.js, rituals.js, clocks.js, yourturn.js
  public/data/          aggregated JSON only (list below)
scripts/export_site_data.py   builds public/data from the pipeline outputs
.github/workflows/pages.yml   build and deploy
```

**Data files** (all aggregated, each with `source` and `as_of`): opening.json, local.json, shocks\_chart.json, appointments\_daily.json, appointments\_compare.json, waves\_daily.json, waves\_speed.json, waves\_chart.json, weather\_day.json, rituals.json, two\_clocks.json, days.json, frames/2024-11.json … frames/2026-05.json, wrapped/XX.json. Keep each frames file under 1 MB gzipped.

**Never commit:** API keys, private samples, verification or review files, shocks.json, data/export, SHOCK\_VALIDATION reports, CSV or parquet. Add them to `.gitignore` before the first commit and check `git status` before every push.

**Milestones.**

1. Skeleton: page, type, color tokens, Scrollama engine, tooltip, Show-the-data table, reduced-motion switch.
2. Opening, then Most stay home.
3. Shocks.
4. Appointments.
5. Waves.
6. Rituals.
7. Closing.
8. Your turn (frames loading last).
9. QA: 1280 and 1920 px desktop, keyboard only, screen reader labels, `prefers-reduced-motion`, Lighthouse accessibility ≥ 95, no console errors; deploy.

**Open decisions before or during the build.**

- [ ] Belen OKs publishing `shocks_chart.json` (60 shocks, derived from the excluded shocks.json; aggregated curves and labels only).
- [ ] Appointments comparison: keep guess-first bars or switch to board 3e option A.
- [ ] Export frames for all 19 months (only April 2025 exists).
- [ ] Reader's country default: browser language only, no IP lookup.
- [ ] Fix grouped-topic labels in Wrapped.
- [ ] Methods text: 475 → 474.

**The prompt to paste into Claude Code** (with this spec saved as `docs/SPEC.md` and the final boards in `docs/boards/`):

```text
You are building "All at Once", an NYT/Upshot-style scrollytelling article for my CS 448B final, in the world-attention repo.

Read first: docs/SPEC.md (the build contract: global rules, eight chapters, build plan) and the reference boards in docs/boards/*.html (open them; they are the visual target). Where a board and the spec disagree, the spec wins.

Stack: Vite + vanilla JS modules + D3 v7 + Scrollama, static site in site/, deployed to GitHub Pages by .github/workflows/pages.yml. No framework.

Rules:
- Colors: PuBu only where color measures how many countries; GnBu steps only where color tells topics apart; neutrals for everything else. Put them in CSS custom properties.
- Motion only presents a change; end states are static. Honor prefers-reduced-motion everywhere.
- Every hover has a tap equivalent; keyboard works in every chart; every chart has Show the data and an aria-label stating its takeaway.
- Data: write scripts/export_site_data.py to build aggregated JSON into site/public/data from the pipeline outputs. Never commit API keys, samples, verification or review files, shocks.json, data/export, SHOCK_VALIDATION reports, CSV or parquet. Update .gitignore first and show me git status before any push.

Work milestone by milestone as in the spec's build plan. After each milestone: run the dev server, tell me what to check in the browser, list anything in the spec you could not follow, and wait for my OK before the next one. Start with milestone 1 (skeleton) and the export script for the Opening data.
```

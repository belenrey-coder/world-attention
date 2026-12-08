# All at Once

An interactive article built with D3 on 18 months of Google Trends "Trending Now" lists for 125 countries. It asks how often, and in how many ways, the world searches for the same thing. When searches cross borders, they do so in four ways: shocks, appointments, waves and rituals.

- Live site: https://belenrey-coder.github.io/world-attention/
- Best viewed in Google Chrome on a computer (desktop or laptop), in a full-size window.
- Video: https://youtu.be/q-YtrIjWHXo

## Where to look

- **The article:** `site/index.html` and the D3 charts in `site/src/charts/` (one file per chapter).
- **The data processing:** `pipeline/` (steps 01–09) and `scripts/export_site_data.py`.
- **Design and data decisions:** `docs/DECISIONS.md`.
- **Process documents** (spec, design boards, working notes): the rest of `docs/`, for reference only.
- **Conversation thread with Claude Code:** `docs/claude-code-conversations/`.

## Run the site locally

Needs Node.js 18 or later (the deploy uses Node 20).

```bash
cd site
npm install
npm run dev
```

`npm run dev` serves the article at http://localhost:5173/world-attention/. `npm run build` writes the production site to `site/dist/`, and `npm run preview` serves that build.

## Repository structure

- `site/`: the article. HTML, CSS, D3 v7 charts in `site/src/charts/`, and Scrollama for the scrolling steps. The data it loads is in `site/public/data/`.
- `pipeline/` and `scripts/`: data processing and export.
- `docs/`: decisions and checks.

The published data files are aggregated. Raw data, API keys and review files are not included.

## Data pipeline

The pipeline cleans the data, merges every phrasing of a topic, detects moments and exports compact JSON for the site.

Source: *Google Trend Archive* (`aurman/GoogleTrendArchive` on Hugging Face). These are the "Trending Now" searches for every available country and region, Nov 2024 – May 2026.

**Data version.** Everything here is built from one snapshot of the archive: Hugging Face revision `29ffe37172a0c9b73297493141789d9732eca09b` (file `googletrendarchive_preprocessed_170526.csv`, downloaded 2026-11-04), covering **2024-11-27 to 2026-05-17** (UTC days; the raw timestamps are Berlin wall-clock time, 2024-11-28 00:00 to 2026-05-17 12:20). The archive has since been extended to 2026-11-13; we keep this snapshot. Step 1 downloads that exact revision (`DATASET_REVISION` in `pipeline/common.py`).

**Model versions.** Topics are grouped with the embedding model `intfloat/multilingual-e5-small` at revision `614241f622f53c4eeff9890bdc4f31cfecc418b3` (the only revision downloaded, 2026-11-04; `EMBED_MODEL` / `EMBED_REVISION` in `pipeline/common.py`, loaded by step 3 and the cross-language link). Labels, English names and translations come from Claude Haiku 5.5 (`claude-haiku-5-5`, `CLAUDE_MODEL`) through the Message Batches API.

## Setup

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

The Anthropic API key is read from `.env` (`ANTHROPIC_API_KEY=...`) with python-dotenv. `.env`, `.venv/`, `data/raw/`, `data/interim/` and `cache/` are git-ignored.

## Run

Each step reads the previous step's output. Run from the project root.

| Step | Command | Output | Time |
|---|---|---|---|
| 1 download | `.venv/bin/python pipeline/01_download.py` | `data/raw/` (CSV and a parquet copy) | ~2 min |
| 2 clean | `.venv/bin/python pipeline/02_clean.py` | `data/interim/trends.parquet`, `timestamp_checks.json` | ~2 min |
| 3 strings | `.venv/bin/python pipeline/03_topics.py strings` | `data/interim/work/strings.parquet` | 30 s |
| 3a typos | `.venv/bin/python pipeline/03_topics.py typos` | `work/edges_typo.parquet` | ~3 min |
| 3c embed | `.venv/bin/python pipeline/03_topics.py embed` | `cache/embeddings/` (computed once) | ~5 min (Apple MPS) |
| 3c semantic | `.venv/bin/python pipeline/03_topics.py semantic` | `work/edges_semantic.parquet` | ~2 min |
| 3b wikidata | `.venv/bin/python pipeline/03_topics.py wikidata [test\|important\|all]` | `work/wikidata_links.parquet`, `cache/wikidata/` | rate-limited, see DECISIONS |
| 3d Claude test | `.venv/bin/python pipeline/03_topics.py claude-test` | `cache/claude/` | ~5 min, ~$0.01 |
| 3d Claude full | `.venv/bin/python pipeline/03_topics.py claude-full` | `cache/claude/` | ≤ 24 h batch; **only after approval** |
| 3e combine | `.venv/bin/python pipeline/03_topics.py combine` | `data/interim/topics.parquet` | ~4 min |
| 3g link | `.venv/bin/python pipeline/03_topics.py link` | rewrites topics in `topics.parquet`; `docs/link_review.csv` | ~3 min |
| 3f validation | `.venv/bin/python pipeline/03_topics.py validation` | `docs/validation_sample.csv` | seconds |
| 4 moments | `.venv/bin/python pipeline/04_moments.py` | `data/interim/moments.parquet`, `topic_meta.parquet`, `docs/GLOBAL_MOMENTS.md` | ~3 min |
| 5 export | `.venv/bin/python pipeline/05_export.py` | `data/export/` (days, hours, moments_global, topics_index, wrapped, similarity, routine, coverage) | ~3 min |
| 6 profile | `.venv/bin/python pipeline/06_profile.py` | `docs/PROFILE.md` | ~1 min |
| 7 checks | `.venv/bin/python pipeline/07_checks.py` | `docs/CHECKS.md`, `docs/review_sensitive.csv`, `docs/review_types.csv` | ~1 min |
| 8 story | `make story` (`.venv/bin/python pipeline/08_story_export.py`) | `data/export/story/` (one JSON per chapter, < 1 MB each), `docs/STORY_NUMBERS.md` | ~1 min |
| 9 validate | `.venv/bin/python pipeline/09_validate_shocks.py <stage>` (`make shocks-*`; stages listed in the script) | `docs/SHOCK_VALIDATION.md`, `docs/SHOCK_VALIDATION_2.md`, `docs/WAVES_VALIDATION.md`, `work/shock_estimate.json`; hand-label sheets in `docs/` stay local | seconds to a few min; Claude `label` stages ≤ 24 h batch (cached) |

`make topics` reruns step 3 from cache (no API calls); `make after-topics` runs steps 4–7.

After you label `docs/validation_sample.csv` by hand (`same_topic_label` = 1 or 0), run `.venv/bin/python pipeline/score_validation.py`.

Manual topic fixes go in `pipeline/overrides.csv` (`string, action, topic`; actions `detach` or `move`). They are applied at the end of combine, so rerun from `make combine` after editing it. See `docs/DECISIONS.md`.

Every external call is cached: Wikidata responses go to `cache/wikidata/`, and Claude batch results and labels go to `cache/claude/`. A rerun never sends the same request twice. The Claude step logs token usage and cost in `cache/claude/batches.json`. `claude-full` refuses to start if its estimate would push total spend above $5 (the account limit is $10).

## Outputs

- `data/interim/trends.parquet`: every kept row (country and region feeds). Columns: UTC start/end, `local_time` + `local_tz`, `country_code`, `country_name`, `level`, `region`, `query_raw`, `query_norm`, `related` (list), and the original volume and duration fields.
- `data/interim/topics.parquet`: the same rows plus `topic_id` and `topic_name`.
- `data/interim/work/string_topics.parquet`: one row per distinct `query_norm`, with its topic, the layer that merged it, its QID and its Claude label.
- `data/interim/moments.parquet`: one row per moment (topic × time window) with per-country spread.
- `data/export/`: JSON for the site, each file < 2 MB; see `manifest.json`.
- `docs/PROFILE.md`, `docs/DECISIONS.md`, `docs/CHECKS.md`, `docs/GLOBAL_MOMENTS.md`, `docs/GLOBAL_MOMENTS_NO_SPORT.md`.
- Hand-review files (`review_sensitive.csv`, `validation_sample*.csv`, `validation_key*.csv`, `link_review.csv`) are written to `docs/` but stay local: see `docs/REVIEW_FILES.md`.

## Methodology

The full methodology (how the data was processed, what was checked by hand, and its limitations) is on the site, in the Methodology panel under each chart and in "Methodology of the article" at the end of the page: https://belenrey-coder.github.io/world-attention/. The decisions behind it are in [docs/DECISIONS.md](docs/DECISIONS.md). Every number the article quotes is in [docs/STORY_NUMBERS.md](docs/STORY_NUMBERS.md).

## Citation

Urman, A., Hannák, A., & Baumann, J. (2026). *Google Trend Archive: Global Real-Time Search Trends*. ICWSM 2026. Dataset: Hugging Face, https://doi.org/10.57967/hf/7531. Licensed CC BY 4.0.

```bibtex
@dataset{urman2026googletrendarchive,
  title={Google Trend Archive: Global Real-Time Search Trends},
  author={Urman, Aleksandra and Hann{\'a}k, Anik{\'o} and Baumann, Joachim},
  year={2026},
  publisher={Hugging Face},
  doi={10.57967/hf/7531},
  url={https://huggingface.co/datasets/aurman/GoogleTrendArchive}
}
```

**Note on AI assistance.** Claude Code was a key part of this project, especially for the data cleaning and for grouping searches into topics. The conversation thread is in `docs/claude-code-conversations/`.

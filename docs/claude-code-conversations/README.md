# Claude Code conversations

The Claude Code sessions used to build this project, exported from Claude Code's local session files to Markdown, one file per session, named by the session's start date (UTC).

- **Date range:** Nov. 4, 2026 to Dec. 8, 2026 (UTC), up to the time of the export.
- **Files:**
  - `2026-11-04_session-1.md`: the main session, Nov. 4 to Dec. 2 (pipeline, story export and most of the site).
  - `2026-11-06_session-2.md`: a side session, Nov. 6 (data fixes and removing unused files).
  - `2026-11-16_session-3.md`: a test of Claude Code notifications, Nov. 16.
  - `2026-12-02_session-4.md`: the continuation of session 1, Dec. 2 to Dec. 8 (final site edits, documentation). Its session file repeats session 1's history, so only the messages after it are included.
- **What is in them:** user and assistant messages in order, with each tool call and its output. Tool inputs and outputs longer than about 20 lines are replaced with "[tool input omitted]" or "[tool output omitted]". The model's internal reasoning, system reminders injected by Claude Code, and subagent transcripts are left out. Where the context was summarized during a long session, the summary is included and marked "Context summary".
- **Redacted:** the files were scanned for API keys (`sk-ant-…`, `ANTHROPIC_API_KEY=` with a value), access tokens, passwords, the contents of `.env` and email addresses. No API key, token, password or `.env` value was found. The author's email address was replaced with "[redacted]".

---
name: weekly-report-generator
description: >-
  生成项目周报、进度汇报或含甘特图和里程碑的周会材料。Use for project
  weekly reports from status updates or JSON, delivered as HTML or PDF.
  For adding animation to existing slide decks, use slides-to-motion-html instead.
---
# Weekly Report Generator

Create a four-page weekly report with a cover, Gantt timeline, deliverables and this week's work. Add discussion pages when needed. HTML requires Python 3.8+ and a JavaScript-enabled browser. PDF export also needs a local Chrome, Chromium or Edge.

## Workflow

1. Resolve paths relative to this skill's own directory. Use the user's project directory for input and output. Turn notes into JSON using [the input guide](references/input_format_guide.md) and [schema](references/schema.json). Start from [the small example](examples/starter.json). Replace all sample dates, team names and statuses with verified project information. Ask only for missing facts needed to complete the report.
2. Pass the actual JSON file explicitly. Omitting `--data` runs a demo. If the user requests a theme, add `--theme` consistently to validation and generation. Otherwise the JSON theme takes precedence, falling back to `classic-navy`. Reuse an authorized PowerPoint template with `--pptx "/path/to/template.pptx"`. On macOS, extraction can use `qlmanage` and `sips`. Other systems use raw layout images when available.
3. From the skill directory, substitute the actual absolute paths below. Fix schema errors and date issues first. Review warnings for misspelled fields. Choose a fresh output name unless replacing a previous export was requested.

   ```bash
   python3 scripts/generate_report.py --data "/project/report.json" --validate
   python3 scripts/generate_report.py --data "/project/report.json" --output "/project/weekly-report.html"
   ```

4. Open the HTML with JavaScript enabled. Check the selected theme, company, dates, week markers, milestones, text clipping and slide count. When PDF is requested, run the command below and verify every page. If no supported browser is available, deliver the HTML and explain the remaining PDF dependency.

   ```bash
   python3 scripts/export_pdf.py --input "/project/weekly-report.html" --output "/project/weekly-report.pdf"
   ```

## Rules that the validator cannot fully check

### Timeline weeks: Monday–Friday, holidays annotated

- Each regular `timeline.weeks[].dates` is **Monday to Friday**, `M.D-M.D` (e.g. `9.14-9.18`), or `YYYY.M.D-YYYY.M.D` across years. The year comes from `project.reportDate`.
- **Never guess weekdays.** Compute them:
  ```python
  import datetime
  d = datetime.date(2026, 9, 16)
  mon = d - datetime.timedelta(days=d.weekday())
  fri = mon + datetime.timedelta(days=4)
  f"{mon.month}.{mon.day}-{fri.month}.{fri.day}"  # "9.14-9.18"
  ```
- Statutory-holiday weeks (国庆、春节、劳动节、中秋、端午、清明、元旦…): `"isHoliday": true` plus `"holidayName": "国庆假期"`. They render as a full-height golden column; no task bar is drawn there.
- Use `--fix-dates` on a working copy. It aligns non-holiday weeks to Mon-Fri **and writes the file back**; `--strict-dates` makes date issues fatal during generation.

### Slide 3 vs Slide 4

- **Slide 3 `deliverables`** — only major deliverables and milestone gates (需求基线确认, 系统开发完成, SIT/UAT 签收, Go-Live). Audience: sponsors/PMO. `progress` is a 1-2 sentence summary, `-` if not started.
- **Slide 4 `thisWeek`** — tactical work: what was done, next week's steps, immediate risks, the next two weeks' milestones. Bug fixes, API debugging and meetings go here, never on Slide 3.

### Slide 5+ `discussionSlides` (optional)

Add a page only when the meeting has to discuss or decide something. Layouts: `comparison` (options A/B/C with badges and a verdict), `cards` (2-4 column matrix), `agenda` / `deep-dive` (problem → proposal → impact rows), `table` (evaluation matrix), `custom` (raw HTML). An optional `conclusion` shows the decision or sign-off request. Pages are numbered from 5 automatically.

## Files

- `scripts/generate_report.py` — validate, embed data, apply theme/PPTX; `scripts/validate_data.py` — schema + cross-field checks
- `scripts/export_pdf.py` — headless Chrome PDF export; `scripts/pptx_extractor.py` — PPTX asset extraction
- `templates/weekly_report_template.html` — renderer, themes, presentation/edit modes
- `references/input_format_guide.md`, `references/schema.json`, `examples/sample_data.json`

End-user features of the generated HTML (presentation mode, in-place editing, in-browser PPTX import) are described in `README.md`.

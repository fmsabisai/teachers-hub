# Teacher Hub Implementation Plan

**Goal:** a public web app for planning, activities, assessment plans and marks. **Spec:** `../specs/2026-12-31-teacher-hub-design.md`
**Architecture:** static JS modules on Firebase Hosting; Firestore with owner-only rules; one callable Cloud Function that holds the AI keys. Pure logic lives apart from screens so it can be tested in Node.
**Stack:** Firebase, ExcelJS, docx, pdfmake; Python + PyMuPDF for the syllabus import only.

## Review focus
- Absent or missing marks are not zero. A mark above the maximum is refused.
- Class list with blank rows, duplicate names, swapped columns or an old .xls file.
- AI reply cut off, not JSON, or the daily limit reached.
- Syllabus table continuing over pages; one column per grade.
- An unapproved teacher, or another teacher, asking for a class.

## Tasks (each ends with passing tests and a commit)
- [ ] 1. Syllabus import: `tools/import_syllabi.py` -> `public/data/syllabi/index.json` + one file each `{id,subject,phase,grades,source,quality,themes[{name,grade,topics[{name,general[{text,specific[{text,subs}]}]}]}],assessment}`. Test: `tools/check_syllabi.py`
- [ ] 2. Marks logic `marks.js`: `presetFor(subject,grade)`, `termMark(items,marks,term)`, `promotion(...)`, `symbol(pct)`. Presets for D&T 5, 6, 7 and English L2 4-5, 6-7 from the syllabus tables. Test: `tests/logic.mjs`
- [ ] 3. Class lists `classlist.js`: `template()`, `readList(bytes) -> {learners, problems}`. Test: `tests/logic.mjs`
- [ ] 4. `firestore.rules` and `store.js`. Collections: users, profiles, classes, schemes, plans, activities, assess, marks, syllabi, settings, secrets, usage. Test: `tests/rules.mjs`
- [ ] 5. `functions/index.js`: `ask`, `models`; daily limit in `usage/{uid_day}`. Test: `tests/functions.mjs`
- [ ] 6. Look and frame: `app.css`, `app.js`, setup, dashboard, classes
- [ ] 7. Scheme of work, lesson plans, activities with memorandum, assessment plan
- [ ] 8. Mark sheet, Excel, PDF and Word files
- [ ] 9. Whole-app browser test on computer and phone sizes, README, privacy page
- [ ] 10. Firebase project, public repository, deploy, check the live site

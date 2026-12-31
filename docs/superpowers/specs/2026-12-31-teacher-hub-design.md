# Teacher Hub: design

**Why:** take planning and marks paperwork off Namibian teachers. Any school, grade or subject. The first real user teaches six classes: three English Second Language, three Design and Technology.

## Approaches (AI keys)
1. **Keys on a server, daily limit per teacher (chosen).** Teachers never see a key. Needs the pay-as-you-go Firebase plan.
2. Keys sent to each approved browser, as in the Okatana planner: any teacher could copy them.
3. Each teacher brings a key: too hard for many.

## Goals
- Setup: Google sign-in; school name, logo, region, teacher's name, subjects and grades, class-teacher role. The administrator approves new teachers.
- Classes: Excel class list template to download, fill in and upload. Mistakes are shown before anything is saved.
- Syllabuses: the current NIED version for every subject and grade, built in. Teachers can add their own.
- Planning: yearly scheme of work (week, skill/topic, competencies, activities, CA, date completed), then lesson plans in the Okatana layout with AI comparison.
- Activities: competency-based tasks, tests and rubrics, each with a memorandum.
- Assessment plan per class, from the syllabus rules, with dates; editable.
- Marks: each planned activity is a mark column. Term marks, symbols and promotion marks are calculated. Excel and PDF record sheets.
- Own modern look, good on phones; the school logo on printed documents.

## Rules
- There is one permanent administrator (the owner of the project).
- Learners and marks are readable by their teacher only, not by the administrator.
- AI keys can be written by the administrator and read by nobody except the server. Learner names are never sent to an AI service.
- `source/` (names, voice recording) never enters the public repository.
- A syllabus whose text could not be read reliably is marked as such, never passed off as complete.
- Symbols: A 80+, B 70-79, C 60-69, D 50-59, E 40-49, U 0-39 (Grades 4 to 12).

## Not included
Learner and parent accounts, report cards for the whole school, offline use, timetables.

## Builder's calls
Plain JavaScript modules as in Okatana. Separate Firebase project and public GitHub repository. Junior primary subjects use the English version of each syllabus plus the First Language syllabus of each language.

## Design system (supplied by the owner, 31 December 2026)
- **Colour:** Graphite #161B22 (text, brand panel), Cobalt #2855E8 (primary controls, active states, links), Porcelain #FFFFFF (surfaces), Cloud #F3F5F8 (subtle sections, table headers), Steel #64748B (secondary text, icons). Green for active, completed and saved; red for overdue and action required; steel for review.
- **Type:** Jost for headings: H1 40/48 bold, H2 32/40 bold, H3 24/32 semibold, H4 20/28 semibold, H5 16/24 medium. Roboto for the rest: L 16/24, body 14/20, S 12/16, label 12/16 medium, caption 11/16.
- **Spacing:** 4, 8, 12, 16, 24, 32, 48.
- **Frame:** white top bar with text tabs (cobalt underline when active), search and account; narrow icon rail on the left; breadcrumb, page title and date, actions on the right; a row of figures divided by thin lines; bordered cards with small radius; tables with a cloud header row and progress bars; outline icons.
- **Components:** primary, outlined, soft and disabled buttons; inputs with cobalt focus; state pills with a dot; underlined tabs; numbered pages; green and red feedback bars.
- **Phone:** menu button, logo and account at the top; figures as rows; full-width primary action.
- The mark is two slanted cobalt bars.
- **Brand name in the app:** Teachers Hub, "Education management platform", as on the board.
- **Status colours only:** green #16835D, red #B42335. No teal, orange, purple, lavender, beige, burgundy, gradients, illustrations or coloured sidebars.
- **Feel:** restrained Swiss editorial; hairlines rather than bulky cards; radius 6 to 10 px; crisp borders, very subtle shadows; no pill shapes; no meaningless copy or badges. A signature graphite panel (sign-in, setup).
- Figures on the workspace come from the teacher's own data. Nothing is invented: no attendance or engagement figure unless the app records it.

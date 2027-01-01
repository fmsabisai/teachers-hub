<p align="center"><a href="https://teachers-hub-na.web.app"><img src="public/guide/img/banner.png" alt="Teachers Hub: plan, teach and mark in one place, for teachers in Namibian schools" width="100%"></a></p>

<p align="center">
<a href="https://teachers-hub-na.web.app"><img alt="Open the app" src="https://img.shields.io/badge/Open-the%20app-2855E8?style=for-the-badge"></a>
<a href="https://teachers-hub-na.web.app/guide/"><img alt="Watch the guides" src="https://img.shields.io/badge/Watch-the%20guides-C2255C?style=for-the-badge"></a>
<a href="https://teachers-hub-na.web.app/guide/presentation.html"><img alt="Show the presentation" src="https://img.shields.io/badge/Show-the%20presentation-7A3FC4?style=for-the-badge"></a>
<a href="public/guide/pdf/user-guide.pdf"><img alt="Read the user guide" src="https://img.shields.io/badge/Read-the%20user%20guide-16835D?style=for-the-badge"></a>
</p>

**Teachers Hub** is a web app for teachers in Namibian schools, for every grade and every subject. Classes, schemes of work, lesson plans, tests with their memorandum, assessment plans and marks are in one place. It runs in the browser of a computer, a tablet or a phone.

<table><tr>
<td align="center" width="25%"><img src="public/guide/qr/app.png" width="170" alt="QR code: open the app"><br><b>Open the app</b></td>
<td align="center" width="25%"><img src="public/guide/qr/guide.png" width="170" alt="QR code: all guides"><br><b>All guides</b></td>
<td align="center" width="25%"><img src="public/guide/qr/presentation.png" width="170" alt="QR code: presentation"><br><b>Presentation</b></td>
<td align="center" width="25%"><img src="public/guide/qr/user-guide.png" width="170" alt="QR code: user guide"><br><b>User guide (PDF)</b></td>
</tr></table>

## 🎬 See it in one minute

<p align="center"><a href="https://teachers-hub-na.web.app/guide/#tour"><img src="public/guide/gif/tour.gif" alt="Animated tour of Teachers Hub" width="800"></a><br><a href="https://teachers-hub-na.web.app/guide/#tour">▶ Watch it with sound</a></p>

## 🌟 What it does for you

<table>
<tr>
<td width="50%" valign="top">

### 👥 One class list for everything

Bring in the class list once. The mark sheets, the averages and the printed documents all use the same list.

</td>
<td width="50%" valign="top">

### 📚 The syllabus is already there

178 NIED syllabuses, from Pre-Primary to AS level. You tick competencies instead of typing them.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🗓️ A year plan you can start from

The scheme of work is drafted over the school weeks, with dates. Last year's Word scheme can be used again.

</td>
<td width="50%" valign="top">

### ✍️ Help with writing, not a replacement

The AI writes a first version of a lesson or a test. You decide what stays. You can also write everything yourself.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📝 The memorandum is never missing

Questions, answers and marks are made together, and the app checks that the marks add up.

</td>
<td width="50%" valign="top">

### 📊 Marks without a calculator

Percentages, symbols, term marks and averages are worked out. An absent learner is never counted as zero.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🏫 Documents that look like your school

Lesson plans, tests and mark sheets print as PDF or Word with your school logo and name.

</td>
<td width="50%" valign="top">

### 📱 Works where you are

It opens in the browser of a computer, a tablet or a phone. There is nothing to install.

</td>
</tr>
</table>

## 🗂️ The assessment record sheet of every subject

Under **Record sheets** is the continuous assessment record sheet of each NIED syllabus: the same columns, highest marks and calculations as in the annexe of the syllabus. In a class, the tab **Record sheet** fills it with the learners and their marks.

* Add, rename, move, hide or delete columns. Change what a mark is out of and what it counts.
* Change the title, school details, paper (A4 or A3), arrangement of the terms, letter size, signatures and the calculation of the year.
* Print it, or save it as PDF, Word or Excel. The Excel sheet calculates by itself.

NIED prints no record sheet for Grade 10 to 12. There the sheet is made from the examination papers and their weights. The sheets are in `public/js/records-data.js`, and `tests/records.mjs` compares their totals with the totals that NIED printed.

## 🏫 An edition for one school

`node tools/edition.mjs okatana ../okatanasecondaryschool/public/hub` writes the copy that runs inside the portal of Okatana Secondary School. It has the crest and colours of the school, and it uses the accounts, classes and database of that portal. `editions/okatana` holds the settings and the files that differ.

## 🧭 Guides, screen by screen

Press a picture to watch the video with sound and to see every step. The school, the learners and the marks are invented.

<table>
<tr>
<td width="50%" valign="top">

### 1. Sign in and set up

<a href="https://teachers-hub-na.web.app/guide/#start"><img src="public/guide/gif/start.gif" alt="Animated guide: Sign in and set up" width="100%"></a>

Open Teachers Hub for the first time and enter your details.

**[▶ Video and all 6 steps](https://teachers-hub-na.web.app/guide/#start)**

</td>
<td width="50%" valign="top">

### 2. School logo, grades and term dates

<a href="https://teachers-hub-na.web.app/guide/#settings"><img src="public/guide/gif/settings.gif" alt="Animated guide: School logo, grades and term dates" width="100%"></a>

Make every document carry your school details.

**[▶ Video and all 5 steps](https://teachers-hub-na.web.app/guide/#settings)**

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 3. Create a class and add the learners

<a href="https://teachers-hub-na.web.app/guide/#class"><img src="public/guide/gif/class.gif" alt="Animated guide: Create a class and add the learners" width="100%"></a>

Use the Excel template to bring in a whole class list at once.

**[▶ Video and all 9 steps](https://teachers-hub-na.web.app/guide/#class)**

</td>
<td width="50%" valign="top">

### 4. Scheme of work

<a href="https://teachers-hub-na.web.app/guide/#scheme"><img src="public/guide/gif/scheme.gif" alt="Animated guide: Scheme of work" width="100%"></a>

Draft the whole year from the syllabus in one step.

**[▶ Video and all 7 steps](https://teachers-hub-na.web.app/guide/#scheme)**

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 5. Assessment plan

<a href="https://teachers-hub-na.web.app/guide/#plan"><img src="public/guide/gif/plan.gif" alt="Animated guide: Assessment plan" width="100%"></a>

Decide what counts, and when it is written.

**[▶ Video and all 6 steps](https://teachers-hub-na.web.app/guide/#plan)**

</td>
<td width="50%" valign="top">

### 6. Write a lesson plan with AI

<a href="https://teachers-hub-na.web.app/guide/#lesson"><img src="public/guide/gif/lesson.gif" alt="Animated guide: Write a lesson plan with AI" width="100%"></a>

From a syllabus competency to a complete lesson plan.

**[▶ Video and all 10 steps](https://teachers-hub-na.web.app/guide/#lesson)**

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 7. Activity with memorandum

<a href="https://teachers-hub-na.web.app/guide/#activity"><img src="public/guide/gif/activity.gif" alt="Animated guide: Activity with memorandum" width="100%"></a>

A task or a test, with the answers and the marks.

**[▶ Video and all 8 steps](https://teachers-hub-na.web.app/guide/#activity)**

</td>
<td width="50%" valign="top">

### 8. Enter marks and print the mark sheet

<a href="https://teachers-hub-na.web.app/guide/#marks"><img src="public/guide/gif/marks.gif" alt="Animated guide: Enter marks and print the mark sheet" width="100%"></a>

Percentages and symbols are worked out for you.

**[▶ Video and all 8 steps](https://teachers-hub-na.web.app/guide/#marks)**

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 9. Syllabuses and search

<a href="https://teachers-hub-na.web.app/guide/#find"><img src="public/guide/gif/find.gif" alt="Animated guide: Syllabuses and search" width="100%"></a>

Look up any NIED syllabus and find your own work.

**[▶ Video and all 5 steps](https://teachers-hub-na.web.app/guide/#find)**

</td>
<td width="50%" valign="top">

### 10. For the administrator

<a href="https://teachers-hub-na.web.app/guide/#admin"><img src="public/guide/gif/admin.gif" alt="Animated guide: For the administrator" width="100%"></a>

Approve teachers, connect the AI and watch how much it is used.

**[▶ Video and all 8 steps](https://teachers-hub-na.web.app/guide/#admin)**

</td>
</tr>
</table>

<details>
<summary><b>📖 Read all the steps here</b></summary>

#### 1. Sign in and set up

1. Open teachers-hub-na.web.app on a computer, tablet or phone. There is nothing to install.
2. Press Continue with Google and choose your own Google account. You do not need a new password.
3. The administrator approves every new teacher. This page opens by itself as soon as that is done.
4. Type your name as it should be printed on your documents.
5. Add your school, your region and your town. Then press Continue.
6. This is your workspace. Get started shows the four things to do first.

#### 2. School logo, grades and term dates

1. Open Settings with the gear at the bottom left.
2. Choose a picture of your school logo. It is printed at the top of every document.
3. Tick the grades that you teach.
4. Set the year you are working in, and compare the term dates with the ministry calendar at your school.
5. Press Save changes.

#### 3. Create a class and add the learners

1. Open Classes and press Create class. Make one class for each subject and group.
2. Choose the grade. The list then shows all NIED syllabuses for that grade.
3. Type the name of the group, for example 5A, and press Create class.
4. Download the class list template. It is an Excel file with the name of your class.
5. Fill in the surname, first names, sex and admission number. You can paste a list that you already have. Then save the file.
6. Press Upload class list and choose the file that you saved.
7. Check the list before it is saved. Anything that looks wrong is pointed out here.
8. Press Save.
9. The class list is ready, in alphabetical order. Only you can see it.

#### 4. Scheme of work

1. In your class, open Scheme of work.
2. Press Draft from the syllabus. If you have a Word scheme from last year, you can upload that instead.
3. The competencies are spread over the school weeks of the year, with the dates.
4. Every cell can be changed. Click in it and type. Your work is saved as you go.
5. Suggest activities lets the AI fill the empty activity cells of this term. Read them and change what does not fit.
6. Download the scheme as Word or PDF for your file.
7. The printed scheme of work carries your school name and logo.

#### 5. Assessment plan

1. Open Assessment plan in your class. For many subjects the plan of the syllabus is already filled in.
2. Each line is a task or a test, with the marks it is out of. Compare it with your syllabus and change what your school does differently.
3. When it is right, press Use this plan. It then appears in your mark sheet.
4. Press Fill in dates to spread the assessments over the term. You can change every date.
5. Download the plan for your file or for your head of department.
6. The assessment plan is ready to print.

#### 6. Write a lesson plan with AI

1. On the home page, press Create lesson.
2. Choose the class and the date.
3. Choose the topic, and tick the competencies for this lesson. They come from the NIED syllabus of your class.
4. Tick the teaching aids that you really have. You can also add wishes, or paste text from your textbook.
5. Press Write with AI. This can take from a few seconds to a few minutes.
6. When more than one AI is connected, each one writes its own version. Press the one that you like best.
7. Read the plan and make it yours. Every part can be changed, and the AI can make mistakes.
8. Learner notes, tasks and a memorandum are written with the plan.
9. Download the plan as Word or PDF.
10. The lesson plan, ready for your file.

#### 7. Activity with memorandum

1. Open Assessments. Find the task in the list and press Create activity.
2. The title, the marks and the date come from your assessment plan.
3. Tick the competencies that you want to assess.
4. Press Write activity and memorandum. You can also type your own questions.
5. The app checks that the marks of the questions add up to the total.
6. Change the questions and the answers as you like.
7. Learner copy gives you the paper for the class. Memorandum gives you the answers for marking.
8. On the left the learner copy, on the right the memorandum.

#### 8. Enter marks and print the mark sheet

1. Open Classes and press Marks next to the class.
2. Choose the term and type the marks. Press Enter to move down to the next learner.
3. Type A when a learner was absent. An absent or an empty mark is never counted as zero.
4. A mark that is higher than the total is shown in red, so typing mistakes are easy to see.
5. The class average, the highest and the lowest mark are worked out while you type.
6. The term percentage and the symbol are at the end of each row.
7. Download the mark sheet as Excel, PDF or Word.
8. The mark sheet, ready to print and sign.

#### 9. Syllabuses and search

1. Open Syllabuses. 178 NIED syllabuses are built in, from Pre-Primary to AS level.
2. Search for a subject, or choose a grade.
3. Open a syllabus to read its topics and competencies.
4. The original document of NIED is always the one that counts.
5. The search box at the top finds classes, learners, lessons and syllabuses.

#### 10. For the administrator

1. Open Administration. Only the administrator sees this tab. New teachers are at the top of the list.
2. Check the name and the email address, then press Approve. The teacher can start at once.
3. Close account shuts a teacher out without deleting any work. You can open the account again later.
4. Open AI connections to switch on the writing help.
5. Get a key from the maker of the AI and paste it here. It is kept on the server, and nobody can read it again.
6. Press Connect. The key is tested before it is saved.
7. Connected. One service is enough, and Gemini has a free allowance. ChatGPT and Claude are optional.
8. Set how many AI requests each teacher may make in a day. This keeps the cost under control.

</details>

## 📄 Documents to print and share

| | Document | What is in it | For whom |
|:-:|---|---|---|
| <a href="public/guide/pdf/user-guide.pdf"><img src="public/guide/img/cover-user-guide.webp" width="90" alt="User guide"></a> | **[User guide](public/guide/pdf/user-guide.pdf)** | Every screen, step by step, with pictures and QR codes to the videos | Every teacher |
| <a href="public/guide/pdf/quick-start.pdf"><img src="public/guide/img/cover-quick-start.webp" width="90" alt="Quick start"></a> | **[Quick start](public/guide/pdf/quick-start.pdf)** | One page: from signing in to the first mark sheet | To print and keep on the desk |
| <a href="public/guide/pdf/why-teachers-hub.pdf"><img src="public/guide/img/cover-why-teachers-hub.webp" width="90" alt="Why Teachers Hub"></a> | **[Why Teachers Hub](public/guide/pdf/why-teachers-hub.pdf)** | What it does for teachers, learners and the school | Principals and heads of department |
| <a href="public/guide/pdf/training-session.pdf"><img src="public/guide/img/cover-training-session.webp" width="90" alt="Training session"></a> | **[Training session](public/guide/pdf/training-session.pdf)** | A plan for a workshop of 60 minutes, with a checklist | Whoever trains the colleagues |
| <a href="public/guide/pdf/administrator-guide.pdf"><img src="public/guide/img/cover-administrator-guide.webp" width="90" alt="Administrator guide"></a> | **[Administrator guide](public/guide/pdf/administrator-guide.pdf)** | Approve teachers, connect the AI, control the use | The administrator |
| <a href="public/guide/pdf/poster.pdf"><img src="public/guide/img/cover-poster.webp" width="90" alt="Poster"></a> | **[Poster](public/guide/pdf/poster.pdf)** | A3 poster with a QR code | The staff room |
| <a href="public/guide/pdf/qr-cards.pdf"><img src="public/guide/img/cover-qr-cards.webp" width="90" alt="QR cards"></a> | **[QR cards](public/guide/pdf/qr-cards.pdf)** | Cards to cut out, one for each guide | To hand out |
| <a href="public/guide/Teachers-Hub-presentation.pptx"><img src="public/guide/img/cover-slides.webp" width="150" alt="Slides"></a> | **[Slides for PowerPoint](public/guide/Teachers-Hub-presentation.pptx)** | The presentation with speaker notes, to change and show yourself | Training |

## 🚀 Start in six steps

1. Open **[teachers-hub-na.web.app](https://teachers-hub-na.web.app)** and sign in with Google.
2. Wait until the administrator has approved you. The page then opens by itself.
3. Enter your name, your school and, under Settings, the logo and the term dates.
4. Create a class and choose its syllabus.
5. Download the Excel template, fill in the learners and upload it.
6. Draft the scheme of work, and write your first lesson.

## ❓ Questions

<details><summary><b>Do I need the internet?</b></summary><br>Yes. Teachers Hub works in the browser and saves your work online, so that you can open it on another device. Download what you need as PDF or Word before you go where there is no connection.</details>
<details><summary><b>My page says "Waiting for approval".</b></summary><br>The administrator has to approve every new teacher once. The page opens by itself after that. Tell the administrator that you have signed in.</details>
<details><summary><b>The AI keeps saying "Writing…".</b></summary><br>It can take from a few seconds to a few minutes. Leave the page open. If it does not answer, you get a message and can try again, and a failed request does not count.</details>
<details><summary><b>May I trust what the AI writes?</b></summary><br>Read it as you would read a colleague's draft. It can make mistakes. Check the facts, the marks and the level before you use it.</details>
<details><summary><b>Who can see my learners and their marks?</b></summary><br>In the app only you can open them. Other teachers and the administrator's account cannot. Learner names and marks are never sent to the AI.</details>
<details><summary><b>The term dates are not right.</b></summary><br>Open Settings and change them. Some dates of 2027 are estimates until you compare them with the ministry calendar.</details>
<details><summary><b>A learner was absent. What do I type?</b></summary><br>Type A. The mark is left out of the percentage. An empty cell means that the mark still has to come.</details>
<details><summary><b>Is this an official ministry system?</b></summary><br>No. Teachers Hub is an independent project. The syllabuses are the work of NIED, and the original documents are the ones that count.</details>

## 🔒 Privacy

In the app only you can open your classes, learners, marks and lessons. Learner names and marks are never sent to the AI. The [privacy page](https://teachers-hub-na.web.app/privacy.html) says what is stored, and what the administrator can see.

> [!NOTE]
> Teachers Hub is an independent project and not a system of the ministry. The syllabus texts are the work of [NIED](https://www.nied.edu.na/documents/syllabuses/index.html), Ministry of Education, Namibia. The original documents are the ones that count. The AI can make mistakes: read its texts before you use them.

---

<details>
<summary><b>🛠️ For developers</b></summary>

### How it is built

Plain JavaScript without a build step in `public/`, Firebase Authentication and Firestore (`firestore.rules`), and two Cloud Functions in `functions/` that keep the AI keys on the server.

### Run and test

```
npm install
npm install --prefix functions
npm run test logic     # needs nothing else
npm test               # needs the Firebase CLI, Java 21 or newer, and Chrome or Edge
```

### Put it on another Firebase project

1. Create a project with Google sign-in and Firestore, and add a web app. Put its values in `public/js/config.js`.
2. Set the administrator: put the SHA-256 of the administrator's Google address in `firestore.rules` and `functions/index.js`.
3. `firebase deploy`. The functions need the Blaze (pay-as-you-go) plan. Everything except the AI works without them.
4. Sign in as the administrator and connect the AI services under Administration.

`tools/import_syllabi.py` shows how the syllabuses were read.

### Make the guides again

After a change to the app, the guides are filmed again in the real app with an invented school. The spoken sentences are recordings in `tools/guide/voice`. When a sentence changes, only that one has to be recorded again.

```
pip install pillow opencv-python numpy imageio-ffmpeg python-pptx pymupdf segno
node tools/guide/capture.mjs      # films every step
python tools/guide/pages.py
python tools/guide/shots.py
python tools/guide/qr.py
python tools/guide/video.py       # videos and animated pictures
node tools/guide/build.mjs        # web guide, presentation, PDFs
python tools/guide/slides.py      # PowerPoint and covers
node tools/guide/readme.mjs       # this page
```

The words are in `tools/guide/capture.mjs` (steps) and `tools/guide/content.mjs` (everything else).

</details>

# Teachers Hub

A web app for teachers in Namibian schools: classes, schemes of work, lesson plans, activities with memorandums, assessment plans and marks. For every grade and subject.

- 178 NIED syllabuses are built in (Pre-Primary to AS level). The original documents at [NIED](https://www.nied.edu.na/documents/syllabuses/index.html) are the ones that count.
- Class lists come in through an Excel template. Problems are shown before anything is saved.
- Schemes of work are drafted from the syllabus, or taken from an earlier Word scheme and given the dates of the new year.
- Lesson plans and activities can be written by AI (Gemini, ChatGPT, Claude side by side) or by hand.
- Mark sheets work out term marks, symbols and promotion marks. Absent and missing marks are never counted as zero.
- Documents print as PDF and Word with the school's logo.

## How it is built

Plain JavaScript without a build step in `public/`, Firebase Authentication and Firestore (`firestore.rules`), and two Cloud Functions in `functions/` that keep the AI keys on the server. Class lists and marks can be read only by their own teacher.

## Run and test

```
npm install
npm install --prefix functions
npm run test logic     # needs nothing else
npm test               # needs the Firebase CLI, Java 21 or newer, and Chrome or Edge
```

## Put it on another Firebase project

1. Create a project with Google sign-in and Firestore, and add a web app. Put its values in `public/js/config.js`.
2. Set the administrator: put the SHA-256 of the administrator's Google address in `firestore.rules` and `functions/index.js`.
3. `firebase deploy`. The functions need the Blaze (pay-as-you-go) plan. Everything except the AI works without them.
4. Sign in as the administrator and connect the AI services under Administration.

Syllabus texts are the work of NIED, Ministry of Education, Namibia. `tools/import_syllabi.py` shows how they were read.

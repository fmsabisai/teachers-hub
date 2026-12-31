/* Writes README.md, the front page on GitHub, from the same words as the guides. */
import fs from 'node:fs'; import { BENEFITS, FAQ, DOCS } from './content.mjs';
const T = JSON.parse(fs.readFileSync('tools/guide/topics.json')), G = JSON.parse(fs.readFileSync('tests/shots/guide/steps.json')), D = 'public/guide', S = T.site, W = T.guide, C = T.color, bd = (l, m, c, u) => `<a href="${u}"><img alt="${l} ${m}" src="https://img.shields.io/badge/${encodeURIComponent(l.replace(/-/g, '--'))}-${encodeURIComponent(m.replace(/-/g, '--'))}-${c.slice(1)}?style=for-the-badge"></a>`;
const ICON = { class: '👥', find: '📚', scheme: '🗓️', lesson: '✍️', activity: '📝', marks: '📊', settings: '🏫', start: '📱' }, teach = G.filter(g => g.id !== 'admin'), pair = (l, f) => { let o = ''; for (let i = 0; i < l.length; i += 2) o += `<tr>\n${[l[i], l[i + 1]].map(x => `<td width="50%" valign="top">\n\n${x ? f(x) : ''}\n\n</td>`).join('\n')}\n</tr>\n`; return `<table>\n${o}</table>`; }, no = g => G.indexOf(g) + 1;
fs.writeFileSync('README.md', `<p align="center"><a href="${S}"><img src="${D}/img/banner.png" alt="Teachers Hub: plan, teach and mark in one place, for teachers in Namibian schools" width="100%"></a></p>

<p align="center">
${bd('Open', 'the app', C.tour, S)}
${bd('Watch', 'the guides', C.lesson, W)}
${bd('Show', 'the presentation', C.plan, W + 'presentation.html')}
${bd('Read', 'the user guide', C.class, `${D}/pdf/user-guide.pdf`)}
</p>

**Teachers Hub** is a web app for teachers in Namibian schools, for every grade and every subject. Classes, schemes of work, lesson plans, tests with their memorandum, assessment plans and marks are in one place. It runs in the browser of a computer, a tablet or a phone.

<table><tr>
<td align="center" width="25%"><img src="${D}/qr/app.png" width="170" alt="QR code: open the app"><br><b>Open the app</b></td>
<td align="center" width="25%"><img src="${D}/qr/guide.png" width="170" alt="QR code: all guides"><br><b>All guides</b></td>
<td align="center" width="25%"><img src="${D}/qr/presentation.png" width="170" alt="QR code: presentation"><br><b>Presentation</b></td>
<td align="center" width="25%"><img src="${D}/qr/user-guide.png" width="170" alt="QR code: user guide"><br><b>User guide (PDF)</b></td>
</tr></table>

## 🎬 See it in one minute

<p align="center"><a href="${W}#tour"><img src="${D}/gif/tour.gif" alt="Animated tour of Teachers Hub" width="800"></a><br><a href="${W}#tour">▶ Watch it with sound</a></p>

## 🌟 What it does for you

${pair(BENEFITS, ([c, t, p]) => `### ${ICON[c]} ${t}\n\n${p}`)}

## 🧭 Guides, screen by screen

Press a picture to watch the video with sound and to see every step. The school, the learners and the marks are invented.

${pair(G, g => `### ${no(g)}. ${g.title}\n\n<a href="${W}#${g.id}"><img src="${D}/gif/${g.id}.gif" alt="Animated guide: ${g.title}" width="100%"></a>\n\n${g.about}\n\n**[▶ Video and all ${g.steps.length} steps](${W}#${g.id})**`)}

<details>
<summary><b>📖 Read all the steps here</b></summary>

${G.map(g => `#### ${no(g)}. ${g.title}\n\n${g.steps.map((s, i) => `${i + 1}. ${s.say}`).join('\n')}`).join('\n\n')}

</details>

## 📄 Documents to print and share

| | Document | What is in it | For whom |
|:-:|---|---|---|
${DOCS.map(([f, t, p, w]) => `| <a href="${D}/pdf/${f}.pdf"><img src="${D}/img/cover-${f}.webp" width="90" alt="${t}"></a> | **[${t}](${D}/pdf/${f}.pdf)** | ${p} | ${w.replace(/^For (.)/, (_, a) => a.toUpperCase())} |`).join('\n')}
| <a href="${D}/Teachers-Hub-presentation.pptx"><img src="${D}/img/cover-slides.webp" width="150" alt="Slides"></a> | **[Slides for PowerPoint](${D}/Teachers-Hub-presentation.pptx)** | The presentation with speaker notes, to change and show yourself | Training |

## 🚀 Start in six steps

1. Open **[${S.replace('https://', '')}](${S})** and sign in with Google.
2. Wait until the administrator has approved you. The page then opens by itself.
3. Enter your name, your school and, under Settings, the logo and the term dates.
4. Create a class and choose its syllabus.
5. Download the Excel template, fill in the learners and upload it.
6. Draft the scheme of work, and write your first lesson.

## ❓ Questions

${FAQ.map(([q, a]) => `<details><summary><b>${q}</b></summary><br>${a.replace(/</g, '&lt;')}</details>`).join('\n')}

## 🔒 Privacy

In the app only you can open your classes, learners, marks and lessons. Learner names and marks are never sent to the AI. The [privacy page](${S}/privacy.html) says what is stored, and what the administrator can see.

> [!NOTE]
> Teachers Hub is an independent project and not a system of the ministry. The syllabus texts are the work of [NIED](https://www.nied.edu.na/documents/syllabuses/index.html), Ministry of Education, Namibia. The original documents are the ones that count. The AI can make mistakes: read its texts before you use them.

---

<details>
<summary><b>🛠️ For developers</b></summary>

### How it is built

Plain JavaScript without a build step in \`public/\`, Firebase Authentication and Firestore (\`firestore.rules\`), and two Cloud Functions in \`functions/\` that keep the AI keys on the server.

### Run and test

\`\`\`
npm install
npm install --prefix functions
npm run test logic     # needs nothing else
npm test               # needs the Firebase CLI, Java 21 or newer, and Chrome or Edge
\`\`\`

### Put it on another Firebase project

1. Create a project with Google sign-in and Firestore, and add a web app. Put its values in \`public/js/config.js\`.
2. Set the administrator: put the SHA-256 of the administrator's Google address in \`firestore.rules\` and \`functions/index.js\`.
3. \`firebase deploy\`. The functions need the Blaze (pay-as-you-go) plan. Everything except the AI works without them.
4. Sign in as the administrator and connect the AI services under Administration.

\`tools/import_syllabi.py\` shows how the syllabuses were read.

### Make the guides again

After a change to the app, the guides are filmed again in the real app with an invented school. The spoken sentences are recordings in \`tools/guide/voice\`. When a sentence changes, only that one has to be recorded again.

\`\`\`
pip install pillow opencv-python numpy imageio-ffmpeg python-pptx pymupdf segno
node tools/guide/capture.mjs      # films every step
python tools/guide/pages.py
python tools/guide/shots.py
python tools/guide/qr.py
python tools/guide/video.py       # videos and animated pictures
node tools/guide/build.mjs        # web guide, presentation, PDFs
python tools/guide/slides.py      # PowerPoint and covers
node tools/guide/readme.mjs       # this page
\`\`\`

The words are in \`tools/guide/capture.mjs\` (steps) and \`tools/guide/content.mjs\` (everything else).

</details>
`);

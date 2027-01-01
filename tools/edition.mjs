/* An edition of Teachers Hub that lives inside the portal of one school: the same app, with the name, crest and colours of the school,
   and with the accounts, classes and database of that portal (editions/<id>/js replaces files of public/js).
   node tools/edition.mjs okatana <folder>   writes the finished copy, for example ../okatana-live/public/hub */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), LEAVE = new Set(['guide', 'privacy.html', '404.html', 'js/pages/admin.js']);
export function edition(id, out) {
  const src = path.join(ROOT, 'editions', id), { description, icon, theme, folder, ...brand } = JSON.parse(fs.readFileSync(path.join(src, 'brand.json'))), read = f => fs.readFileSync(path.join(out, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(out, f), s), swap = (s, a, b) => { if (!s.includes(a)) throw Error(`Not found while building the edition: ${a}`); return s.replaceAll(a, b); };
  if (path.basename(out) !== folder) throw Error(`The folder has to be called ${folder}`); fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(ROOT, 'public'), out, { recursive: true, filter: f => !LEAVE.has(path.relative(path.join(ROOT, 'public'), f).split(path.sep).join('/')) });
  if (brand.hide?.includes('lessons')) fs.rmSync(path.join(out, 'js/pages/lessons.js'));
  for (const d of ['img', 'js']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true }); fs.copyFileSync(path.join(src, 'theme.css'), path.join(out, 'css', 'theme.css'));
  let page = read('index.html'); for (const [a, b] of [['Teachers Hub', brand.name], ['<link rel="icon" href="img/mark.svg" type="image/svg+xml">', `<link rel="icon" href="${icon}" type="image/png">`], ['<link rel="stylesheet" href="css/app.css">', '<link rel="stylesheet" href="css/app.css">\n<link rel="stylesheet" href="css/theme.css">'], ['Lesson plans, activities, assessment plans and marks for Namibian teachers.', description], ['content="#161B22"', `content="${theme}"`]]) page = swap(page, a, b); write('index.html', page);
  write('js/config.js', `${read('js/config.js').trimEnd()}\nwindow.TH.brand = ${JSON.stringify(brand)};\n`); return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(edition(process.argv[2], path.resolve(process.argv[3])));

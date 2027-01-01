/* An edition of Teachers Hub for one school: the same app and the same accounts, with the name, crest and colours of the school.
   node tools/edition.mjs okatana [folder]   writes a complete, ready to host copy. Default folder: the repository of the edition, next to this one */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function edition(id, to) {
  const src = path.join(ROOT, 'editions', id), { site, repository, description, icon, theme, ...brand } = JSON.parse(fs.readFileSync(path.join(src, 'brand.json'))), out = to || path.join(ROOT, '..', repository), pub = path.join(out, 'public'), read = f => fs.readFileSync(path.join(pub, f), 'utf8'), write = (f, s) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), s); };
  const swap = (s, a, b) => { if (!s.includes(a)) throw Error(`Not found while building the edition: ${a}`); return s.replaceAll(a, b); };
  fs.rmSync(pub, { recursive: true, force: true }); fs.cpSync(path.join(ROOT, 'public'), pub, { recursive: true, filter: f => path.relative(path.join(ROOT, 'public'), f).split(path.sep)[0] !== 'guide' });
  fs.cpSync(path.join(src, 'img'), path.join(pub, 'img'), { recursive: true }); fs.copyFileSync(path.join(src, 'theme.css'), path.join(pub, 'css', 'theme.css'));
  const look = s => swap(swap(swap(s, 'Teachers Hub', brand.name), '<link rel="icon" href="img/mark.svg" type="image/svg+xml">', `<link rel="icon" href="${icon}" type="image/png">`), '<link rel="stylesheet" href="css/app.css">', '<link rel="stylesheet" href="css/app.css">\n<link rel="stylesheet" href="css/theme.css">');
  write('public/index.html', swap(swap(look(read('index.html')), 'Lesson plans, activities, assessment plans and marks for Namibian teachers.', description), 'content="#161B22"', `content="${theme}"`)); write('public/privacy.html', look(read('privacy.html')));
  write('public/js/config.js', `${read('js/config.js').trimEnd()}\nwindow.TH.brand = ${JSON.stringify(brand)};\n`);
  write('public/404.html', `<!doctype html><html lang="en"><meta charset="utf-8"><title>${brand.name}</title><script>location.replace(/github\\.io$/.test(location.hostname) ? '/' + location.pathname.split('/')[1] + '/' : '/')</script><p>This page has moved. <a href="/">Open ${brand.name}</a></p></html>\n`); write('public/.nojekyll', '');
  const { hosting } = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'))); hosting.headers = hosting.headers.filter(h => !h.source.startsWith('/guide')); write('firebase.json', JSON.stringify({ hosting }, null, 2) + '\n'); write('.firebaserc', JSON.stringify({ projects: { default: site } }, null, 2) + '\n');
  for (const f of ['README.md', 'pages.yml']) if (fs.existsSync(path.join(src, f))) write(f === 'pages.yml' ? '.github/workflows/pages.yml' : f, fs.readFileSync(path.join(src, f), 'utf8')); write('.gitignore', '.firebase/\n*.log\n'); return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(edition(process.argv[2] || 'okatana', process.argv[3] && path.resolve(process.argv[3])));

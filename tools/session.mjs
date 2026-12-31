// Opens Teachers Hub against the Firebase emulators with an invented Google account. Used by the tests.
import fs from 'node:fs'; import { launch, wait } from './browser.mjs'; import { serve } from './serve.mjs';
const cfg = 'window.TH={firebase:{apiKey:"demo",projectId:"demo-teachers-hub",appId:"1:1:web:1",authDomain:"localhost"},region:"europe-west1",emulator:true}';
export async function studio() {
  const site = await serve(), b = await launch(), errors = [];
  const device = async (who, { w = 1280, h = 900, mobile = false, email = `${who}@example.com` } = {}) => {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
    p.on('pageerror', e => errors.push(who + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(who + ': ' + m.text())); p.on('dialog', d => d.accept());
    p.setDefaultTimeout(15000); await p.setRequestInterception(true);
    p.on('request', async r => {
      const u = r.url(); if (u.endsWith('/js/config.js')) return r.respond({ contentType: 'text/javascript', body: cfg });
      if (u.endsWith('/js/store.js')) return r.respond({ contentType: 'text/javascript', body: fs.readFileSync('public/js/store.js', 'utf8').replace('await au.signInWithPopup(p);', `await au.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(JSON.stringify({sub:'${who}',email:'${email}',email_verified:true,name:'${who[0].toUpperCase() + who.slice(1)} Example'})));`) });
      r.continue();
    });
    await p.goto(site.url, { waitUntil: 'networkidle0' });
    p.go = async h => { await p.evaluate(h => { location.hash = h; }, h); await wait(300); };
    p.tap = async (sel, text = '') => { await p.waitForFunction((s, t) => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent !== null && !x.disabled && (!t || x.textContent.includes(t))); if (!e) return false; e.click(); return true; }, { timeout: 15000 }, sel, text).catch(e => { throw Error(`${who} tap ${sel} ${text}: ${e.message}`); }); await wait(120); };
    p.fill = async (sel, v) => { await p.waitForSelector(sel, { timeout: 15000 }); await p.$eval(sel, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v); await wait(60); };
    p.see = (t, ms = 15000) => p.waitForFunction(t => document.body.innerText.toLowerCase().includes(t.toLowerCase()), { timeout: ms }, t).catch(async () => { await p.screenshot({ path: 'tests/shots/failed.png' }).catch(() => { }); throw Error(`${who} does not see "${t}"`); });
    p.enter = async () => { await p.tap('#in'); await p.waitForFunction(() => !document.querySelector('#in'), { timeout: 15000 }); };
    /** Takes what the page would download, without a download. */
    p.files = async (f) => { await p.evaluate(() => { window.__got = []; const go = window.__go ||= HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!this.download) return go.call(this); const n = this.download; fetch(this.href).then(r => r.arrayBuffer()).then(b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); window.__got.push([n, btoa(s)]); }); }; }); await f(); await p.waitForFunction(() => window.__got.length, { timeout: 40000 }); const [n, d] = await p.evaluate(() => window.__got[0]); return { name: n, data: Buffer.from(d, 'base64') }; };
    return p;
  };
  return { device, errors, url: site.url, close: async () => { await b.close(); site.close(); } };
}

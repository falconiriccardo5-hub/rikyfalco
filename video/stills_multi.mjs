// Fotogrammi di controllo di più composizioni con un solo bundle, in parallelo.
// Uso: node stills_multi.mjs N1Marta:1,2.5,8 N2Squat:3,10   ->  out/<Comp>_<fotogramma>.jpg
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const browserExecutable = process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const br = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'swangle'}});
const jobs = [];
for (const a of process.argv.slice(2)) {
  const [id, ts] = a.split(':');
  const composition = await selectComposition({serveUrl, id, puppeteerInstance: br});
  for (const s of ts.split(',')) jobs.push({id, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30))});
}
await Promise.all([0, 1, 2].map(async () => {
  for (let j; (j = jobs.shift()); ) {
    const output = `out/${j.id}_${String(j.frame).padStart(4, '0')}.jpg`;
    try { await renderStill({composition: j.composition, serveUrl, output, frame: j.frame, puppeteerInstance: br, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5}); } catch (e) { console.log('ERR', output, String(e).slice(0, 300)); }
  }
}));
await br.close({silent: true});
console.log('fatto');

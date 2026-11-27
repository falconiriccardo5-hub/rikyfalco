// Genera le icone PNG (iPhone e Android) da public/icon.svg
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const svg = fs.readFileSync(path.join(__dirname, '../public/icon.svg'), 'utf8');
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, size, rounded] of [['apple-touch-icon.png', 180, false], ['icon-192.png', 192, true], ['icon-512.png', 512, false]]) {
    const s = rounded ? svg : svg.replace('rx="112"', 'rx="0"');
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:#0b1220">${s.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.screenshot({ path: path.join(__dirname, '../public', name), omitBackground: false });
  }
  await b.close();
})();

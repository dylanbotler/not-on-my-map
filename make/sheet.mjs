// node make/sheet.mjs OUTDIR : one PNG per map, to look at
import { MAPS } from './draw.mjs';
import { pathToFileURL } from 'url';
import fs from 'fs';
export const FONTS = [['AS', 'AlegreyaSans-Regular', 400], ['AS', 'AlegreyaSans-Bold', 700], ['RB', 'ReenieBeanie', 400], ['CM', 'ChelseaMarket-Regular', 400], ['GH', 'GochiHand-Regular', 400], ['AM', 'AmaticSC-Bold', 400], ['LB', 'LaBelleAurore', 400]];
export const css = base => FONTS.map(([f, u, w]) => `@font-face{font-family:${f};font-weight:${w};src:url(${base}fonts/${u}.ttf)}`).join('\n');
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import(process.env.PLAYWRIGHT);
  const out = process.argv[2], b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 848 } });
  const docs = new URL('../docs/', import.meta.url).href;
  for (const [k, f] of Object.entries(MAPS)) {
    const h = new URL('../docs/_t.html', import.meta.url);
    fs.writeFileSync(h, `<meta charset=utf-8><style>${css('')}body{margin:0}svg{display:block}</style>${f()}`);
    await p.goto(h.href); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${k}.png` }); fs.unlinkSync(h);
  }
  await b.close();
}

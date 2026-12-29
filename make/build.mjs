// PLAYWRIGHT=.../playwright/index.mjs node make/build.mjs : docs/index.html, the two PDFs and card.png
import fs from 'fs';
import { MAPS } from './draw.mjs';
import { css } from './sheet.mjs';
const docs = new URL('../docs/', import.meta.url), rd = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LOST = [
  { id: 'nine', name: 'A house', thing: 'No. 9', map: 'ghost', at: [995, 366], text: 'Maureen has a letter for No. 9, Main Street. She has done this round for years and there is no No. 9.', found: 'No. 9 is between 7 and 11, on Ada\'s map. It was pulled down in 1911, but Ada still lives there.' },
  { id: 'ring', name: 'A gold ring', thing: 'the gold ring', map: 'child', at: [520, 335], text: 'Ada\'s ring came off in the pond when she was skating, in 1889. She looks for it most nights.', found: 'Nell found the ring in the pond and buried it under the oak, for pirates.' },
  { id: 'mitten', name: 'A red mitten', thing: 'the red mitten', map: 'pigeon', at: [705, 718], text: 'Nell had both mittens on the bridge. Then she only had one.', found: 'The mitten is in the pigeon\'s nest, on the mill roof. It is very warm.' },
  { id: 'cock', name: 'A gold friend', thing: 'the pigeon\'s friend', map: 'dog', at: [578, 142], text: 'Pigeon\'s friend stood on the church and knew which way the wind was. After the storm he was gone.', found: 'The weathercock blew off the church and landed under the vicarage hedge. Biscuit has tasted it.' },
  { id: 'ball', name: 'The ball', thing: 'the ball', map: 'post', also: 'pigeon', at: [420, 492], text: 'Biscuit\'s ball went up. Balls come down. This one has not come down.', found: 'The ball is in the shop gutter, and has been dripping down Maureen\'s neck.' },
];
const html = rd('./page.html').replace('/*FONTS*/', () => css('')).replace('<!--MAPS-->', () => Object.values(MAPS).map(f => f()).join('\n')).replace('/*LOST*/', () => JSON.stringify(LOST));
fs.writeFileSync(new URL('index.html', docs), html);

const { chromium } = await import(process.env.PLAYWRIGHT);
const b = await chromium.launch(), p = await b.newPage(), tmp = new URL('_t.html', docs);
const load = async h => { fs.writeFileSync(tmp, h); await p.goto(tmp.href); await p.evaluate(() => document.fonts.ready); };
const foot = ['Five residents have each lost something. Every lost thing is on somebody else\'s map.', ...Array(5).fill('Hold any two maps together against a window. They line up.')];
for (const [name, w, h] of [['a4', 297, 210], ['letter', 279.4, 215.9]]) {
  const pages = Object.values(MAPS).map((f, i) => `<section>${f()}<p class="f"><span>${foot[i]}</span><span>Not on My Map, ${i + 1} of 6. dylanbotler.com/not-on-my-map</span></p></section>`).join('');
  await load(`<!doctype html><meta charset="utf-8"><title>Not on My Map</title><style>${css('')}
@page{size:${w}mm ${h}mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:AS;color:#2d2f31}
section{width:${w}mm;height:${h}mm;break-after:page;position:relative;overflow:hidden}section:last-child{break-after:auto}
section svg{position:absolute;left:${(w - 264) / 2}mm;top:8mm;width:264mm;height:186.56mm}
.f{position:absolute;left:${(w - 264) / 2}mm;width:264mm;top:196mm;margin:0;display:flex;justify-content:space-between;font-size:10.5pt}
.a{padding:16mm 24mm;font-size:14pt;line-height:1.35}.a h1{margin:0 0 5mm;font-size:26pt}.a ul{margin:0 0 7mm;padding-left:6mm}.a li{margin-bottom:1.8mm}
.l{border:.5mm solid #8a857a;padding:6mm 9mm;width:150mm;margin:4mm auto;transform:rotate(-1deg);font:21pt/1.25 GH;color:#3b3560}
</style>${pages}<section class="a"><h1>Answers</h1><ul>${LOST.map(l => `<li>${l.found}</li>`).join('')}</ul><p>So Maureen can deliver her letter to No. 9. It says:</p><div class="l">Dear Lady,<br>how are you I am fine. Are you a ghost. It's OK if you are.<br>Love from Nell<br>PS I found a ring, is it yours</div><p>The parish council has been told about No. 9. It says No. 9 is not on the map.</p></section>`);
  await p.pdf({ path: new URL(`not-on-my-map-${name}.pdf`, docs).pathname, preferCSSPageSize: true, printBackground: true });
}
// the card: one village, six strips, each cut from a different map
await p.setViewportSize({ width: 1200, height: 630 });
await load(`<meta charset="utf-8"><style>${css('')}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative}div{position:absolute;top:0;height:630px;width:200px;overflow:hidden;border-right:2px solid #2d2f31}svg{position:absolute;top:-118px;width:1200px;height:848px}</style>` +
  ['child', 'post', 'council', 'pigeon', 'dog', 'ghost'].map((k, i) => `<div style="left:${i * 200}px">${MAPS[k]().replace('<svg', `<svg style="left:${-i * 200}px"`)}</div>`).join(''));
await p.screenshot({ path: new URL('card.png', docs).pathname });
fs.unlinkSync(tmp); await b.close();

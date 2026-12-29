// Six maps of one village. Every map uses the same coordinates (1200 x 848),
// so any two line up when one is laid over the other.
export const W = 1200, H = 848;

let s = 1;
const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const j = a => (rnd() - 0.5) * 2 * a;
const n = v => Math.round(v * 10) / 10;

// ---- the village itself ----
const MAIN = [[-10, 452], [200, 440], [400, 446], [600, 430], [820, 418], [1000, 428], [1210, 405]];
const CHURCH_LANE = [[400, 446], [374, 360], [352, 290], [330, 215]];
const VIC_LANE = [[352, 290], [400, 235], [470, 205]];
const MILL_LANE = [[600, 430], [612, 520], [604, 610], [612, 690], [640, 770], [650, 860]];
const SCHOOL_LANE = [[820, 418], [850, 330], [880, 260], [910, 195]];
const PLOTS_LANE = [[200, 440], [180, 540], [165, 570]];
const LANES = [CHURCH_LANE, VIC_LANE, MILL_LANE, SCHOOL_LANE, PLOTS_LANE];
const RIVER = [[-10, 742], [180, 722], [380, 690], [604, 655], [800, 662], [1000, 640], [1210, 655]];
const GREEN = [[452, 402], [472, 262], [700, 240], [772, 390], [600, 402]];
const POND = [662, 315], OAK = [520, 325];
const B = {
  1: [60, 395, 56, 44, -3], 3: [140, 390, 58, 46, -2], 5: [225, 388, 56, 44, 0],
  7: [905, 370, 60, 46, 3], 11: [1085, 362, 64, 48, -4],
  2: [70, 503, 58, 44, -3], 4: [280, 500, 58, 46, 1], shop: [400, 508, 86, 56, 0], 6: [510, 494, 56, 44, -3],
  chips: [700, 488, 74, 50, -2], 8: [808, 478, 56, 44, 0], 10: [940, 482, 56, 44, 2], 12: [1024, 484, 50, 44, 0], 14: [1078, 480, 50, 44, -3],
  church: [300, 165, 116, 50, 0], vicarage: [470, 160, 82, 56, 4], school: [930, 150, 140, 70, 2],
  hall: [800, 582, 90, 54, 0], mill: [705, 718, 78, 60, 4], vet: [1120, 572, 74, 50, 0],
};
const NINE = [995, 366, 60, 46, 0];
const COCK = [235, 165];
export const FOUND = {
  nine: { ghost: [995, 366] }, ring: { child: [520, 325] }, mitten: { pigeon: [705, 718] },
  cock: { dog: [570, 140] }, ball: { post: [400, 508], pigeon: [400, 508] },
};

// ---- drawing helpers ----
const smooth = (p, closed) => {
  const g = i => closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))];
  let d = `M${n(p[0][0])},${n(p[0][1])}`;
  for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)},${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)},${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])},${n(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
};
const dens = (p, step, closed) => {
  const o = [], q = closed ? [...p, p[0]] : p;
  for (let i = 0; i < q.length - 1; i++) {
    const [a, b] = [q[i], q[i + 1]], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let t = 0; t < k; t++) o.push([a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k]);
  }
  if (!closed) o.push(p[p.length - 1]);
  return o;
};
const at = o => Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join('');
const P = (d, o) => `<path d="${d}"${at({ fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...o })}/>`;
const wob = (p, amp, step = 40, closed) => smooth(dens(p, step, closed).map(([x, y]) => [x + j(amp), y + j(amp)]), closed);
const corners = ([x, y, w, h, r], g = 0) => {
  const a = r * Math.PI / 180, c = Math.cos(a), q = Math.sin(a);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const X = u * (w / 2 + g), Y = v * (h / 2 + g); return [x + X * c - Y * q, y + X * q + Y * c]; });
};
const poly = p => 'M' + p.map(q => n(q[0]) + ',' + n(q[1])).join('L') + 'Z';
const ell = ([x, y], a, b, amp = 0, k = 14) => smooth(Array.from({ length: k }, (_, i) => [x + (a + j(amp)) * Math.cos(i / k * 6.2832), y + (b + j(amp)) * Math.sin(i / k * 6.2832)]), true);
const offset = (p, d) => p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - (b[1] - a[1]) / l * d, y + (b[0] - a[0]) / l * d]; });
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const mk = (font, size, fill, lead = 1.05, extra = {}) => (x, y, t, o = {}) => {
  const z = o.s || size, L = t.split('|');
  return `<text x="${x}" y="${y}"${at({ 'font-family': font, 'font-size': z, fill: o.f || fill, 'text-anchor': o.a || 'middle', ...extra, ...(o.x || {}) })}${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ''}>` +
    L.map((l, i) => `<tspan x="${x}" dy="${i ? n(z * lead) : 0}">${esc(l)}</tspan>`).join('') + '</text>';
};
const G = (x, y, sc, r, inner) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc})">${inner}</g>`;
const cock = (fill, line) => P('M0,16V36M-11,36H11', { stroke: line, 'stroke-width': 4 }) + P('M8,-32L7,-43L14,-37L18,-45L21,-36L27,-38L23,-29Z', { fill, stroke: line, 'stroke-width': 2.5 }) + P('M-12,-4C-18,-30 -42,-34 -48,-14C-42,-20 -35,-17 -33,-11C-43,-11 -46,1 -39,6C-34,0 -29,2 -27,7C-20,20 -6,23 5,18C19,13 25,-2 22,-20L34,-23L23,-28C22,-38 10,-38 8,-28C6,-14 -2,-4 -12,-4Z', { fill, stroke: line, 'stroke-width': 3 }) + P('M16,-28v.1', { stroke: line, 'stroke-width': 5 }) + P('M-14,6C-6,12 4,8 8,-2', { stroke: line, 'stroke-width': 2.5 });
const MITTEN = 'M-9,18L-10,-6C-10,-22 10,-22 10,-6L10,0C16,-8 23,-3 18,5L10,13L9,18Z';
const svg = (id, label, bg, inner) => `<svg class="map" data-map="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${bg}"/>${inner}</svg>`;

// ---- 1. the parish council ----
function council() {
  s = 11; let o = ''; const T = mk('AS', 15, '#3a3f42');
  for (let x = 200; x < W; x += 200) o += P(`M${x},0V${H}`, { stroke: '#d9dcd8', 'stroke-width': 1 });
  for (let y = 212; y < H; y += 212) o += P(`M0,${y}H${W}`, { stroke: '#d9dcd8', 'stroke-width': 1 });
  o += P(poly([...GREEN]), { fill: '#d5e6c3', stroke: '#a9c492' });
  o += P(poly(corners([110, 620, 150, 86, -4])), { fill: '#e3e9cf', stroke: '#a9b48a', 'stroke-dasharray': '4 4' });
  o += P(poly(corners([320, 170, 215, 105, 0])), { fill: '#e3e9d9', stroke: '#a9b49a' });
  o += P(smooth(RIVER), { stroke: '#8fbcd0', 'stroke-width': 35 }) + P(smooth(RIVER), { stroke: '#c3dfea', 'stroke-width': 32 });
  o += P(ell(POND, 58, 32), { fill: '#c3dfea', stroke: '#8fbcd0', 'stroke-width': 1.5 });
  const all = [[MAIN, 30], ...LANES.map(l => [l, 18])];
  for (const [l, w] of all) o += P(smooth(l), { stroke: '#8d9290', 'stroke-width': w, 'stroke-linecap': 'butt' });
  for (const [l, w] of all) o += P(smooth(l), { stroke: '#fff', 'stroke-width': w - 3 });
  for (const [k, b] of Object.entries(B)) { o += P(poly(corners(b)), { fill: '#c9beb0', stroke: '#6e675e', 'stroke-width': 1.3 }); if (+k) o += T(b[0], b[1] + 5, k); }
  o += P(poly(corners([COCK[0], COCK[1], 34, 38, 0])), { fill: '#a99c8b', stroke: '#6e675e' }) + P('M235,153V177M227,161H243', { stroke: '#fff', 'stroke-width': 3 });
  o += P(ell(OAK, 17, 17), { fill: '#a5c48a', stroke: '#6f9155' });
  o += T(300, 235, 'Church') + T(470, 116, 'Vicarage') + T(930, 155, 'School') + T(400, 554, 'Post Office & Stores') + T(700, 493, 'Fish bar') + T(800, 587, 'Village hall') + T(1120, 577, 'Vet') + T(705, 768, 'Mill (disused)') + T(110, 624, 'Allotments') + T(662, 320, 'Pond', { f: '#3c6f86' }) + T(572, 290, 'The Green', { f: '#55743c' }) + T(520, 360, 'Oak', { f: '#55743c' }) + T(880, 422, 'MAIN STREET', { s: 13, x: { 'letter-spacing': 3 }, r: 2 }) + T(1010, 645, 'River Dither', { f: '#3c6f86', r: -3 });
  o += `<rect x="24" y="768" width="430" height="66" fill="#fbfcfa" stroke="#3a3f42"/>` + T(40, 798, 'MUCH MISLAID', { s: 27, a: 'start', x: { 'font-weight': 700, 'letter-spacing': 2 } }) + T(40, 822, 'Issued by the Parish Council. This map is complete.', { s: 16, a: 'start' });
  o += `<rect x="850" y="744" width="326" height="90" fill="#fbfcfa" stroke="#3a3f42"/>` + T(866, 772, 'Lost property', { s: 20, a: 'start', x: { 'font-weight': 700 } }) + T(866, 796, 'Nothing has been reported lost.', { s: 16, a: 'start' }) + T(866, 818, 'Forms are available from the hall (closed).', { s: 16, a: 'start' });
  o += P('M1150,100V44M1138,62L1150,40L1162,62', { stroke: '#3a3f42', 'stroke-width': 2.5 }) + T(1150, 122, 'N', { s: 20 });
  return svg('council', 'The parish council map of Much Mislaid. Neat, grey and official. It says nothing is lost.', '#fbfcfa', o);
}

// ---- 2. Maureen, who does the post ----
function post() {
  s = 22; let o = ''; const ink = '#27408b', red = '#c0322b'; const T = mk('RB', 25, ink, 0.86);
  const pen = { stroke: ink, 'stroke-width': 2.2 };
  for (const [l, w] of [[MAIN, 15], ...LANES.map(q => [q, 9])]) for (const d of [w, -w]) o += P(wob(offset(l, d), 1.8, 60), { ...pen, 'stroke-width': 1.5, opacity: 0.6 });
  for (const d of [16, -16]) o += P(wob(offset(RIVER, d), 3, 50), { stroke: '#5d83c4', 'stroke-width': 1.8 });
  const rt = p => P(wob(p, 2, 50), { stroke: red, 'stroke-width': 3, 'stroke-dasharray': '10 9' });
  o += rt(offset(MAIN, 3)) + rt(CHURCH_LANE.slice(0, 3)) + rt(VIC_LANE) + rt(SCHOOL_LANE) + rt([[590, 434], [520, 370], [450, 300], [400, 250]]);
  for (const [k, b] of Object.entries(B)) {
    o += P(wob(corners(b), 1.6, 30, true), { ...pen, fill: '#fffaf0' });
    if (+k) o += T(b[0], b[1] + 11, k, { s: 38 });
  }
  o += P(wob(corners(NINE, -4), 2, 20, true), { stroke: red, 'stroke-width': 2, 'stroke-dasharray': '3 8' }) + T(995, 380, '9??', { f: red, s: 40 });
  o += T(976, 278, "There's a 7.|There's an 11.|WHERE IS 9", { f: red }) + P('M995,328V338', { stroke: red, 'stroke-width': 2 });
  o += T(20, 352, '1: flap BITES', { a: 'start' }) + T(160, 290, "3: Nell's. Postcards|from a gran", {}) + T(235, 236, '5: "no junk mail".|It is ALL junk mail', {});
  o += T(70, 548, '2: chats.|Allow 20 min') + T(262, 546, "4: never in.|(Is in.)") + T(400, 505, 'PO & shop', { s: 24 }) + T(400, 526, 'start 6.30', { s: 21 });
  o += P(wob([[356, 481], [444, 481]], 1, 20), { stroke: ink, 'stroke-width': 5 }) + P(ell([432, 474], 7, 7), { fill: '#e6c62e', stroke: ink, 'stroke-width': 1.5 }) + T(395, 592, "Gutter drips down my neck.|There's a BALL stuck in it", { f: red }) + P('M452,572C474,550 466,494 442,478', { stroke: red, 'stroke-width': 2 });
  o += T(538, 542, '6: parcels.|So many parcels', { a: 'middle' }) + T(700, 497, 'chips', { s: 28 }) + T(698, 538, '(Friday treat)') + T(828, 526, "8: cat sits|IN letterbox") + T(928, 526, '10: lovely|porch') + T(1084, 526, '12 & 14: not speaking') + T(800, 590, 'hall') + T(1120, 580, 'vet') + T(1120, 618, '(bills)');
  o += T(1124, 240, '11: Biscuit.|Sees me off|every day. I|was going|anyway') + T(300, 172, 'church') + T(290, 115, 'no letterbox. Ask Him') + T(470, 167, 'vicar') + T(500, 96, 'letterbox at ANKLE height.|Why') + T(930, 158, 'SCHOOL', { s: 32 }) + T(930, 84, 'give post to the office,|NOT to a child');
  o += T(705, 726, 'mill') + T(738, 778, 'nobody. Cooing') + T(610, 285, 'short cut (dry days)') + T(610, 312, 'mud (the rest)') + T(110, 625, 'allotments: marrow|season, use back lane', {}) + T(870, 662, 'river', { f: '#5d83c4' });
  o += T(26, 806, "MY ROUND", { s: 54, a: 'start' }) + T(230, 806, 'Maureen. If I am ever off sick, use this', { s: 27, a: 'start' });
  o += P(wob(corners([1005, 775, 350, 112, -1]), 2, 60, true), { stroke: red, 'stroke-width': 2.5 }) + T(850, 758, 'LOST: a house.', { s: 38, f: red, a: 'start' }) + T(850, 786, "No. 9. I've got a letter for it, in|crayon. I've carried it since March.", { a: 'start', s: 26 });
  return svg('post', "Maureen the postwoman's map, in blue biro, with notes on every letterbox. She cannot find No. 9.", '#f6ecd2', o);
}

// ---- 3. Biscuit, a dog (dogs see blues, yellows and greys) ----
function dog() {
  s = 33; let o = `<defs>${[['dy', '#e8b90f'], ['db', '#4f79b8'], ['dg', '#8d8d84']].map(([i, c]) => `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".55" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
  const K = '#2f3338', bl = '#2d5596'; const T = mk('CM', 17, K, 1.15);
  const smell = (x, y, r, c, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${c})"/>`;
  o += P(wob(MAIN, 5, 60), { stroke: '#dcd8c4', 'stroke-width': 44 }); for (const l of LANES) o += P(wob(l, 5, 50), { stroke: '#dcd8c4', 'stroke-width': 26 });
  o += P(wob(RIVER, 6, 50), { stroke: '#8fb0dc', 'stroke-width': 44 });
  o += smell(700, 488, 210, 'dy', 130) + smell(520, 325, 90, 'dy') + smell(1085, 362, 110, 'dy') + smell(140, 390, 90, 'dy', 70) + smell(662, 315, 80, 'db', 48) + smell(808, 500, 60, 'dg') + smell(1120, 572, 90, 'dg', 60) + smell(570, 140, 90, 'dg', 60) + smell(995, 366, 50, 'db') + smell(930, 150, 130, 'dy', 80) + smell(110, 620, 110, 'dg', 60) + smell(300, 165, 90, 'dg', 60);
  for (const k of [11, 'shop', 3, 'school', 'church']) o += P(wob(corners(B[k], 6), 4, 30, true), { stroke: K, 'stroke-width': 5, opacity: 0.85 });
  o += T(700, 512, 'CHIPS', { s: 62 }) + T(690, 537, 'smell reaches as far|as my nose does', { s: 15 });
  o += T(1085, 360, 'HOME', { s: 21, f: bl }) + T(1085, 300, 'bed. bowl. bed.', { s: 18 });
  const lamp = (x, y, t, c = K) => P(`M${x},${y}V${y - 34}M${x - 8},${y - 34}H${x + 8}`, { stroke: K, 'stroke-width': 5 }) + T(x, y + 17, t, { s: 15, f: c });
  o += lamp(60, 462, 'mine') + lamp(262, 450, 'mine') + lamp(480, 440, 'mine') + lamp(885, 428, 'NOT mine', bl) + lamp(960, 440, 'mine now') + lamp(1160, 425, 'mine');
  o += T(400, 512, 'BALL', { s: 30, f: bl }) + P('M452,548V474M442,488L452,470L462,488', { stroke: bl, 'stroke-width': 5 }) + T(395, 566, 'Went UP here. Threw itself.|Balls come down. I check.', { f: bl });
  o += P(ell(OAK, 30, 26, 5), { stroke: K, 'stroke-width': 5 }) + T(520, 332, 'NEWS', { s: 20 }) + T(530, 374, 'read it twice a day', { s: 15 }) + T(664, 321, 'big drink') + T(790, 700, 'wet. excellent.', { f: bl }) + T(300, 662, 'also wet. also excellent.', { f: bl, r: -8 });
  o += T(140, 386, 'the small|one', { s: 14 }) + T(140, 330, 'drops toast', { s: 18 }) + T(930, 148, 'small ones|kept here', { s: 19 }) + T(930, 215, 'they get out at 3', { s: 15 }) + T(300, 170, 'one mouse', { s: 18 });
  o += P(ell([796, 566], 4, 7), { fill: K }) + P(ell([820, 566], 4, 7), { fill: K }) + P('M782,555L786,540L796,550M820,550L830,540L834,555', { stroke: K, 'stroke-width': 4 }) + T(808, 598, 'CAT', { s: 24 }) + T(808, 617, 'it knows what it did', { s: 14 });
  o += T(982, 362, 'nobody here.|she is nice.', { f: bl, s: 15 });
  o += P(wob([[1070, 545], [1170, 600], [1075, 580], [1165, 550], [1080, 605], [1175, 575]], 6, 40), { stroke: K, 'stroke-width': 7 }) + T(1040, 588, 'NO', { s: 28 });
  o += T(1030, 510, 'The stranger comes with paper. I bark.|She leaves. Every day it works.', { s: 15 });
  o += P(wob([[490, 172], [540, 160], [600, 166], [660, 160]], 8, 14), { stroke: '#8d8d62', 'stroke-width': 15, opacity: 0.6 }) + G(575, 138, 1.05, 48, cock('#e8b90f', K)) + T(585, 212, 'Hard bird. Under the hedge.|Does not run. Does not taste.');
  o += T(110, 615, 'digging', { s: 24 }) + T(116, 637, 'they say no. they mean yes.', { s: 14 }) + T(705, 745, 'fast birds', { s: 18 });
  o += T(26, 818, 'WHERE THINGS SMELL', { s: 34, a: 'start' }) + T(450, 818, 'by Biscuit', { s: 20, a: 'start', f: bl });
  o += P(wob(corners([1005, 780, 350, 104, 1]), 3, 50, true), { stroke: K, 'stroke-width': 5 }) + T(848, 768, 'LOST: BALL', { s: 28, a: 'start' }) + T(848, 794, 'It is yellow. It is the best one.|It is the only one.', { a: 'start' }) + P(ell([1140, 762], 15, 15), { fill: '#f0cf2c', stroke: K, 'stroke-width': 4 });
  return svg('dog', "Biscuit the dog's map, made of smells in yellow, blue and grey. The chip shop is enormous. He has lost his ball.", '#fbf7e2', o);
}

// ---- 4. Nell, six and a half ----
function child() {
  s = 44; let o = ''; const K = '#3b3560'; const T = mk('GH', 20, K, 0.98);
  const cr = (p, c, w, a = 3, st = 26, cl) => P(wob(p, a, st, cl), { stroke: c, 'stroke-width': w, opacity: 0.85 }) + P(wob(p, a, st, cl), { stroke: c, 'stroke-width': w * 0.5, opacity: 0.7 });
  const scrib = (x, y, w, h, c, k) => { const p = []; for (let i = 0; i <= k; i++) p.push([x + (i % 2 ? w / 2 : -w / 2) + j(4), y - h / 2 + h * i / k]); return P(smooth(p), { stroke: c, 'stroke-width': 6, opacity: 0.4 }); };
  const house = (x, y, w, h, c, door = '#7a4a2b') => scrib(x, y, w * 0.8, h * 0.8, c, 9) + cr([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], c, 4, 1.6, 30, true) + cr([[x - w / 2 - 6, y - h / 2], [x, y - h / 2 - h * 0.5], [x + w / 2 + 6, y - h / 2]], c, 4, 1.4, 30) + cr([[x - 5, y + h / 2], [x - 5, y + h / 6], [x + 6, y + h / 6], [x + 6, y + h / 2]], door, 3, 0.7, 20);
  o += scrib(600, 325, 270, 140, '#58a839', 26);
  o += cr(offset(MAIN, 0), '#f0802c', 26, 4, 40); for (const l of LANES) o += cr(l, '#c9a77c', 9, 3, 30);
  for (const d of [-13, -3, 8]) o += cr(offset(RIVER, d), '#3f8fd6', 7, 4, 30);
  o += P(ell(POND, 56, 30, 4), { fill: '#a9d3f2', stroke: '#3f8fd6', 'stroke-width': 5 }) + P('M640,318L652,296L662,318', { fill: '#6d7782', stroke: K, 'stroke-width': 2.5 }) + T(672, 366, 'shark pond (1 shark)', { s: 19 });
  o += house(140, 372, 84, 66, '#d8352f') + T(140, 302, 'MY HOUSE', { s: 28, f: '#d8352f' });
  o += house(930, 145, 190, 78, '#6b7fb8') + T(930, 150, 'SCHOOL', { s: 34 }) + T(930, 212, '26 children and a hamster');
  const cols = { 1: '#e0a520', 5: '#8a5bb5', 7: '#2f9a86', 2: '#d66aa0', 4: '#58a839', 6: '#e0a520', 8: '#8a5bb5', 10: '#d66aa0', 12: '#58a839', 14: '#2f9a86' };
  for (const [k, c] of Object.entries(cols)) o += house(B[k][0], B[k][1] + 4, 40, 30, c);
  o += house(1085, 368, 56, 40, '#e0a520') + T(1106, 298, 'BISCUIT lives here.|He is the best dog', { f: '#a8700d', s: 19 });
  o += house(400, 512, 74, 42, '#2f9a86') + T(392, 556, "shop. 10p sweets|are 15p now", { s: 18 }) + house(700, 490, 60, 40, '#3f8fd6') + T(706, 536, 'CHIPS!!!', { s: 28, f: '#e0a520' });
  o += house(300, 172, 100, 46, '#8d8d96') + cr([[222, 190], [222, 130], [235, 92], [248, 130], [248, 190]], '#8d8d96', 4, 1.5, 24) + T(292, 106, 'BONG', { s: 24 }) + T(252, 222, 'where bats are');
  o += house(470, 170, 60, 38, '#8a5bb5') + T(478, 122, 'has a piano. Good biscuits') + house(1120, 580, 56, 38, '#58a839') + T(1002, 562, 'our hamster|went here and|he CAME BACK') + house(800, 588, 70, 38, '#d66aa0') + T(806, 630, 'discos') + T(540, 552, 'wall you can|walk on') + cr([[466, 530], [578, 526]], '#8d8d96', 6);
  o += T(250, 450, 'LAVA', { s: 30, f: '#fff' }) + T(905, 434, 'LAVA', { s: 30, f: '#fff' }) + T(1152, 470, '(the kerb|is safe)', { s: 16 });
  // the lady
  o += P('M978,392C972,352 980,330 995,330C1010,330 1018,352 1012,392', { stroke: '#8a9ad0', 'stroke-width': 4, 'stroke-dasharray': '2 8' }) + P(ell([995, 336], 11, 12), { stroke: '#8a9ad0', 'stroke-width': 3.5, fill: '#fff' }) + P('M1010,356L1030,334', { stroke: '#8a9ad0', 'stroke-width': 4 }) + P('M991,334v1M999,334v1M991,340q4,4 8,0', { stroke: K, 'stroke-width': 2.4 }) + T(985, 236, "The LADY. She waves from|where there isn't a house.|I wrote to her", { f: '#5468ad' });
  // treasure
  o += cr([[520, 345], [520, 318]], '#7a4a2b', 9, 1, 12) + P(ell([520, 296], 34, 26, 5), { fill: '#8fcf6d', stroke: '#3d8a2a', 'stroke-width': 4 }) + P('M506,336L534,362M534,336L506,362', { stroke: '#d8352f', 'stroke-width': 7 }) + T(570, 234, 'TREASURE. A gold ring! I found it|in the pond and buried it, for pirates', { f: '#d8352f', s: 20 });
  // mill and mitten
  o += house(705, 722, 70, 44, '#8d8d96') + T(724, 772, "haunted (it's not,|it's pigeons)", { s: 18 }) + P(smooth(offset(MILL_LANE.slice(1, 4), 12)), { stroke: '#d8352f', 'stroke-width': 4, 'stroke-dasharray': '2 10' }) + T(448, 606, 'I had it when I was|ON the bridge. Then|I only had one', { f: '#d8352f' }) + P('M540,624L582,648', { stroke: '#d8352f', 'stroke-width': 3 });
  o += scrib(110, 620, 130, 60, '#58a839', 12) + T(110, 618, "Grandad's beans") + T(110, 640, '(do not eat raw)', { s: 17 });
  o += P(ell([1150, 60], 30, 30, 2), { fill: '#ffd84d', stroke: '#f0a92c', 'stroke-width': 5 }) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785 + 0.2; return cr([[1150 + 42 * Math.cos(a), 60 + 42 * Math.sin(a)], [1150 + 58 * Math.cos(a), 60 + 58 * Math.sin(a)]], '#f0a92c', 5, 1, 30); }).join('');
  o += T(26, 806, 'EVERYWHERE', { s: 52, a: 'start', f: '#d8352f' }) + T(352, 806, 'by Nell, 6 and a half', { s: 26, a: 'start' });
  o += cr(corners([1005, 780, 350, 100, 0]), '#3f8fd6', 5, 2, 50, true) + T(850, 772, 'LOST: my red mitten', { s: 30, a: 'start', f: '#d8352f' }) + T(850, 800, 'Gran knitted it. The other one|is sad', { a: 'start', s: 22 }) + G(1145, 798, 1.1, 8, P(MITTEN, { stroke: '#d8352f', 'stroke-width': 3, 'stroke-dasharray': '3 5' }));
  return svg('child', "Nell's map, in wax crayon. Main Street is lava. There is treasure under the oak. She has lost a red mitten.", '#ffffff', o);
}

// ---- 5. Pigeon ----
function pigeon() {
  s = 55; let o = ''; const K = '#39434c', te = '#1f7470', pk = '#a03e70'; const T = mk('AM', 23, K, 1.02);
  const roof = (b, sh = '#8b98a3') => {
    const c = corners(b), [x, y, w, h, r] = b, a = r * Math.PI / 180, k = Math.max(0, w / 2 - h / 2), e1 = [x - k * Math.cos(a), y - k * Math.sin(a)], e2 = [x + k * Math.cos(a), y + k * Math.sin(a)];
    return P(poly(c), { fill: sh, stroke: K, 'stroke-width': 2 }) + P(poly([c[0], c[1], e2, e1]), { fill: '#b9c3ca', stroke: K, 'stroke-width': 1.5 }) + P(poly([c[1], c[2], e2]), { fill: '#a2aeb7', stroke: K, 'stroke-width': 1.5 }) + P(poly([c[0], c[3], e1]), { fill: '#cfd6da', stroke: K, 'stroke-width': 1.5 });
  };
  for (const i of [0, 1, 3, 4, 6, 7, 8]) { const x = 40 + i * 135, y = 60 + (i * 83) % 200 + (i % 2 ? 330 : 0); o += P(`M${x},${y}c22,-12 40,10 66,-2`, { stroke: '#c3cfd2', 'stroke-width': 2.5 }) + P(`M${x + 58},${y - 8}l9,6l-7,9`, { stroke: '#c3cfd2', 'stroke-width': 2.5 }); }
  for (const b of Object.values(B)) o += roof(b);
  const ch = (b, dx = 14) => `<rect x="${b[0] + dx - 5}" y="${b[1] - 9}" width="10" height="10" fill="#7b4a3e" stroke="${K}" stroke-width="1.5"/>`;
  for (const k of [1, 3, 5, 2, 4, 6, 10, 14, 'chips', 'vicarage']) o += ch(B[k]);
  o += T(64, 358, 'WARM CHIMNEY') + T(140, 336, 'WARMER') + T(236, 354, 'WARMEST. TAKEN.') + T(70, 548, 'COLD CHIMNEY.|TALKS TOO MUCH.') + T(280, 545, 'GOOD LEDGE') + T(532, 540, 'BOXES. LOTS|OF BOXES.');
  o += T(682, 538, 'BEST CHIMNEY.|SMELLS OF FRIDAY.', { f: te }) + T(478, 214, 'NICE FLAT BIT') + T(930, 98, 'BIG ROOF. AT 12: CRUSTS. AT 3: NOISE.', { f: te }) + T(800, 633, 'DULL ROOF') + T(1092, 622, 'DO NOT LAND.|THEY ARE KIND TO YOU IN THERE.', { s: 21 });
  // yellow egg in the gutter
  o += P(ell([432, 477], 7, 7), { fill: '#f0cf2c', stroke: K, 'stroke-width': 1.5 }) + T(385, 566, 'YELLOW EGG IN THE GUTTER.|SAT ON IT FOR A WEEK. NOTHING.', { f: pk });
  // nest
  s = 7; for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, r = 16 + rnd() * 11, x = 705 + r * 1.25 * Math.cos(a), y = 718 + r * Math.sin(a), b = a + 1.57 + j(0.6); o += P(`M${n(x - 9 * Math.cos(b))},${n(y - 9 * Math.sin(b))}L${n(x + 9 * Math.cos(b))},${n(y + 9 * Math.sin(b))}`, { stroke: rnd() < 0.5 ? '#6d5136' : '#9a7a52', 'stroke-width': 2.4 }); }
  o += G(705, 716, 0.85, 70, P(MITTEN, { fill: '#cf2f2a', stroke: '#7c1713', 'stroke-width': 1.5 }));
  o += T(700, 778, 'MY NEST. TWIGS, TWIGS, TWIGS,|ONE RED WOOLLY THING. VERY WARM.', { f: pk });
  // church
  o += roof([235, 165, 40, 44, 0]) + P(ell(COCK, 36, 36), { stroke: pk, 'stroke-width': 3, 'stroke-dasharray': '3 8' }) + T(235, 108, 'HE STOOD HERE', { f: pk, s: 27 }) + T(320, 227, 'TALLEST ROOF. EMPTY NOW.') + P('M285,132C350,95 420,90 500,132M488,118L502,133L482,136', { stroke: te, 'stroke-width': 3, 'stroke-dasharray': '10 7' }) + T(395, 84, 'THE WIND THAT NIGHT', { f: te });
  // no roof
  o += P(poly(corners(NINE)), { stroke: K, 'stroke-width': 1.5, 'stroke-dasharray': '2 8' }) + T(995, 308, 'NO ROOF.|STILL WARM.', { f: te });
  o += P(ell([808, 478], 92, 62), { stroke: pk, 'stroke-width': 2.5, 'stroke-dasharray': '9 7' }) + T(788, 408, 'CAT CAN REACH THIS FAR', { f: pk }) + T(808, 488, 'CAT', { s: 28, x: { stroke: '#eef2f1', 'stroke-width': 5, 'paint-order': 'stroke' } });
  o += T(1085, 318, 'DOG. SHOUTS.') + T(905, 334, 'SPIKES. RUDE.') + T(1000, 536, 'THREE ROOFS, ALL FINE') + T(600, 398, 'MAN WITH BREAD (TUESDAYS)', { f: te }) + P(ell(POND, 58, 32), { fill: '#cfe3e6', stroke: te, 'stroke-width': 2 }) + T(662, 322, 'BATH') + P(ell(OAK, 34, 34, 5, 11), { fill: '#a9c3a0', stroke: K, 'stroke-width': 2 }) + T(520, 332, 'OWL');
  o += T(180, 640, 'PEOPLE WALK ABOUT IN THE GAPS|BETWEEN THE ROOFS.|NOBODY KNOWS WHY.', { s: 27 });
  o += T(26, 818, 'ROOFS', { s: 66, a: 'start' }) + T(190, 818, 'BY PIGEON', { s: 32, a: 'start', f: te });
  o += P(poly(corners([1005, 772, 360, 128, 0])), { stroke: pk, 'stroke-width': 2.5 }) + T(842, 744, 'LOST: MY FRIEND', { s: 36, a: 'start', f: pk }) + T(842, 772, 'GOLD. STOOD ON ONE LEG ON THE CHURCH.|ALWAYS KNEW WHICH WAY THE WIND WAS.|BIG STORM, THEN GONE. NEVER SAID A WORD.', { a: 'start' });
  return svg('pigeon', "Pigeon's map: only roofs, ledges and wind. Pigeon has lost a gold friend who stood on the church.", '#eef2f1', o);
}

// ---- 6. Ada, of No. 9 ----
function ghost() {
  s = 66; let o = ''; const K = '#6a4a30', L = '#b9a288'; const T = mk('LB', 20, K, 1.1);
  const old = (b, h = 6) => { const c = corners(b); let q = P(wob(c, 0.8, 30, true), { fill: '#efe2c8', stroke: K, 'stroke-width': 2.2 }); for (let t = h; t < b[2]; t += h) { const f = t / b[2]; q += P(`M${n(c[0][0] + (c[1][0] - c[0][0]) * f)},${n(c[0][1] + (c[1][1] - c[0][1]) * f)}L${n(c[0][0] + (c[1][0] - c[0][0]) * f + (c[3][0] - c[0][0]) * 0.32)},${n(c[0][1] + (c[1][1] - c[0][1]) * f + (c[3][1] - c[0][1]) * 0.32)}`, { stroke: K, 'stroke-width': 0.9, opacity: 0.7 }); } return q; };
  const tree = (x, y, r) => P(ell([x, y], r, r * 0.85, r * 0.16, 9), { stroke: K, 'stroke-width': 1.6, fill: '#e6dcbc' }) + P(`M${x},${y + r * 0.8}v${n(r * 0.6)}`, { stroke: K, 'stroke-width': 2 });
  for (const [l, w] of [[MAIN, 12], [CHURCH_LANE, 7], [VIC_LANE, 6], [SCHOOL_LANE, 6], [PLOTS_LANE, 5]]) for (const d of [w, -w]) o += P(wob(offset(l, d), 1.6, 50), { stroke: K, 'stroke-width': 1.3, opacity: 0.75 });
  for (const d of [17, 9, 0, -9, -17]) o += P(wob(offset(RIVER, d), 1.8, 40), { stroke: '#7f8f92', 'stroke-width': Math.abs(d) > 12 ? 2 : 0.9, opacity: 0.85 });
  // the ford, and the way to it
  o += P(wob([[592, 442], [560, 530], [520, 600], [500, 668], [520, 740], [560, 790]], 3, 40), { stroke: K, 'stroke-width': 2, 'stroke-dasharray': '7 6' });
  // later buildings: faint
  for (const k of [1, 5, 2, 4, 6, 8, 10, 12, 14, 'hall', 'vet', 7]) o += P(poly(corners(B[k])), { stroke: L, 'stroke-width': 1.3, 'stroke-dasharray': '2 5' });
  for (const k of [3, 'shop', 'chips', 'church', 'vicarage', 'mill', 11]) o += old(B[k]);
  o += old([235, 165, 38, 42, 0]) + P('M235,120V144M228,128H242', { stroke: K, 'stroke-width': 2 });
  o += P(wob(corners([320, 170, 215, 105, 0]), 1.5, 40, true), { stroke: K, 'stroke-width': 1.2, opacity: 0.7 });
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) o += tree(870 + i * 32 + j(4), 128 + k * 42 + j(4), 12);
  o += tree(520, 325, 15) + P(ell(POND, 58, 32, 2), { stroke: '#7f8f92', 'stroke-width': 2, fill: '#e7e6d8' }) + P(ell(POND, 46, 23, 2), { stroke: '#7f8f92', 'stroke-width': 0.9 });
  // home
  o += P(ell([995, 366], 62, 50), { fill: '#fff6dc', opacity: 0.9 }) + old(NINE, 5) + `<rect x="990" y="372" width="11" height="17" fill="${K}"/>` + T(1000, 254, "Home. Number 9. They took it down|in 1911. I have not mentioned it.|No post since, naturally.", { s: 23 }) + P('M995,308V338', { stroke: K, 'stroke-width': 1.4 });
  o += T(512, 370, 'I planted this.|It came up to my knee.', {}) + T(702, 366, 'The pond. We skated.') + T(300, 82, 'I am told that I am here.|I am seldom in.') + P('M352,200v-16q6,-8 12,0v16z', { fill: '#efe2c8', stroke: K, 'stroke-width': 1.8 }) + P('M376,200v-12q5,-6 10,0v12z', { fill: '#efe2c8', stroke: K, 'stroke-width': 1.8 });
  o += T(500, 112, 'The Rector. Snores.') + T(930, 78, 'The orchard. It is full of children now.|Much the same noise as starlings.') + T(150, 322, 'The child here waves to me.|I wave back.') + T(1090, 526, 'The dog and I|have an understanding.', { a: 'middle' }) + T(400, 560, 'The Plough. It sells stamps now.') + T(728, 538, 'The forge. Now it smells of fish.');
  o += T(372, 592, 'The ford. I still use it.|It is quicker than the bridge,|and I no longer get wet.') + T(705, 774, "The mill. My brother's.") + T(110, 612, 'Barley.') + T(985, 584, 'Someone has built all along here.|I walk through. They feel a draught.') + T(75, 548, 'Was all fields.');
  o += T(26, 812, 'The Village, as it is', { s: 42, a: 'start' }) + T(390, 812, 'Ada Thorne', { s: 25, a: 'start' });
  o += P(wob(corners([1005, 772, 360, 116, 0]), 1, 60, true), { stroke: K, 'stroke-width': 1.6 }) + P(wob(corners([1005, 772, 350, 106, 0]), 1, 60, true), { stroke: K, 'stroke-width': 0.8 }) + T(848, 754, 'Lost: my gold ring', { s: 30, a: 'start' }) + T(848, 780, 'It came off in the pond when|we were skating, in 1889.|I go and look most nights.', { a: 'start', s: 19 });
  return svg('ghost', "Ada's map, in faded brown ink, of the village as it was. She lives at Number 9, which was pulled down in 1911. She has lost a ring.", '#f4ead6', o);
}

export const MAPS = { council, post, dog, child, pigeon, ghost };

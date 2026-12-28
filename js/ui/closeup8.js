// 2周目の おねがい（mysteries/onegai.js）の 手もと：duet 2人で ひく・odoru 同じ ポーズ・egao 口を なぞる・ehon お話を ならべる。
// duet と odoru は 3D を 見せながら 下に 出す。
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { write } from '../world/ink.js';
import { decals } from '../world/textures.js';
import { smileLine } from '../world/portrait.js';

const L = T.onegai;
const ends = (el, close, text) => { const foot = make('div', 'foot'), back = make('button', 'slip', text || T.back); back.addEventListener('click', close); foot.append(back); el.append(foot); return foot; };
const hide = (e, on) => { const v = on ? 'hidden' : ''; if (e.style.visibility !== v) e.style.visibility = v; };

// ---- ピアノ：つぎの けんばんが 光る。ちがう けんばんも 音は 出る（まちがいは ない）
export function duet(el, api, close) {
  const head = make('p', 'say'), board = make('div', 'keys'), v = api.v;
  const keys = T.keyNames.map((name, i) => {
    const b = make('button', 'key'); b.append(make('span', '', name)); b.addEventListener('pointerdown', e => { e.preventDefault(); api.press(i); });
    b.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) api.press(i); } }); return b;
  });
  board.append(...keys); for (const i of [0, 1, 3, 4, 5]) { const s = make('i', 'sharp'); s.style.left = (i + 1) * 12.5 + '%'; board.append(s); }
  el.append(head, board); const foot = ends(el, close);
  return { leave: api.leave,
    update() { const k = api.keys(), n = api.next(); keys.forEach((b, i) => { b.classList.toggle('on', k[i] > 0.35); b.classList.toggle('next', i === n); }); setText(head, v.turn === 'me' ? L.duet : v.turn === 'her' ? L.duetHer : L.duetEnd); hide(foot, v.turn === 'end'); },
    key(code) { const m = /^(?:Digit|Numpad)([1-8])$/.exec(code); if (m) api.press(m[1] - 1); else if (['KeyE', 'Enter', 'Space'].includes(code) && api.next() >= 0) api.press(api.next()); }
  };
}

// ---- もけい：骨の 人の 絵 4まいから えらぶ。arms＝[左の 手, 右の 手] の むき（きみから 見て・まっすぐ 上が 0）
const ARMS = [[[-24, -34], [24, -34]], [[-40, -2], [40, -2]], [[-16, 32], [24, -34]], [[-24, -34], [16, 32]]];
const bones = ([[ax, ay], [bx, by]]) => `<svg viewBox="0 0 120 132" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="22" r="14" fill="currentColor" stroke="none"/><path d="M54 21v1M66 21v1" stroke="var(--paper-old)" stroke-width="5"/><path d="M60 38v42M46 82h28M50 84l-6 38M70 84l6 38"/><path d="M48 56h24M50 67h20" stroke-width="4.500"/><path d="M42 46h36"/><path d="M42 46l${ax} ${ay}M78 46l${bx} ${by}"/></svg>`;
export function odoru(el, api, close) {
  const head = make('p', 'say'), row = make('div', 'poses'), v = api.v, dots = make('p', 'beats'); let miss = 0, seen = 0;
  const list = L.poses.map((name, i) => { const b = make('button', 'pose'); b.innerHTML = bones(ARMS[i]); b.setAttribute('aria-label', name); b.addEventListener('click', () => api.choose(i)); return b; });
  row.append(...list); dots.append(...Array.from({ length: api.total }, () => make('i'))); el.append(head, dots, row); const foot = ends(el, close);
  return { leave: api.leave,
    update(dt) { if (v.miss !== seen) { seen = v.miss; miss = 2; } miss -= dt; if (v.turn !== 'me') miss = 0; [...dots.children].forEach((d, i) => d.classList.toggle('on', i < v.at || (i === v.at && v.turn !== 'me'))); setText(head, v.turn === 'end' ? L.odoruEnd : v.turn === 'wait' ? L.odoruGood : miss > 0 ? L.odoruMiss : L.odoru); hide(foot, v.turn === 'end'); hide(row, v.turn === 'end'); },
    key(code) { const m = /^(?:Digit|Numpad)([1-4])$/.exec(code); if (m) api.choose(m[1] - 1); }
  };
}

// ---- 絵：口の まわりを 大きく うつす。赤い 線を なぞると、口の はしが 上がる
const W = 624, H = 560, CUT = { x: 60, y: 96, w: 192, h: 192 * H / W }, S = W / CUT.w;
export function egao(el, api, close) {
  const head = make('p', 'say'), row = make('div', 'egaos'), page = make('canvas', 'egaoart'), g = page.getContext('2d'); page.width = W; page.height = H; page.setAttribute('role', 'img'); page.setAttribute('aria-label', L.egao);
  const marks = api.order.map(() => make('canvas', 'mini')); const side = make('div', 'minis'); side.append(...marks); row.append(page, side); el.append(head, row); const foot = ends(el, close);
  // 顔の 絵は いちどだけ 作る（plain ふつう・happy わらった）
  const art = {}, faceOf = (no, smile) => { const k = no + (smile ? 's' : ''); if (!art[k]) { const t = decals.portrait({ no, smile }); art[k] = t.image; t.dispose(); } return art[k]; };
  let at = 0, k = 0, from = null, wait = 0, over = false; const line = smileLine(24), hit = line.map(() => false), done = () => hit.filter(Boolean).length / hit.length;
  const X = x => (x - CUT.x) * S, Y = y => (y - CUT.y) * S;
  function draw() {
    const no = api.order[at]; g.globalAlpha = 1; g.drawImage(faceOf(no), CUT.x, CUT.y, CUT.w, CUT.h, 0, 0, W, H); if (k > 0) { g.globalAlpha = k; g.drawImage(faceOf(no, true), CUT.x, CUT.y, CUT.w, CUT.h, 0, 0, W, H); g.globalAlpha = 1; }
    if (k > 0) return; g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = 'rgba(224,72,44,.95)'; g.setLineDash([3, 15]); g.beginPath(); line.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); g.setLineDash([]);
    g.lineWidth = 15; g.strokeStyle = '#c8442a'; for (let i = 1; i < line.length; i++) if (hit[i] && hit[i - 1]) { g.beginPath(); g.moveTo(X(line[i - 1][0]), Y(line[i - 1][1])); g.lineTo(X(line[i][0]), Y(line[i][1])); g.stroke(); }
  }
  const mini = () => marks.forEach((c, i) => { c.width = 104; c.height = 132; c.getContext('2d').drawImage(faceOf(api.order[i], i < at || over), 0, 0, 104, 132); c.classList.toggle('now', i === at && !over); });
  const good = () => { if (wait || over) return; wait = 1.5; from = null; api.smiled(api.order[at]); };
  function rub(a, b) {
    if (wait || over) return; const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1;
    line.forEach(([x, y], i) => { if (hit[i]) return; const px = X(x) - a[0], py = Y(y) - a[1], t = Math.max(0, Math.min(1, (px * dx + py * dy) / q)); if (Math.hypot(px - dx * t, py - dy * t) < 46) hit[i] = true; }); draw(); if (done() > 0.9) good();
  }
  const place = e => { const b = page.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  page.addEventListener('pointerdown', e => { e.preventDefault(); try { page.setPointerCapture(e.pointerId); } catch (x) { /* なくても なぞれる */ } from = place(e); rub(from, from); });
  page.addEventListener('pointermove', e => { if (!from) return; const p = place(e); rub(from, p); if (from) from = p; }); for (const n of ['pointerup', 'pointercancel']) page.addEventListener(n, () => { from = null; });
  draw(); mini();
  return { leave: api.leave,
    update(dt) {
      setText(head, over ? L.egaoEnd : wait ? L.egaoGood : L.egao); if (!wait) return;
      if (k < 1) { k = Math.min(1, k + dt / 0.5); draw(); } if ((wait -= dt) > 0) return; wait = 0;
      if (over) { api.finish(); return; } if (at === api.order.length - 1) { over = true; wait = 0.9; hide(foot, true); mini(); return; }
      at++; k = 0; hit.fill(false); draw(); mini();
    },
    key(code) { if (['KeyE', 'Enter', 'Space'].includes(code)) { hit.fill(true); good(); } }
  };
}

// ---- きんじろうの 本：えんぴつの さし絵 3まい
const boy = (g, x, y, k = 1, face = 1, load = true) => { // 石の 男の子：まげ・たきぎ・本
  g.save(); g.translate(x, y); g.scale(k * face, k); g.beginPath(); g.arc(0, -78, 22, 0, 7); g.moveTo(-8, -99); g.quadraticCurveTo(0, -118, 10, -100); g.moveTo(-22, -84); g.quadraticCurveTo(0, -102, 22, -84); g.moveTo(-18, -54); g.lineTo(-24, 0); g.lineTo(24, 0); g.lineTo(18, -54); g.closePath(); g.moveTo(-10, 0); g.lineTo(-12, 26); g.moveTo(10, 0); g.lineTo(16, 26); g.moveTo(16, -44); g.lineTo(38, -34);
  if (load) { g.moveTo(34, -46); g.lineTo(54, -52); g.lineTo(56, -30); g.lineTo(36, -26); g.closePath(); for (let i = 0; i < 4; i++) { g.moveTo(-26 - i * 6, -76 + i * 3); g.lineTo(-30 - i * 6, -14); } g.moveTo(-22, -52); g.lineTo(-50, -48); } g.stroke(); g.beginPath(); g.arc(8, -78, 2.6, 0, 7); g.arc(17, -78, 2.2, 0, 7); g.fill(); g.restore();
};
const kid = (g, x, y, k, run, face = 1) => { g.save(); g.translate(x, y); g.scale(k * face, k); g.beginPath(); g.arc(0, -66, 17, 0, 7); g.moveTo(0, -48); g.lineTo(run ? -8 : 0, -12); if (run) { g.lineTo(18, 6); g.moveTo(-8, -12); g.lineTo(-28, 4); g.moveTo(-2, -40); g.lineTo(22, -56); g.moveTo(-2, -40); g.lineTo(-24, -52); } else { g.lineTo(-10, 24); g.moveTo(0, -12); g.lineTo(10, 24); g.moveTo(0, -38); g.lineTo(30, -36); g.moveTo(0, -38); g.lineTo(28, -28); } g.stroke(); g.beginPath(); g.arc(6, -68, 2.4, 0, 7); g.arc(13, -68, 2, 0, 7); g.fill(); g.restore(); };
const PICTURE = [
  g => { g.beginPath(); g.arc(330, 66, 27, 0.9, 4.6); g.arc(345, 60, 25, 4.0, 1.5, true); g.stroke(); for (const [x, y] of [[70, 60], [140, 38], [250, 50]]) { g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); } boy(g, 190, 204, 1.05); g.beginPath(); g.moveTo(290, 150); g.quadraticCurveTo(300, 128, 314, 140); g.quadraticCurveTo(322, 156, 304, 166); g.lineTo(303, 178); g.moveTo(303, 189); g.lineTo(303, 191); g.stroke(); },
  g => { boy(g, 96, 208, 0.98); kid(g, 232, 212, 0.9, true); kid(g, 304, 216, 0.95, true); kid(g, 366, 208, 0.82, true); for (const x of [196, 270]) { g.beginPath(); g.moveTo(x, 196); g.lineTo(x - 20, 196); g.moveTo(x - 2, 180); g.lineTo(x - 16, 179); g.stroke(); } },
  g => { boy(g, 128, 206, 1.02, 1, false); kid(g, 286, 206, 1.05, false, -1); g.beginPath(); g.rect(196, 146, 44, 32); g.moveTo(218, 146); g.lineTo(218, 178); g.stroke(); g.beginPath(); for (const [x, y] of [[206, 100], [236, 92]]) { g.moveTo(x, y + 9); g.bezierCurveTo(x - 16, y - 3, x - 6, y - 14, x, y - 4); g.bezierCurveTo(x + 6, y - 14, x + 16, y - 3, x, y + 9); } g.stroke(); }
];
export function ehon(el, api, close) {
  const head = make('p', 'say'), row = make('div', 'ehons'), v = api.v, ORDER = [1, 2, 0]; let miss = 0, seen = 0, last = '';
  const cards = ORDER.map(n => {
    const b = make('button', 'epage'), c = make('canvas'), g = c.getContext('2d'); c.width = 420; c.height = 380; g.fillStyle = '#e4dabb'; g.fillRect(0, 0, 420, 380); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3.4; g.strokeStyle = g.fillStyle = '#3a3732'; PICTURE[n](g); g.strokeStyle = 'rgba(134,167,141,.8)'; g.lineWidth = 2; for (const y of [298, 356]) { g.beginPath(); g.moveTo(16, y); g.lineTo(404, y); g.stroke(); }
    // 2行に 分ける（、の うしろ）
    g.fillStyle = '#23262b'; const t = L.pages[n], cut = t.indexOf('、') + 1; [t.slice(0, cut), t.slice(cut)].forEach((s, i) => write(g, s, 20, 276 + i * 58, 32, { seed: 11 + n * 5 + i, wild: 0.4, align: 'left' }));
    b.setAttribute('aria-label', t); b.append(c, make('b')); b.addEventListener('click', () => api.put(n)); b.dataset.n = n; return b;
  });
  row.append(...cards); el.append(head, row); const foot = ends(el, close);
  return { leave: api.leave,
    update(dt) {
      if (v.wrong !== seen) { seen = v.wrong; miss = 2.6; } miss -= dt; if (v.put.length) miss = 0; setText(head, v.right ? L.ehonEnd : miss > 0 ? L.ehonMiss : L.ehon); hide(foot, v.right); const now = v.put.join() + v.right; if (now === last) return; last = now;
      cards.forEach(b => { const i = v.put.indexOf(+b.dataset.n); b.classList.toggle('in', i >= 0); b.lastChild.textContent = i >= 0 ? i + 1 : ''; b.style.order = v.right ? i : ''; }); row.classList.toggle('right', v.right);
    },
    key(code) { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); if (m) api.put(ORDER[m[1] - 1]); }
  };
}

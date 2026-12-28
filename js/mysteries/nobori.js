// 2周目の おわり「4階が 消える 夜」。校庭（消えていく 4階）→ 階だん（13だん目が もどってくる）→ 4階（名ぼに 書く・ライトで てらしながら つれて 下りる）→ げんかん。
// 時間切れ・失敗は ない。目を はなすと よつばが 立ち止まる だけ。旗：rush もどりはじめた → step13 → named8 名前を 書いた → saved8 つれて きた
import { T } from '../text/ja.js';
import { NOBORI, heightOf5 } from '../world/nobori.js';
import { heightOf4 } from '../world/floor4.js';
import { facing, pan } from './frights.js';
import { noteOf } from '../core/note.js';

const L = T.kieru, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), cut = k => Math.max(0, Math.min(1, k));
const common = (g, known = 6) => ({ canSave: () => false, solved() {}, showItem(id) { if (id === 'note') g.closeup.open('note', noteOf(g.state, known)); else g.say(T.items[id].look); } });
// [だれ, ことば] を じゅんに。who＝いま 話している おばけ
export function talkLines(g, v, lines, then) { let i = 0; const next = () => { const q = lines[i++]; v.who = q ? q[0] : null; if (!q) return then(); if (q[0] !== null) g.sound('hop'); g.say(q[1], next); }; next(); }

// ---- 校庭。gone＝左から 消えていく ぐあい（0〜1）、dark＝明かりの 消えた まどの 数
export function yardEvents(g) {
  const s = g.state, v = { t: 0, gone: 0, dark: 0, who: null, on: false, up: 0 }, low = g.player.pitch; // up＝4階を 見上げている（1 まっすぐ 上）
  return { ...common(g), mysteries: { yard: v }, height: () => 0, goal: () => '', inspect() {},
    start() { g.showing = true; g.after(1.6, () => talkLines(g, v, L.yard, () => { v.on = true; g.sound('hush', { sec: 3 }); g.after(7.6, () => talkLines(g, v, L.back, () => { s.set('rush'); g.sound('patter'); g.veilOver(() => g.leave(5)); })); })); },
    update(dt) { v.t += dt; if (!v.on) return; v.up += dt; { const e = k => { k = cut(k); return k * k * (3 - 2 * k); }; g.player.pitch = low + 0.3 * (e(v.up / 1.1) - e((v.up - 6.4) / 1.1)); } v.gone = Math.min(1, v.gone + dt / 6); const d = Math.min(5, Math.floor(v.gone * 5.6)); if (d > v.dark) { v.dark = d; g.sound('snap', { pan: -0.5 + d * 0.15 }); } }
  };
}

// ---- 階だん。t＝13だん目が 走ってくる 秒（-1 まだ）
export const DAN = { run: 0.5, jump: 1.9, land: 2.55, end: 4.2 };
export function climbEvents(g) {
  const s = g.state, P = g.player, S = NOBORI, v = { t: -1, who: null, push: 0 }; let phase = s.is('step13') ? 'done' : '', step = 0;
  const run = () => g.miseba({ x: 3.1, z: S.mid, yaw: Math.PI / 2, pitch: -0.03 }, () => { v.t = 0; step = 0; });
  const end = () => { g.showEnd(); s.set('step13'); phase = 'done'; talkLines(g, v, L.dan, () => {}); };
  return { ...common(g), mysteries: { dan: v }, height: heightOf5, goal: () => phase === 'done' ? 'up8' : '', inspect() {},
    start() { g.after(0.8, () => g.whisper(L.climb)); },
    update(dt) {
      if (phase !== 'done') P.x = Math.max(P.x, 0.45); v.push = Math.max(0, v.push - dt * 1.6);
      if (!phase && P.x < 1.7 && !g.busy()) { phase = 'show'; talkLines(g, v, L.gap, run); }
      if (v.t >= 0 && v.t < 90) { v.t += dt; const at = [DAN.run, DAN.jump, DAN.land]; if (step < 3 && v.t > at[step]) g.sound(['toto', 'hop', 'gatan'][step++]); if (v.t > DAN.end) { v.t = 99; end(); } }
      if (phase === 'done' && !s.is('fumu')) { const i = Math.floor(-P.x / S.run); if (P.x < 0 && i === S.miss) { s.set('fumu'); v.push = 1; g.sound('purun'); g.whisper(L.fumu); } }
      if (P.x < -4.6 && !g.busy()) g.veilOver(() => g.leave(4));
    }
  };
}

// ---- 4階：よつばを つれて 下りる。lit＝ライトで てらされて いる（1 はっきり・0 うすい）、cart＝ワゴンを おしている
const WAY = [[9.5, -2.2], [10.9, -0.95], [10.9, 0.95], [11.7, 1.5], [25.2, 1.5]], CART = 3; export const WAGON_AT = [12.36, 1.5];
export function rushEvents(g, data) {
  const s = g.state, P = g.player, v = { mode: 'desk', x: 8.75, z: -2.55, yaw: 0.6, lit: 1, walk: 0, speed: 0, cart: false, who: null, slots: 0 }; let turn = 0, at = 0, said = 0, noise = 0, warned = 0, going = false;
  for (const id of ['B1', 'B2']) if (g.doors[id]) g.doors[id].lock = null; g.openNow('B1');
  // よつばの ほうを むいてから 話す（話している あいだは 時間が 止まる）
  const talk = (lines, then) => { turn = 0.7; g.after(0.7, () => talkLines(g, v, lines, then)); };
  const page = { v: { done: 0 }, write() { v.slots++; g.sound('chalk'); }, finish() { s.set('named8'); g.closeup.close(); g.sound('solve'); talk(L.named, () => { v.mode = 'walk'; g.whisper(L.light); }); } };
  const meibo = () => g.closeup.open('meibo', page);
  const last = () => { v.mode = 'end'; talk(L.stairs, () => { s.set('saved8'); going = true; g.sound('hop'); g.veilOver(() => g.leave(1)); }); };
  return { ...common(g), mysteries: { tsurete: v, page }, height: heightOf4,
    start() { g.after(1, () => g.whisper(L.thin)); },
    goal: () => going || v.mode === 'end' ? '' : v.mode === 'walk' ? 'walk8' : 'meibo8',
    inspect(t) {
      if (t.door) return g.toggleDoor(t.door);
      if (t.id === 'lonely' && v.mode !== 'walk') { if (s.is('asked8')) return meibo(); if (turn > 0) return; return talk(L.ask, () => { s.set('asked8'); meibo(); }); }
      g.say(t.id === 'down4' ? L.notYet : t.id === 'mirror' ? T.look4.mirror : T.look4[t.id] || T.look[t.id]);
    },
    update(dt) {
      if (!going) P.x = Math.min(P.x, 26.4); const f = facing(P, v.x, v.z); if (turn > 0) { turn -= dt; P.yaw += wrap(Math.atan2(-(v.x - P.x), -(v.z - P.z)) - P.yaw) * Math.min(1, dt * 7); P.pitch += (-0.1 - P.pitch) * Math.min(1, dt * 7); }
      if (v.mode !== 'walk') { v.yaw += wrap(Math.atan2(P.x - v.x, P.z - v.z) - v.yaw) * Math.min(1, dt * 4); v.lit = 1; v.speed = 0; return; }
      if (g.busy()) return;
      // 見て いれば はっきり。3mより 近ければ すこし それても よい
      const seen = f.far < 0.9 || (f.far < 7.5 && f.dot > (f.far < 3 ? 0.62 : 0.8)); v.lit = cut(v.lit + (seen ? dt / 0.7 : -dt / 1.5));
      if (v.lit < 0.3 && warned <= 0) { warned = 9; g.sound('hiya'); g.whisper(L.fading); } warned -= dt;
      const [tx, tz] = WAY[at], dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), go = v.lit > 0.55 && f.far < 5.5; v.speed += ((go ? 1 : 0) - v.speed) * Math.min(1, dt * 5);
      if (go || v.speed > 0.05) v.yaw += wrap(Math.atan2(dx, dz) - v.yaw) * Math.min(1, dt * 5);
      if (go) { const k = Math.min(d, 1.35 * v.speed * dt); v.x += dx / (d || 1) * k; v.z += dz / (d || 1) * k; v.walk += k; if (v.cart && (noise -= k) < 0) { noise = 1.3; g.sound('wagon', { pan: pan(P, v.x, v.z), vol: 0.4 }); } }
      if (d < 0.06) { if (at === CART) { v.cart = true; g.sound('snap'); } if (++at === WAY.length) { at--; return last(); } }
      if (said < L.walk.length && v.x > 14 + said * 3.6 && v.lit > 0.8) g.whisper(L.walk[said++]);
    }
  };
}

// 1回 遊ぶ あいだに 1どだけの びっくり 2つ（ユーザーの 案・2026-12-28）。「びっくり なし」なら 出ない。見せ方は world/tobidasu.js。
// ban＝1階：そうじロッカーが カタカタ鳴り、バン！！と 開いて 子が とび出し、むこうも おどろいて にげる。
// hita＝2階：うしろから 足音が ついてくる。ふりむくと すぐ そこに 立っていて、すっと きえる（大きな 音は 出さない）。
import { CFG } from '../config.js';
import { isFree } from '../core/collision.js';
import { T } from '../text/ja.js';
import { facing, pan } from './frights.js';

const ready = g => g.options.scare && g.options.vary !== false;

export function createBan(g, data, calm) {
  const K = CFG.ban, s = g.state, p = g.player;
  // mode：'' まつ・kata 鳴っている・out とび出した。at＝どの ロッカー、door＝とびらの 開きぐあい 0〜1、shake＝ガタつき
  const v = { mode: '', at: 0, door: 0, shake: 0, show: false, run: false, x: 0, z: 0, yaw: 0, t: 0 };
  let left = K.first * (0.6 + 0.8 * g.random()), pass = 0, near = null, mark = 0, dir = 1, come = 0;
  const at = sec => v.t >= sec && mark < sec && (mark = sec, true), end = () => { v.mode = ''; v.show = v.run = false; v.shake = v.door = 0; };
  const start = x => { v.mode = 'kata'; v.at = x; v.t = mark = 0; };
  function burst() {
    s.set('ban'); v.mode = 'out'; v.t = mark = 0; v.shake = 0; v.show = true; v.run = false; v.x = v.at; v.z = 0.36; v.yaw = Math.atan2(p.x - v.x, p.z - v.z); dir = v.at >= p.x ? 1 : -1; come = Math.max(0, Math.min(0.6, Math.abs(v.at - p.x) - 1.15));
    g.sound('batan', { pan: pan(p, v.at, 0.6) });
  }
  return { v, start,
    // 鳴っている ロッカーを 自分で あけた とき。true＝かくれずに とび出す。とび出した あと しまるまでは 入れない
    open(x) { if (v.mode === 'kata' && x === v.at) { burst(); return true; } return v.mode === 'out' && x === v.at; },
    update(dt) {
      if (!g.options.scare) { if (v.mode) end(); return; }
      if (g.busy()) return;
      if (v.mode === 'kata') {
        v.t += dt; const { far, dot } = facing(p, v.at, 0.5), side = Math.abs(p.x - v.at);
        if (g.hiding || !calm() || side > 6.5 || p.z < 0.1 || v.t > 12) { end(); left = 8; return; } // にげる じゃまは しない。また あとで
        for (const sec of [0.05, 0.75]) if (at(sec)) { g.sound('kata', { pan: pan(p, v.at, 0.5) }); v.shake = 1; }
        if (at(1.1)) g.sound('hush', { sec: 3 }); v.shake = Math.max(0, v.shake - dt * 2.6);
        if (v.t > K.quiet && far < K.from && far > 0.7 && dot > 0.8) burst(); else if (v.t > 4 && far < 3.6 && dot > 0.9) burst(); // 目の はしでなく、ちゃんと 見えている とき
        return;
      }
      if (v.mode === 'out') {
        v.t += dt; const u = v.t; v.door = u < 0.1 ? u / 0.1 : u < 4.2 ? 1 - 0.07 * Math.exp(-u * 3) * Math.abs(Math.sin(u * 14)) : Math.max(0, 1 - (u - 4.2) / 1.1);
        if (!v.run) { const q = Math.max(0, Math.min(1, (u - 0.05) / 0.17)); v.x = v.at - dir * come * q; v.z = 0.36 + 0.86 * q; v.yaw = Math.atan2(p.x - v.x, p.z - v.z); } // きみの ほうへ 1歩
        if (at(0.55)) g.sound('gasp', { pan: pan(p, v.x, v.z) }); // むこうも びっくり
        if (at(1.2)) { v.run = true; g.sound('patter', { pan: pan(p, v.x + dir * 3, v.z) }); }
        if (v.run) { v.yaw = dir * Math.PI / 2; v.x += dir * K.speed * dt; v.z += (1.3 - v.z) * Math.min(1, dt * 3); if (u > 2.5 || v.x < 0.7 || v.x > 21) v.show = false; }
        if (at(3)) g.whisper(T.banGone); if (at(4.2)) g.sound('creak'); if (u > 5.3) end(); return;
      }
      if (!ready(g) || s.is('ban') || g.hiding || p.z < 0.2 || (left -= dt) > 0 || !calm()) return;
      // ロッカーに むかって 歩いて くると くじを 引く（1つ目は 半分、つぎからは かならず）
      const x = data.hides.find(h => { const d = Math.abs(h - p.x); return d < K.see && d > 2.6 && facing(p, h, 0.5).dot > 0.85; });
      if (x === undefined) { if (near !== null && Math.abs(near - p.x) > K.see) near = null; return; }
      if (x === near) return; near = x; if (pass++ || g.random() < 0.5) { start(x); near = null; }
    } };
}

export function createHita(g, data, calm) {
  const K = CFG.hita, s = g.state, p = g.player, v = { mode: '', x: 0, z: 0, yaw: 0, show: false, t: 0, steps: 0 };
  let left = K.first * (0.6 + 0.8 * g.random()), dir = 1, step = 0, seen = 0, walked = 0, px = p.x;
  const end = () => { v.mode = ''; v.show = false; }, hall = () => p.z > 0.35 && p.x > 0.7;
  const spot = () => { for (const far of [K.gap, 1.35, 1.9]) for (const z of [p.z, 1.5, 1.1, 1.9]) { const x = p.x - dir * far; if (x > 0.7 && x < 25 && isFree(x, z, 0.26, data.colliders)) return [x, Math.max(0.6, Math.min(2.4, z))]; } return null; };
  return { v, start(d) { dir = d; v.mode = 'follow'; v.t = v.steps = step = seen = 0; g.sound('hush', { sec: 9 }); },
    update(dt) {
      const d = (p.x - px); px = p.x; if (!g.options.scare) { if (v.mode) end(); return; }
      if (g.busy()) return;
      if (v.mode === 'follow') {
        v.t += dt; if (!hall() || v.t > 16) { end(); left = 15; return; }
        const back = Math.sin(p.yaw) * dir; // 1＝まうしろを むいた
        if (v.steps < 2 && back > 0.3) { end(); left = 6; return; } // はやすぎ：だれも いない。また あとで
        if (back > 0.3) { const q = spot(); if (!q) { end(); left = 10; return; } [v.x, v.z] = q; v.yaw = Math.atan2(p.x - v.x, p.z - v.z); v.show = true; v.mode = 'stand'; v.t = 0; s.set('hita'); return; }
        if (v.steps < K.steps && v.t > 0.7 && (step -= dt) <= 0) { step = K.beat; v.steps++; const q = v.steps / K.steps; g.sound('hita', { pan: pan(p, p.x - dir * 2, p.z + 0.5), vol: 0.4 + 0.6 * q }); } // だんだん 近く
        if (v.steps === K.steps && step > 0 && (step -= dt) <= 0) { step = -1; g.sound('breath'); } // とまって、耳の うしろで いき
        return;
      }
      if (v.mode === 'stand') {
        v.t += dt; const { dot, far } = facing(p, v.x, v.z); if (v.show) v.yaw = Math.atan2(p.x - v.x, p.z - v.z);
        if (!seen && dot > 0.86) { seen = v.t; if (g.options.onSeen) g.options.onSeen('behind'); g.sound('hiya'); }
        if (v.show && ((seen && v.t > seen + K.hold) || v.t > 8 || far > 4)) { v.show = false; g.sound('whoosh'); seen = v.t; v.t = 100; }
        if (v.t > 101) end(); return;
      }
      if (!ready(g) || s.is('hita') || !hall() || !calm()) { walked = 0; return; }
      if ((left -= dt) > 0) return;
      if (Math.abs(d) > dt * 0.8 && d * -Math.sin(p.yaw) > 0) walked = Math.sign(d) === dir ? walked + Math.abs(d) : (dir = Math.sign(d), 0); // まえへ 歩いた きょり
      if (walked > 2.5) { walked = 0; if (spot()) this.start(dir); }
    } };
}

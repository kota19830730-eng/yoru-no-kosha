// 遊ぶたびに かわる びっくり。7しゅるいから 階ごとに 2つ くじで えらび、出る 時・場所・だれが 出るかも かわる。
// まえに 遊んだ とき その階で 出た ものは 出さない（options.last）。「びっくり なし」なら 1つも 出ない。見せ方は world/odoroki.js。
import { CFG } from '../config.js';
import { isFree } from '../core/collision.js';

// だれが 出るか。石こうの 人・見まわりの かげは、本人が いる 階では 出さない（こわい 相手と まちがえる）
export const WHO = { window: ['girl'], ceiling: ['girl'], dash: ['girl', 'watcher'], dark: ['girl', 'watcher', 'statue', 'jintai'], behind: ['girl', 'statue', 'jintai'], hands: [], ball: [] };
const HOME = { 3: ['watcher', 'jintai'], 2: ['statue'], 1: [] }, NOT = { 3: [], 2: ['hands', 'behind'], 1: [] }; // 2階には 手形と、うしろの 足音（tobidasu.js）が もう ある
export const KINDS = Object.keys(WHO);

// calm()＝いま おどろかせて よいか
export function createOdoroki(g, floor, data, calm) {
  const K = CFG.odoroki, s = g.state, p = g.player, r = (a, b) => a + g.random() * (b - a), one = list => list[g.random() * list.length | 0];
  // kind＝いま 起きている こと。x・y・z・yaw・flip＝だれかの 場所、show＝見えるか、prints＝手形、ball＝まり
  const v = { kind: '', who: '', x: 0, y: 0, z: 0, yaw: 0, flip: false, show: false, prints: [], ball: { on: false, x: 0, z: 0, roll: 0 }, count: 0 };
  const last = (g.options.last || {})[floor] || [], score = {}; for (const k of KINDS) score[k] = (last.includes(k) ? 4 : 0) + (s.is('odo_' + k) ? 2 : 0) + g.random();
  const cards = g.options.vary === false ? [] : KINDS.filter(k => !NOT[floor].includes(k)).sort((a, b) => score[a] - score[b]).slice(0, K.times).map(kind => ({ kind, who: one(WHO[kind].filter(w => !HOME[floor].includes(w))) || '' }));
  const [lo, hi] = floor === 3 ? [-20, 25] : [0.8, floor === 2 ? 25 : 28.6], windows = data.things.filter(t => t.id === 'moon').map(t => (t.b[0] + t.b[3]) / 2);
  let left = r(...K.first), hall = 0, t = 0, mark = 0, dir = 1, line = [];
  const ahead = () => [-Math.sin(p.yaw), -Math.cos(p.yaw)], pan = x => Math.max(-0.7, Math.min(0.7, (x - p.x) * Math.cos(p.yaw) * 0.25));
  // ろうかの x に だれかを 出せるか（西の とびらの むこうは だめ）
  const open = x => x > lo && x < hi && x * p.x > 0 && Math.abs(x) > 0.7;
  const seeing = (x, z) => { const dx = x - p.x, dz = z - p.z, [fx, fz] = ahead(), far = Math.hypot(dx, dz) || 1; return { far, dot: (dx * fx + dz * fz) / far }; };
  const face = () => { v.yaw = Math.atan2(p.x - v.x, p.z - v.z); };
  // きみから a の 向きの、かべや つくえに じゃまされない 所
  const spot = (a, ...fars) => { for (const far of fars) { let ok = true; for (let d = 0.4; d < far + 0.1; d += 0.2) ok = ok && isFree(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, d > far - 0.2 ? 0.28 : 0.1, data.colliders); const x = p.x + Math.sin(a) * far, z = p.z + Math.cos(a) * far; if (ok && Math.abs(z) > 0.35 && z < 2.7) return [x, z]; } return null; };
  const seen = () => { if (v.seen) return; v.seen = true; if (g.options.onSeen) g.options.onSeen(v.kind); }; // 本当に 出た ときだけ（図かんに のる）
  const boo = (vol = 1, at = v.x, kind = '') => (seen(), g.sound('jolt', { vol, pan: pan(at), kind })), at = sec => t >= sec && mark < sec && (mark = sec, true); // at＝その 秒に なったら 1回
  const end = () => { v.kind = ''; v.show = false; v.flip = false; v.y = 0; g.dim = 0; };

  // start＝できる ときだけ true。run＝起きている あいだ
  const ACTS = {
    // まどの 外に だれか いる
    window: {
      start() { const w = windows.filter(x => { const d = (x - p.x) * dir; return d > 2.4 && d < 5.5 && open(x); }); if (!w.length) return false; v.x = one(w) + 0.45 * dir; v.z = 3.24; v.y = 0.4; v.yaw = Math.PI; v.show = true; return true; },
      run() { const { far, dot } = seeing(v.x, 3); if (!line.length) { if (far < 2.5 || (dot > 0.93 && far < 3.4)) { line = [t]; boo(1, v.x, 'glass'); g.sound('bang', { pan: pan(v.x) }); } else if (t > 25 || far > 8) end(); } else { face(); if (t > line[0] + 1.15) v.show = false; if (t > line[0] + 2) end(); } }
    },
    // 天じょうから さかさまに おりてくる
    ceiling: {
      start() { const x = p.x + dir * 1.75; if (!open(x)) return false; v.x = x; v.z = Math.max(0.9, Math.min(2.2, p.z)); v.flip = true; v.y = 4.6; g.sound('hush', { sec: 4 }); return true; },
      run() { if (at(0.78)) { if (seeing(v.x, v.z).dot < 0.6) { end(); return; } boo(1, v.x, 'suck'); } if (at(1.3)) { v.show = true; g.sound('swish'); } if (t > 1.3) { const q = Math.min(1, (t - 1.3) / 0.16), u = Math.max(0, t - 2.5); v.y = 4.6 - 1.74 * q + u * u * 9; face(); } if (t > 3.1) end(); }
    },
    // 目の前を かけぬける
    dash: {
      start() { const x = p.x + dir * r(3.6, 5); if (!open(x)) return false; v.x = x; line = [g.random() < 0.5 ? 1 : -1]; v.z = 1.5 - line[0] * 1.25; v.yaw = line[0] > 0 ? 0 : Math.PI; g.sound('hush', { sec: 3 }); return true; },
      run(dt) { if (at(0.9)) { if (seeing(v.x, 1.5).dot < 0.6) { end(); return; } v.show = true; g.sound('patter', { pan: pan(v.x) }); boo(0.7, v.x, 'strings'); } if (t > 0.9) v.z = Math.max(0.2, Math.min(2.8, v.z + line[0] * dt * 3.9)); if (t > 1.5) v.show = false; if (t > 2.2) end(); }
    },
    // ライトが 消えて、つくと 目の前に いる
    dark: {
      room: true,
      start() { if (!spot(p.yaw + Math.PI, 2, 1.6)) return false; g.sound('hush', { sec: 5 }); return true; },
      run() {
        if (at(1.7)) { const q = spot(p.yaw + Math.PI, 2, 1.6); if (q) { [v.x, v.z] = q; v.show = true; face(); boo(1); } } if (at(2.95)) v.show = false;
        g.dim = 1.2 * (t < 1.7 ? Math.min(1, t / 0.7) : t < 2.6 ? Math.max(0, 1 - (t - 1.7) / 0.08) : t < 3.1 ? Math.min(1, (t - 2.6) / 0.25) : Math.max(0, 1 - (t - 3.1) / 0.5)); if (t > 3.6) end();
      }
    },
    // うしろに 立っている。ふりむくまで 待つ
    behind: {
      room: true,
      start() { const q = spot(p.yaw, 1.7, 1.4); if (!q) return false; [v.x, v.z] = q; g.sound('hush', { sec: 6 }); return true; },
      run() {
        if (at(0.9)) g.sound('follow'); if (at(1.7)) { v.show = true; g.sound('breath'); } if (t < 1.7) return; const { far, dot } = seeing(v.x, v.z);
        if (!line.length) { face(); if (far > 5 || t > 12) end(); else if (dot > 0.8) { line = [t]; boo(1, v.x, 'piano'); } return; }
        const u = t - line[0]; g.dim = 1.2 * (u < 0.8 ? 0 : u < 1.3 ? Math.min(1, (u - 0.8) / 0.18) : Math.max(0, 1 - (u - 1.3) / 0.5)); if (u > 1.1) v.show = false; if (u > 1.8) end();
      }
    },
    // まどの 手形が バン、バン、バンと 近づいてくる
    hands: {
      start() { const w = windows.filter(x => { const d = (x - p.x) * dir; return d > 0.6 && d < 8.4 && open(x); }).sort((a, b) => Math.abs(b - p.x) - Math.abs(a - p.x)).slice(0, 3); if (w.length < 3) return false; line = w; v.prints = []; g.sound('hush', { sec: 3 }); return true; },
      run() { line.forEach((x, i) => { if (at(1.2 + i * 0.62)) { v.prints.push(x - 0.45 * dir); g.sound('bang', { pan: pan(x) }); if (i === 2) boo(0.75, x, 'glass'); } }); if (t > 14) { v.prints = []; end(); } }
    },
    // くらい おくから まりが ころがってくる
    ball: {
      start() { const x = p.x + dir * 7.5; if (!open(x)) return false; const b = v.ball; b.x = x; b.z = r(1.2, 1.8); line = [p.x + dir * 2.5]; b.on = true; g.sound('hush', { sec: 6 }); return true; },
      run(dt) {
        const b = v.ball, d = line[0] - b.x, go = Math.sign(d) * Math.min(Math.abs(d), Math.max(0.25, Math.min(2.4, Math.abs(d) * 0.9)) * dt); b.x += go; b.roll += go / K.ball; if (at(0.4)) g.sound('temari', { pan: pan(b.x) });
        if (at(6.5)) g.sound('patter', { pan: -pan(p.x + dir * 4), vol: 0.9 }); const { far, dot } = seeing(b.x, b.z); if (t > 1 && far < 6 && dot > 0.75) seen(); if (t > 9 && (far > 5 || dot < 0.1)) { b.on = false; end(); }
      }
    }
  };
  function begin(c) {
    dir = Math.sign(ahead()[0]) || 1; line = []; t = 0; mark = 0; const inHall = p.z > 0.3; if (!ACTS[c.kind].room && !(inHall && Math.abs(ahead()[0]) > 0.75 && Math.abs(p.pitch) < 0.5)) return false; if (!inHall && p.z > -0.7) return false;
    if (!ACTS[c.kind].start()) return false;
    v.seen = false; v.kind = c.kind; v.who = c.who; v.count++; s.set('odo_' + c.kind); s.set('odoroki'); left = r(...K.again); hall = 0; if (g.options.onOdoroki) g.options.onOdoroki(floor, cards.done = [...(cards.done || []), c.kind]); cards.splice(cards.indexOf(c), 1); return true;
  }
  return { v, cards, ACTS, begin, whos: [...new Set(cards.map(c => c.who).filter(Boolean))], update(dt) {
    if (!g.options.scare) { if (v.kind) { v.prints = []; v.ball.on = false; end(); } return; }
    if (g.busy()) return;
    if (v.kind) { t += dt; ACTS[v.kind].run(dt); return; }
    if (!cards.length || !calm() || g.hiding || g.dim || (left -= dt) > 0) return;
    if (!begin(cards[0]) && (hall += dt) > K.swap) { hall = 0; cards.push(cards.shift()); } // できない ときは もう1つの ほうを ためす
  } };
}

// びっくり演出（どれも 1回だけ・「びっくり なし」なら 出ない・出なくても なぞは とける）。
// 3階：ろうかの 人かげ・かがみ　2階：まどの 手形　1階：カーテン。見せ方は world/frights.js と closeup4.js の mirror。
import { createTsukamaru, KAGE, EKAKI, ramp } from './tsukamaru.js';
import { T } from '../text/ja.js';
import { CFG } from '../config.js';
import { isFree } from '../core/collision.js';

// 人かげと 手形は 遊ぶたびに 3つの 場所の どれか
export const GIRL = [[-9.8, 1.45], [-11.6, 1.45], [-14.2, 1.45]], HAND = [11.35, 13.8, 16.25], HAND_AT = [1.55, 2.982], CURTAIN = { x: 4.2, z: -4.42, n: 7, w: 0.26 };
const on = g => g.options.scare && !g.busy();
export const facing = (p, x, z) => { const dx = x - p.x, dz = z - p.z, far = Math.hypot(dx, dz) || 1; return { far, dot: (-dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) / far }; };

// 3階：西の ろうかの おくに 立っている。近づくと ふっと きえる
export function createGirl(g) {
  const s = g.state, p = g.player, v = { at: GIRL[g.random() * 3 | 0], here: false, seen: 0, wave: s.is('again') }; // wave＝2周目：手を ふってくれる
  return { v, update(dt) {
    if (!v.here) {
      if ((v.wave ? !g.busy() : on(g)) && s.is('chime') && !s.is('girl') && g.doors.W.t > 0.6 && p.z > 0.2 && p.x < 3 && p.x > -5) { s.set('girl'); v.here = true; }
      return;
    }
    const { far, dot } = facing(p, ...v.at); if (dot > 0.9) { if (!v.seen && !v.wave) g.sound('sting'); v.seen += dt; }
    if (p.z < 0) v.here = false; else if (far < 6.4 && v.seen > 0.6) { v.here = false; g.sound(v.wave ? 'hop' : 'gasp'); g.after(0.25, () => g.whisper(v.wave ? T.girlAgain : T.girlGasp)); }
  } };
}
// 足音が 1歩だけ おくれて ついてくる（各階 1回）。長く 歩いて 止まった とき。ready＝鳴らしてよいか
export function createEcho(g, name, ready = () => true) {
  const s = g.state, p = g.player; let x = p.x, z = p.z, walked = 0, still = 0;
  return { update(dt) {
    const d = Math.hypot(p.x - x, p.z - z); x = p.x; z = p.z; if (s.is(name)) return;
    if (d > 0.5 || g.busy()) { walked = still = 0; return; } if (d > dt * 0.7) { walked += d; still = 0; return; } if (walked && (still += dt) < 0.3) return;
    if (walked > 5 && on(g) && ready()) { s.set(name); g.sound('follow'); } walked = still = 0;
  } };
}
// ふしぎの 近くで、ライトが ふっと 1回だけ 暗く なって もどる（チカチカは させない）。places＝{ 名前: [x, z, きょり] }
export function createDim(g, places) {
  const s = g.state, p = g.player; let t = 0;
  return { update(dt) {
    if (t > 0) { t = Math.max(0, t - dt / 1.5); g.dim = Math.sin(t * Math.PI) ** 2; return; }
    if (on(g)) for (const [id, [x, z, r]] of Object.entries(places)) if (!s.is(id) && !s.is('dim_' + id) && Math.hypot(p.x - x, p.z - z) < r) { s.set('dim_' + id); t = 1; return; }
  } };
}
// 3階：かがみ。のぞくと うしろに だれか いる。もう 見たか、びっくり なしなら false
export function lookMirror(g) {
  if (!g.options.scare || g.state.is('mirror')) return false;
  g.state.set('mirror'); g.mirror = { g: null, dim: 0, who: '', tilt: 0 }; g.closeup.open('mirror', { v: g.mirror }); return true;
}
// 2階：通りすぎた まどを、外から たたく
export function createHand(g) {
  const s = g.state, p = g.player, bye = s.is('again') && !s.is('hand'), v = { x: HAND[g.random() * 3 | 0], bye, shown: s.is('hand') || s.is('handBye') }; let east = false; // bye＝2周目：わけを 知って いるので、手形が バイバイ する
  return { v, update() {
    if (v.shown || p.z < 0.2) return; if (p.x > v.x + 1.4) east = true;
    if (east && p.x < v.x - 1.6 && p.x > v.x - 4.8 && (v.bye ? !g.busy() : on(g))) { if (v.bye) { v.shown = true; s.set('handBye'); g.sound('knock', { pan: facing(p, v.x, HAND_AT[1]).dot > 0 ? 0.2 : -0.4 }); g.after(0.5, () => g.whisper(T.handKnown)); return; } v.shown = true; s.set('hand'); const pan = facing(p, v.x, HAND_AT[1]).dot > 0 ? 0.2 : -0.4; g.sound('bang', { pan }); g.sound('jolt', { pan, vol: 0.6, kind: 'glass' }); }
  } };
}
// 1階：ほけん室の カーテンが ひとりでに 開く。中は 空っぽ
export function createCurtain(g, data) {
  const s = g.state, p = g.player, v = { open: false, k: 0 }; let armed = false;
  const open = () => { v.open = true; s.set('curtainOpen'); g.remove('curtain'); g.show('hankachi'); data.curtainBlock.fill(999); };
  if (s.is('curtainOpen')) { open(); v.k = 1; } // もどってきた とき
  return { v, open, update(dt) {
    if (v.open) { v.k = Math.min(1, v.k + dt / 0.38); return; }
    if (p.z > -0.3 || p.x > 9.8) { armed = false; return; }
    const { far, dot } = facing(p, 5.1, -4.42); if (far > 2.6) armed = true;
    if (!on(g) || p.z < -4.3 || !((armed && far < 2) || (s.is('sawPole') && far > 1.6 && far < 4.5 && dot > 0.45))) return;
    open(); s.set('curtain'); g.sound('swish'); g.after(0.12, () => g.sound('jolt', { vol: 1.3, kind: 'rip' }));
    g.after(1.5, () => g.say(T.curtainOpen));
  } };
}

// ---- こわい 相手（びっくり なしなら 出ない・つかまっても すこし もどるだけ）
export const pan = (p, x, z) => { const dx = x - p.x, dz = z - p.z, far = Math.hypot(dx, dz) || 1; return Math.max(-0.8, Math.min(0.8, (dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / far)); };

// 3階：見まわりの かげ。鈴の 音が したら 止まる（だるまさんが ころんだ）。へやに 入っても やりすごせる
export function createPatrol(g, data, ready = () => true) {
  const s = g.state, p = g.player, K = { ...CFG.patrol, ...(s.is('hard') ? CFG.patrolHard : {}) };
  // mode：'' いない・warn 音だけ・walk 近づく・look のぞきこむ・gone きえる。k＝見える こさ
  const v = { mode: '', x: 0, z: 1.5, dir: 1, k: 0, times: 0, peek: false }; let left = K.first * (0.7 + 0.9 * g.random()), t = 0, moved = 0, step = 0, px = p.x, pz = p.z;
  const hall = () => p.z > 0.15 && p.x > -20.6 && p.x < 25.6;
  function side() { // ひろい ほうから 来る。西の とびらが しまっていれば こえない
    const lo = p.x > 0 && !g.doors.W.open ? 0.8 : -20, hi = p.x < 0 && !g.doors.W.open ? -0.8 : 25, room = d => d > 0 ? hi - p.x : p.x - lo, back = Math.sin(p.yaw) > 0 ? 1 : -1; // back＝せなかがわ
    return room(back) > 5 ? back : room(-back) > 5 ? -back : 0;
  }
  // つかまえた あと：帳めんに 名前を 書こうと する
  const scene = createTsukamaru(g, 'patrol', KAGE, { from: () => ({ x: v.x, z: v.z, up: 0.16 }), seat: { x: 12.4, z: 1.5, yaw: Math.PI / 2, pitch: 0.26 }, begin() { Object.assign(v, { mode: 'show', x: 10.6, z: 1.5, k: 1, peek: false }); }, end() { v.mode = 'gone'; v.k = 0; },
    tick(t, K) { g.zoom = 1 - (K.show ? 0.18 * ramp(t, K.show, 0.9) * (1 - ramp(t, K.hide, 0.6)) : 0); g.dim = K.lean ? 0.45 * ramp(t, K.lean, 0.9) * (1 - ramp(t, K.lean + 1.5, 0.6)) : 0; if (K.leave && t > K.leave) v.mode = 'gone'; } });
  return { v, scene, update(dt) {
    scene.update(dt); const d = Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z;
    v.k += ((g.grabbing || ['walk', 'look', 'show', 'bye'].includes(v.mode) ? 1 : 0) - v.k) * Math.min(1, dt * 3);
    if (g.busy()) return;
    if (!g.options.scare) { v.mode = ''; return; }
    if (!v.mode) {
      if (!hall() || !ready() || v.times >= K.times || (left -= dt) > 0) return;
      const d = side(); if (!d) { left = 4; return; }
      v.dir = d; v.mode = 'warn'; v.times++; t = 0; moved = 0; step = 0; g.whisper(!s.is('patrol') ? (s.is('again') ? T.patrolKnown : T.patrolFirst) : s.is('hid') || s.is('hideTip') ? T.patrolAgain : (s.set('hideTip'), T.patrolAgain + T.patrolHide)); return;
    }
    t += dt;
    if (v.mode === 'warn') {
      if ((step -= dt) <= 0) { step = 0.85; g.sound('keys', { pan: pan(p, p.x + v.dir * 9, 1.5), vol: 0.35 + t * 0.12 }); }
      if (t > K.warn) { v.mode = 'walk'; t = 0; step = 0; g.after(1.6, () => { if (v.mode === 'walk') g.whisper(''); }); const lo = p.x > 0 && !g.doors.W.open ? 0.8 : -20, hi = p.x < 0 && !g.doors.W.open ? -0.8 : 25; v.x = Math.max(lo, Math.min(hi, p.x + v.dir * K.from)); s.set('patrol'); }
      return;
    }
    if (v.mode === 'bye') { const w = p.x > v.x ? -1 : 1; if (Math.abs(v.x - p.x) < 2.7) v.x += w * dt * 1.6; if (t > 3) { v.mode = 'gone'; t = 0; g.whisper(T.patrolBye); } return; } // 2周目：手を ふって から 行く
    if (v.mode === 'gone') { if (t > 0.8) { v.mode = ''; left = K.again; } return; }
    if (!hall()) { if (t > 6) { v.mode = 'gone'; t = 0; } else if (v.mode === 'walk') v.x -= v.dir * K.speed * dt; return; } // へやの 前を 通りすぎる
    if (d < 0.4 && d > dt * 0.35) moved += dt; else moved = Math.max(0, moved - dt * 0.5);
    if (moved > K.slip) { v.mode = 'gone'; t = 0; moved = 0; scene.go(data.start, 'koeA'); return; }
    const far = Math.abs(p.x - v.x), h = g.hiding, near = h ? 0.04 : K.near;
    if (v.peek && !h) { v.peek = false; if (far < 1.6) { v.mode = 'gone'; t = 0; scene.go(data.start, 'koeA'); return; } } // のぞいている 目の前に 出てしまった
    if (v.mode === 'walk') {
      if ((step -= dt) <= 0) { step = 0.7; g.sound('keys', { pan: pan(p, v.x, v.z), vol: Math.max(0.4, 1 - far / 12) }); }
      if (far > near) v.x += Math.sign(p.x - v.x) * Math.min(far - near, K.speed * dt); if (far <= near + 0.02) { v.mode = 'look'; v.peek = !!h; t = 0; g.sound('breath'); if (h) { g.after(0.7, () => { if (g.hiding && v.peek) g.sound('koeN'); }); g.after(2.2, () => { if (g.hiding && v.peek) g.sound('rattle'); }); } else g.sound('koeN', { pan: pan(p, v.x, v.z) }); }
    } else if (h && !v.peek) { v.mode = 'walk'; step = 0.3; } else if (t > (v.peek ? CFG.hide.look : K.look)) { const bye = s.is('again') && !v.peek; v.mode = bye ? 'bye' : 'gone'; v.peek = false; t = 0; g.sound(bye ? 'hop' : 'whoosh'); g.whisper(bye ? '' : T.patrolGone); }
  } };
}

// 2階：石こうの 人。見ている あいだは 動かない。目を はなすと 近づいてくる
export function createStatue(g, data) {
  const s = g.state, p = g.player, K = { ...CFG.statue, ...(s.is('hard') ? CFG.statueHard : {}) }, [hx, hz] = data.statue;
  const v = { x: hx, z: hz, yaw: data.statueYaw || Math.PI / 2, awake: false, caught: 0, moving: false, pose: 'back' }, wall = [0, 0, 0, 0]; data.colliders.push(wall);
  let unseen = 0, step = 0, crept = 0, inRoom = false;
  const box = data.things.find(t => t.id === 'statue');
  const stand = () => { const r = 0.16; box.b = [v.x - r, 0, v.z - r, v.x + r, 1.62, v.z + r]; wall[0] = v.x - r; wall[1] = v.z - r; wall[2] = v.x + r; wall[3] = v.z + r; };
  stand();
  // つかまえた あと：絵の モデルに される。まばたきで 目を とじた ときだけ 動く
  const X = 8.7, SPOT = { back: [3.3, -2.35], over: [5.35, -1.95], loom: [X - 1.12, -1.6], draw: [X - 1.36, -1.6], peek: [X - 1.2, -1.6], show: [X - 1.42, -1.6] }, PITCH = { back: 0, over: 0, loom: 0.2, draw: 0.1, peek: 0.12, show: -0.035 }; // どこに いるか
  let was = '';
  const scene = createTsukamaru(g, 'statue', EKAKI, { seat: { x: X, z: -1.6, yaw: Math.PI / 2, pitch: -0.02 }, begin(K) { v.pose = K.poses[0]; was = ''; }, end() { v.x = hx; v.z = hz; v.yaw = data.statueYaw || Math.PI / 2; v.pose = 'back'; stand(); },
    tick(t, K) { g.lid = Math.min(1, Math.max(0, ...K.blinks.map(b => 1 - Math.abs(t - b) / 0.24)) * 1.7); const n = K.blinks.filter(b => t >= b).length, pose = v.pose = K.poses[n]; if (pose !== was) { was = pose; p.pitch = PITCH[pose]; } [v.x, v.z] = SPOT[pose]; v.yaw = Math.atan2(p.x - v.x, p.z - v.z); const near = pose === 'loom' || pose === 'peek';
      g.low = pose === 'back' || pose === 'over' ? 0.25 : pose === 'show' ? 0.35 : 1; g.dim = Math.max(pose === 'back' ? 0.25 : near ? 0.1 : 0, K.end > 9 ? 0.85 * ramp(t, K.end - 1.2, 1.2) : 0); g.zoom = pose === 'show' ? 1 - 0.13 * ramp(t, K.blinks[n - 1] + 0.3, 1.4) : pose === 'loom' && n ? 1 - 0.1 * ramp(t, K.blinks[n - 1], 2.2) : 1; } });
  return { v, scene, update(dt) {
    scene.update(dt); v.moving = false; if (g.busy() || !g.options.scare || v.caught >= K.times || p.x < 0.4) return;
    const { far, dot } = facing(p, v.x, v.z), hall = p.z > 0.1;
    if (!hall) { // へやに いる あいだに、とびらの 近くまで 来ている
      if (v.awake && !inRoom && p.z < -1.2) { inRoom = true; const door = p.x > 12 ? 22.9 : 8.9; v.x = door - 4.4; v.z = 2.1; v.yaw = Math.PI / 2; v.pose = 'over'; stand(); } unseen = 0; return;
    }
    inRoom = false;
    if (!v.awake) { if (far < 13 && dot > 0.9) v.awake = true; return; }
    if (dot > 0.5) { unseen = 0; if (crept > 0.9 && dot > 0.86 && !s.is('statue')) { s.set('statue'); g.sound(...(s.is('again') ? ['hop'] : ['jolt', { kind: 'stone' }])); g.say(s.is('again') ? T.statueKnown : T.statueFirst); } return; }
    if ((unseen += dt) < K.wait) return;
    if (far < K.touch) { v.caught++; unseen = 0; scene.go(data.respawn || data.start); s.set('statue'); v.x = hx; v.z = hz; v.pose = 'back'; stand(); return; }
    const go = Math.min(far, K.speed * dt); v.x += (p.x - v.x) / far * go; v.z += (p.z - v.z) / far * go; v.z = Math.max(0.45, Math.min(2.6, v.z)); v.yaw = Math.atan2(p.x - v.x, p.z - v.z); crept += go; v.moving = true; if (crept > 0.5) v.pose = far > 5.6 ? 'over' : far > 2.7 ? 'tilt' : 'reach'; stand();
    if ((step -= dt) <= 0) { step = 0.55; g.sound('grind', { pan: pan(p, v.x, v.z), vol: Math.max(0.25, 1 - far / 10) }); }
  } };
}

// 3階：理か室で パーツを 拾うと、人体もけいが すぐ うしろに 立っている。ふりむくと 明かりが 消えて いなくなる
export function createBehind(g, data, jintai) {
  const s = g.state, p = g.player; let t = -1, seen = 0;
  return {
    start() {
      if (!g.options.scare || s.is('behind') || s.is('jintai')) return;
      for (const far of [1.5, 1.2, 1.8]) for (const a of [0, 0.5, -0.5, 1, -1]) { const x = p.x + Math.sin(p.yaw + a) * far, z = p.z + Math.cos(p.yaw + a) * far; if (z < -0.5 && z > -6.6 && isFree(x, z, 0.24, data.colliders)) { s.set('behind'); jintai.v.roam = [x, z]; jintai.v.yaw = Math.atan2(p.x - x, p.z - z); t = 0; seen = 0; return; } }
    },
    update(dt) {
      if (!jintai.v.roam || g.busy()) return; const before = t; t += dt; if (before < 0.7 && t >= 0.7) { g.sound('rattle'); g.sound('hush', { sec: 4 }); }
      const { dot } = facing(p, ...jintai.v.roam); if (!seen && (dot > 0.82 || t > 14)) { seen = 0.001; if (dot > 0.82) g.sound('jolt', { kind: 'bone' }); }
      if (!seen) return; seen += dt; g.dim = Math.max(0, Math.min(1.24, (seen - 0.55) / 0.12)) * (seen > 1.25 ? Math.max(0, 1 - (seen - 1.25) / 0.5) : 1);
      if (seen > 0.95 && jintai.v.roam && seen - dt <= 0.95) { jintai.v.yaw = data.jintai.yaw; jintai.v.hide = true; } if (seen > 1.75) { jintai.v.roam = null; jintai.v.hide = false; g.dim = 0; }
    }
  };
}
// 3階：チャイムの あと、だれも いない へやの ロッカーが 鳴る
export function createLocker(g) { const s = g.state; let t = 3.2; return { update(dt) { if (s.is('locker') || !s.is('chime') || !on(g) || g.player.z > -0.8 || (t -= dt) > 0) return; s.set('locker'); if (g.player.x > 0) g.sound('locker', { pan: pan(g.player, g.player.x > 12 ? 21.6 : 9.6, -4) }); } }; }
// 1階：先生の へやの 電話。ベルで じゅわきが ふるえ、切れ目に ダイヤルが ひとりでに まわる。4回 鳴っても 出ないと、じゅわきが 自分で はずれる。
// 出たあと ろうかへ もどると、もう 1回だけ 鳴る。v：t＝ベルが 鳴りはじめてからの 秒（-1＝鳴って いない）・talk＝耳に あてて いる・off＝はずれて いる。見せ方は world/denwa.js
export function createPhone(g) {
  const s = g.state, p = g.player, v = { t: -1, talk: false, off: false }, AT = [18.05, -3.15], inside = () => p.z < -0.8 && p.x > 12.2 && p.x < 21.9; let wait = 5, n = 0, more = 0;
  const ring = () => { v.t = 0; g.sound('ring', { pan: pan(p, ...AT) }); };
  return { v, stop() { n = 9; v.t = -1; v.off = false; if (!s.is('ring2')) more = 1; s.set('ring'); },
    update(dt) {
      if (v.t >= 0 && (v.t += dt) > 2.6) v.t = -1; if (!on(g)) return;
      if (more && p.z > 0.3) { more += dt; if (more > 2.2) { more = 0; s.set('ring2'); ring(); } return; }
      if (n === 4 && !v.off && inside() && (wait -= dt) < 0) { n = 5; v.off = true; g.sound('hazure', { pan: pan(p, ...AT) }); g.after(1.3, () => v.off && g.whisper(T.phoneOff)); return; }
      if (n >= 4 || (s.is('ring') && !n) || !inside() || (wait -= dt) > 0) return; n++; wait = n === 4 ? 3.4 : 3.1; s.set('ring'); ring(); g.after(1.45, () => { if (v.t > 0) g.sound('dial', { pan: pan(p, ...AT) }); });
    } };
}

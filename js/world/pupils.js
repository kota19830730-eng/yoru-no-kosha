// 放課後と 朝の 教室に いる 子どもたち。形・質感・ほねは kid.js（もとの 形は tools/sculpt/kids.js）。
// どこで なにを して、どの 道で 帰るかは CLASS。うごきは core/movie.js の v（crowd・chase・leave・bye）を 見るだけ。
import * as THREE from 'three';
import { makeKid } from './kid.js';
import { byePose, smooth } from './wavearm.js';

const OUT = [[3.82, -1.5], [3.12, -0.65], [3.1, 1.05], [7.6, 1.25], [12, 1.3]];
// at 立つ 所・face むき・act しぐさ・go どの あいずで 帰るか・late おくれ・path 帰り道（とびらまでは OUT）
export const CLASS = [
  { at: [6.62, -3.5], face: 1.98, act: 'talk', go: 'bye', path: [[3.82, -3.5], ...OUT], skin: 0xe9b48e, hairColor: 0x2a1a13, body: 'kidSkirt', hair: 'hairTwin', tie: 0xb8322a, top: 0xd0a040, bottom: 0x33486a, laugh: true, bag: 0x8c2420,
    shape: { eyeW: 0.1, eyeH: 0.2, tilt: 0.06, jaw: 0.1, puff: 0.003, nose: -0.2, up: 0.5 }, brows: [0.75, 0.002, 0.002], lash: 1, iris: 0x7a4a2a, mood: 'bright' },
  { at: [6.5, -4.98], face: 1.12, act: 'talk', go: 'bye', late: 0.12, path: [[3.82, -4.98], ...OUT], skin: 0xd79c72, hairColor: 0x1c1310, body: 'kidTee', hair: 'hairShort', top: 0x3f7357, pat: 1, top2: 0xe4dcc8, bottom: 0x353a48, laugh: true, bag: 0x20283c, toe: 0x2f5a94,
    shape: { eyeW: -0.06, eyeH: -0.05, tilt: -0.16, w: 0.06, len: -0.003, puff: 0.004, nose: 0.25, mouth: 0.12 }, brows: [1.7, -0.001, 0.001], fold: 0.2, mark: [0, 0, 1, 1], mood: 'scared' },
  { at: [2.62, -4.55], face: -Math.PI / 2, act: 'write', go: 'leave', late: 0.3, path: [[2.62, -5.95], [3.82, -5.9], ...OUT], skin: 0xecbb98, hairColor: 0x33211a, body: 'kidSkirt', hair: 'hairTail', tie: 0xb23a30, top: 0xd9d3c4, bottom: 0x70394d,
    shape: { eyeW: -0.05, w: -0.05, jaw: 0.12, len: 0.004, nose: 0.1 }, brows: [0.8, 0, 0], glasses: 0x5a2f2a, mood: 'calm' },
  { at: [7.3, -6.42], run: true, go: 'chase', path: [[3.9, -6.35], [3.82, -4], ...OUT], skin: 0xd79c72, hairColor: 0x1b1310, body: 'kidTee', hair: 'hairUnder', cap: 0xc9a03a, top: 0xa84a38, bottom: 0x35496a, laugh: true, bag: 0x1b1c20, toe: 0x2f5a94,
    shape: { eyeW: 0.08, eyeH: -0.12, tilt: 0.2, w: -0.05, jaw: 0.14, len: 0.003, nose: 0.05, mouth: 0.22, smirk: 0.5 }, brows: [1.5, -0.001, 0], fold: 0.3, mark: [1, 0, 2, 0], mood: 'naughty' },
  { at: [8.9, -6.42], run: true, go: 'chase', path: [[3.9, -6.35], [3.82, -4], ...OUT], skin: 0xe4ab82, hairColor: 0x241813, body: 'kidHood', hair: 'hairPart', top: 0x4b7698, bottom: 0x71614a, laugh: true, bag: 0x4a2f20, toe: 0x2f5a94,
    shape: { eyeW: -0.16, eyeH: -0.16, w: 0.12, jaw: -0.08, puff: 0.009, nose: 0.35, mouth: 0.1, up: 0.4 }, brows: [1.3, 0.002, 0.002], fold: 0, mood: 'giggle' },
  { at: [5.05, -6.35], face: 0.5, act: 'talk', go: 'leave', late: 0.1, path: [[3.9, -6.3], [3.82, -4], ...OUT], skin: 0xecbb98, hairColor: 0x3a251b, body: 'kidSkirt', hair: 'hairBob', top: 0xc88794, bottom: 0x4d5562, bag: 0x6d5f94,
    shape: { eyeW: 0.05, eyeH: -0.2, tilt: 0.17, w: -0.07, jaw: 0.2, len: 0.002, nose: -0.15, mouth: -0.2 }, brows: [0.7, 0.001, -0.002], fold: 0.1, lash: 0.6, lids: 0.18, mood: 'cool' },
  { at: [5.6, -6.1], face: -2.3, act: 'talk', go: 'leave', late: 0.2, path: [[5.1, -6.36], [3.9, -6.3], [3.82, -4], ...OUT], skin: 0xe9b48e, hairColor: 0x2a1b15, body: 'kidTee', hair: 'hairTail', tie: 0x3a6f9a, top: 0x8bab98, bottom: 0x654a3a, laugh: true, bag: 0x9c5038,
    shape: { eyeW: 0.02, eyeH: 0.05, w: 0.09, jaw: -0.02, puff: 0.008, nose: 0.1, mouth: 0.15, up: 0.6 }, brows: [0.95, 0.003, 0.003], mark: [0.8, 0, 0, 0], iris: 0x7a4a2a, mood: 'giggle' },
  { at: [4.95, -2.05], face: 1.9, act: 'look', go: 'leave', late: 0, path: [[3.82, -2.02], ...OUT], skin: 0xd9a079, hairColor: 0x1f1511, body: 'kidTee', hair: 'hairShort', top: 0xd5cfbf, pat: 2, top2: 0x3c587f, bottom: 0x4a4436, bag: 0x2a4d44, toe: 0x2f5a94, notMorning: true,
    shape: { eyeW: 0.04, eyeH: -0.1, tilt: -0.08, w: -0.06, len: 0.007, nose: 0.3 }, brows: [1.6, 0.001, -0.003], lids: 0.38, mood: 'sleepy' },
  { at: [4.9, -3.36], face: 0.75, act: 'talk', go: 'leave', late: 0.04, path: [[3.82, -3.4], ...OUT], skin: 0xe6b089, hairColor: 0x2b1c16, body: 'kidSkirt', hair: 'hairBob', top: 0x7c9dbb, bottom: 0x7d4444, laugh: true, bag: 0x8c2420,
    shape: { eyeW: 0.08, eyeH: 0.16, jaw: 0.08, nose: -0.1, puff: 0.004 }, brows: [0.85, 0.002, 0], glasses: 0x24304a, mood: 'bright' },
  { at: [5.35, -2.2], face: 2.75, act: 'talk', go: 'leave', late: 0.08, path: [[3.82, -2.02], ...OUT], skin: 0xecbb98, hairColor: 0x35231b, body: 'kidHood', hair: 'hairPart', top: 0xb9773a, bottom: 0x39506e, bag: 0x1b1c20, toe: 0x2f5a94, notMorning: true,
    shape: { eyeW: -0.05, eyeH: -0.08, tilt: 0.05, w: 0.08, jaw: -0.12, len: 0.004, nose: 0.4, mouth: 0.18, smirk: -0.4 }, brows: [2, -0.0015, -0.003], fold: 0.2, mood: 'naughty' },
  { at: [3.9, -5.35], face: -0.9, act: 'talk', go: 'leave', late: 0.22, path: [[3.84, -4], ...OUT], skin: 0xdaa27c, hairColor: 0x211712, body: 'kidSkirt', hair: 'hairTwin', tie: 0xc27a8c, top: 0xa695ba, bottom: 0x3f4c58, bag: 0x7d5238,
    shape: { eyeW: 0.04, eyeH: 0.08, tilt: -0.2, w: 0.02, jaw: 0.1, puff: 0.004, nose: -0.05, mouth: -0.1 }, brows: [0.8, 0.002, 0.003], lash: 0.7, mark: [0, 1, 0, 0], mood: 'scared' }
];
// 表情：[まゆ（＋こまる・－いたずら）, まゆを 上げる, 目を ほそめて わらう, まぶた]。calm は いつもの 顔
const MOOD = { calm: [0, 0, 0, 0], bright: [0.1, 0.7, 0, 0], scared: [1, 0.5, 0, -0.1], naughty: [-1, -0.2, 0.15, 0.08], giggle: [0.2, 0.4, 0.8, 0], cool: [-0.35, 0, 0, 0.1], sleepy: [0.3, 0.5, 0, 0.15] };
// 話の すすみぐあいで かわる、2人（a・b）の 気もち。だれかが 話すたびに 1つ すすむ。[a, b]。MOOD と 同じ ならび
const FEEL = { ask: [0.3, 0.85, 0.06, -0.03], tell: [0.55, 0.65, 0.16, -0.05], secret: [-0.3, 0.05, 0.2, 0.1], fear: [1, 0.75, 0, -0.1], fun: [0.1, 0.35, 0.34, 0], hear: [0.25, 0.45, 0.08, 0], bye: [0.15, 0.55, 0.46, 0], rest: [0.05, 0.1, 0.12, 0.02] };
const STORY = [['rest', 'rest'], ['ask', 'hear'], ['fun', 'tell'], ['secret', 'hear'], ['fun', 'fear'], ['bye', 'bye']], MORNING = [['rest', 'rest'], ['bye', 'fun'], ['hear', 'fear'], ['secret', 'fear'], ['ask', 'ask']];
const { sin, cos, max, min, abs, PI } = Math, mix = (a, b, t) => a + (b - a) * t;

export function createPupils(root, keep) {
  const all = new THREE.Group(); root.add(all);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), f = g.createRadialGradient(32, 32, 4, 32, 32, 32); f.addColorStop(0, 'rgba(20,8,4,.8)'); f.addColorStop(0.5, 'rgba(20,8,4,.4)'); f.addColorStop(1, 'rgba(20,8,4,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); }
  const dark = keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(cv)), transparent: true, depthWrite: false })), flat = keep(new THREE.PlaneGeometry(0.62, 0.5));
  const kids = CLASS.map((o, i) => {
    const k = makeKid(keep, { ...o, seed: i * 3.7 }), g = k.root; all.add(g); g.scale.setScalar([1, 1.03, 0.98, 1.02, 0.95, 0.97, 1.01, 1.04, 0.96, 0.99, 0.94][i]);
    const s = new THREE.Mesh(flat, dark); s.rotation.x = -PI / 2; s.position.y = 0.012; g.add(s);
    const pts = [o.at, ...o.path], len = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
    return { o, k, g, pts, len, sum: len.reduce((a, b) => a + b, 0), turn: o.face ?? -PI / 2, seed: i * 2.4, live: 0, up: 0, mood: [0, 0, 0, 0] };
  });
  let time = 0;
  // 目と 顔：見る 相手を きめる → 目が 先に うごき、頭が おくれて ついて いく。まばたきは ふぞろいに
  let part = 0, said = '', scene = 0, dice = 5; const rnd = () => (dice = dice * 16807 % 2147483647) / 2147483647, clip = (x, m) => max(-m, min(m, x));
  const near = kids.map((q, i) => i < 2 ? 1 - i : kids.reduce((best, r, j) => j === i || r.o.run || r.o.act !== 'talk' ? best : best < 0 || Math.hypot(r.o.at[0] - q.o.at[0], r.o.at[1] - q.o.at[1]) < Math.hypot(kids[best].o.at[0] - q.o.at[0], kids[best].o.at[1] - q.o.at[1]) ? j : best, -1));
  function face(me, i, v, dt, still) {
    const { o, k, g } = me, b = k.bones, u = k.u, e = me.eye ||= { yaw: 0, nod: 0, x: 0, y: 0, hold: 0, at: 'you', jx: 0, jy: 0, blink: 1 + rnd() * 3, shut: 9 }, speaks = v.who === 'ab'[i], chat = still && (i < 2 || o.act === 'talk');
    // だれを 見るか。話す 子は「きみ」と 友だちを かわるがわる、聞く 子は 話す 子を 見る
    if (e.who !== v.who) { e.who = v.who; e.hold = min(e.hold, i < 2 ? 0.12 + rnd() * 0.25 : 9); }
    if ((e.hold -= dt) < 0) { const before = e.at, other = v.who === 'ab'[1 - i]; e.at = i < 2 ? v.hand > 0 ? 'you' : other ? rnd() < 0.72 ? 'pal' : 'you' : before === 'you' && rnd() < 0.5 ? 'pal' : 'you' : rnd() < 0.75 ? 'pal' : 'off'; e.hold = e.at === 'pal' && !other ? 0.7 + rnd() * 0.8 : 1.3 + rnd() * 1.6; e.jx = (rnd() - 0.5) * 0.5; if (before !== e.at && rnd() < 0.7) e.shut = min(e.shut, 0); }
    if ((e.tick = (e.tick || 0) - dt) < 0) { e.tick = 0.25 + rnd() * 0.9; e.sx = (rnd() - 0.5) * 0.09; e.sy = (rnd() - 0.5) * 0.06; } // 目は じっと して いない
    let yaw = 0, nod = 0; const pal = kids[near[i]];
    if (chat && (e.at === 'you' ? v.px !== undefined && i < 2 : e.at === 'pal' && pal)) { const x = e.at === 'you' ? v.px : pal.g.position.x, y = e.at === 'you' ? v.py : 1.2, z = e.at === 'you' ? v.pz : pal.g.position.z, dx = x - g.position.x, dz = z - g.position.z, w = Math.atan2(dx, dz) - me.turn; yaw = clip(Math.atan2(sin(w), cos(w)), 1.25); nod = -Math.atan2(y - 1.2 * g.scale.y, Math.hypot(dx, dz)); } else if (chat) { yaw = e.jx; nod = 0.12; }
    const headYaw = clip(yaw * 0.72, 0.85); if (chat) { e.yaw += (headYaw - e.yaw) * min(1, dt * 4.2); e.nod += (nod * 0.5 - e.nod) * min(1, dt * 4.2); b.head.rotation.y = b.head.rotation.y * 0.35 + e.yaw; b.head.rotation.x += e.nod; b.chest.rotation.y += e.yaw * 0.14; }
    const ax = chat ? yaw - b.head.rotation.y - b.chest.rotation.y : 0, ay = chat ? -(nod - b.head.rotation.x - b.chest.rotation.x) : 0, snap = min(1, dt * 28); e.x += (clip(sin(clip(ax + (e.sx || 0), 1.2)) * 0.0125, 0.0066) - e.x) * snap; e.y += (clip(sin(clip(ay + (e.sy || 0), 1)) * 0.011, 0.0034) - e.y) * snap; u.uLook.value.set(e.x, e.y);
    // まばたき：すばやく とじて ゆっくり ひらく。ときどき 2回
    if ((e.blink -= dt) < 0) { e.shut = 0; e.blink = rnd() < 0.16 ? 0.3 : 1.6 + rnd() * 3.4; } e.shut += dt; const c = e.shut, shut = c < 0.07 ? c / 0.07 : c < 0.1 ? 1 : max(0, 1 - (c - 0.1) / 0.16);
    // 気もち
    const table = v.crowd > 1 ? MORNING : STORY, on = i < 2 ? 1 : o.run || sin(time * 0.55 + me.seed) + 0.5 * sin(time * 1.27 + me.seed) > 0 ? 1 : 0.25, want = i < 2 ? FEEL[v.hand > 0 || !still && v.crowd < 2 ? 'bye' : table[min(part, table.length - 1)][i]] : MOOD[o.mood]; me.mood = me.mood.map((q, n) => q + (want[n] * on - q) * min(1, dt * 5.5));
    const [brow, raise, smile, lid] = me.mood, beat = speaks ? max(0, sin(time * 3.3 + me.seed)) * 0.35 : 0; u.uBrow.value = brow; u.uRaise.value = raise + beat; u.uHappy.value = smile; u.uBlink.value = max(shut, min(0.9, (o.lids ?? 0.2) + lid - beat * 0.08 + max(0, -e.y) * 45 - smile * 0.1));
  }
  // 「じゃあね」：ひじを まげて 手のひらを 見せ、ひじから 先を ふる。a は 大きく、b は 小さく はやく。帰りはじめても 少し ふりながら おろす
  const BYE = [{ side: 0, elbow: [0.78, -0.3, 0.5], hand: [0.2, 1, -0.38], big: 0.4, pace: 10.5, late: 0 }, { side: 1, elbow: [0.6, -0.72, 0.5], hand: [0.22, 1, -0.32], big: 0.3, pace: 12.5, late: 0.25 }];
  function bye(me, i, v, dt, still) {
    const y = BYE[i]; if (!y) return; me.wait = v.hand > 0 ? (me.wait || 0) + dt : 0; const want = me.wait > y.late ? 1 : 0; me.up = max(0, min(1, me.up + max(-dt / 0.9, min(dt / 0.45, want - me.up)))); if (!me.up) { me.beat = 0; return; }
    const { k } = me, b = k.bones, u = smooth(me.up); me.beat = (me.beat || 0) + dt * y.pace; const pose = byePose(y, u, me.beat), { w, lag } = pose, s = y.side ? 1 : -1; k.wave(y.side, min(1, me.up * 5), pose);
    b.chest.rotation.z -= s * (0.05 * u + 0.018 * w) * still; b.head.rotation.z += s * (0.07 * u - 0.02 * lag) * still; if (still) { b.head.rotation.x *= 1 - u; k.arm(1 - y.side, 0.06, 0.15, 0.25 + 0.05 * u); k.u.uOpen.value = 0.75 + 0.25 * u; }
  }
  return {
    update(dt, v) {
      time += dt; all.visible = v.crowd > 0; if (!all.visible) return;
      if (scene !== v.crowd) { scene = v.crowd; part = 0; said = ''; } if (v.who !== said) { said = v.who; if (said === 'a' || said === 'b') part++; }
      kids.forEach((me, i) => {
        const { o, k, g, pts, len, sum, seed } = me, b = k.bones, raw = v.crowd > 1 ? 0 : (v[o.go] || 0) * 1.32 - (o.late || 0), f = max(0, min(1, raw)); let d = f * sum, n = 0;
        g.visible = f < 1 && !(v.crowd > 1 && (o.run || o.notMorning)); if (!g.visible) return; while (n < len.length - 1 && d > len[n]) d -= len[n++];
        const [p, q] = [pts[n], pts[n + 1]], r = d / len[n], go = f > 0, t = time + seed; g.position.set(p[0] + (q[0] - p[0]) * r, 0, p[1] + (q[1] - p[1]) * r);
        const want = go ? Math.atan2(q[0] - p[0], q[1] - p[1]) : o.face ?? me.turn, turn = Math.atan2(sin(want - me.turn), cos(want - me.turn)); me.turn += turn * min(1, dt * 7); g.rotation.y = me.turn;
        k.u.uOpen.value = o.laugh ? 0.75 : 1; const sway = go ? sin(f * sum * 11) * 0.12 : sin(t * 1.3) * 0.03; b.tailL.rotation.set(go ? -0.18 : 0, 0, sway); b.tailR.rotation.set(go ? -0.18 : 0, 0, sway);
        if (go) { // 歩く・走る
          const w = f * sum * (o.run ? 4.3 : 5.8), big = o.run ? 0.85 : 0.46; b.hips.position.y = 0.6 - (o.run ? 0.035 : 0.012) + abs(cos(w)) * (o.run ? 0.06 : 0.016); b.hips.rotation.set(o.run ? 0.14 : 0.03, sin(w) * 0.1, 0); b.chest.rotation.set(o.run ? 0.12 : 0.02, -sin(w) * 0.22, 0); b.head.rotation.set(o.run ? -0.2 : -0.03, sin(w) * 0.1, sin(t * 1.1) * 0.03);
          for (const s of [0, 1]) { const a = w + (s ? PI : 0); k.leg(s, sin(a) * big + (o.run ? 0.18 : 0.06), max(0, cos(a)) * (o.run ? 1.35 : 0.75) + 0.1); k.arm(s, -sin(a) * (o.run ? 0.85 : 0.4), 0.16, o.run ? 1.5 : 0.3); }
          bye(me, i, v, dt, 0); face(me, i, v, dt, 0); return;
        }
        // 立って いる：かた足に 体重・いき
        const lean = sin(t * 0.45), breath = sin(t * 1.7); b.hips.position.set(lean * 0.014, 0.6 - 0.004, 0); b.hips.rotation.set(0, 0, lean * 0.035); b.chest.rotation.set(0.02 + breath * 0.012, sin(t * 0.33) * 0.06, -lean * 0.05); b.head.rotation.set(0.02, sin(t * 0.8) * 0.12, sin(t * 1.1) * 0.05 + lean * 0.03);
        for (const s of [0, 1]) { const free = max(0, s ? -lean : lean); k.leg(s, 0.03 + free * 0.1, free * 0.2, 0.05 - lean * 0.035 * (s ? 1 : -1)); k.arm(s, 0.04 + breath * 0.01, 0.13, 0.22); }
        const speaks = v.who === 'ab'[i]; me.live += ((i < 2 ? speaks ? 1 : 0.12 : 0.55 + 0.45 * sin(t * 0.7)) - me.live) * min(1, dt * 6); const live = me.live;
        if (o.act === 'talk') { // 話して いる 子は 口と 手が うごき、うなずく
          b.head.rotation.x = 0.02 + sin(t * 6.5) * 0.06 * live; b.head.rotation.z += sin(t * 2.3) * 0.06 * live; k.arm(1, live * (0.5 + 0.22 * sin(t * 3.1)), 0.13 + 0.16 * live, 0.22 + live * (1.25 + 0.35 * sin(t * 4.2))); k.arm(0, 0.04 + 0.2 * live, 0.13 + 0.06 * live, 0.22 + 0.6 * live);
          if (o.laugh) k.u.uOpen.value = i < 2 && !speaks ? 0.45 : mix(0.5, 0.35 + 0.65 * abs(sin(t * 8.3) * sin(t * 3.7 + 1)), live);
        }
        if (o.act === 'write' && v.crowd < 2) { k.arm(1, 2.15 + sin(t * 9) * 0.05, 0.1 - sin(t * 2.3) * 0.16, 0.5 + sin(t * 7) * 0.08); b.head.rotation.x = -0.2; }
        if (o.act === 'look') { b.head.rotation.y = sin(t * 0.6) * 0.5; b.chest.rotation.y = sin(t * 0.6 - 0.3) * 0.15; for (const s of [0, 1]) k.arm(s, 0.42, 0.2, 1.75, 0.5); } // ひもを にぎって 待つ
        bye(me, i, v, dt, 1); face(me, i, v, dt, 1);
      });
    }
  };
}

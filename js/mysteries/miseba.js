// とけた 瞬間の 見せ場 4つの だんどり：本を かえす（きんじろう）・おどる（人体もけい）・ひとりでに 開く（かぎばこ）・やぶれる（おふだ）。
// 形は world/miseba2.js・seals.js・props1.js・props3.js が v を 見て 作る。どれも g.miseba で 始まり、かならず g.showEnd で おわる
import { T } from '../text/ja.js';

const cut = k => Math.max(0, Math.min(1, k)), soft = k => { const q = cut(k); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a + (b - a) * k;
const spin = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * soft(k);
// 時間の 一覧 [秒, すること]。v.t＝始まってからの 秒（-1＝やっていない）
export function createCues(v) {
  let left = [];
  return {
    start(list) { v.t = 0; left = list.filter(Boolean).sort((a, b) => a[0] - b[0]); },
    update(dt) { if (v.t < 0) return false; v.t += dt; while (left.length && left[0][0] <= v.t) left.shift()[1](); return v.t >= 0; }
  };
}

// ---- 1階：ページが 光って きんじろうの 本へ もどる。kinjiro.v の 場所と 顔を ここで 動かす
export const KAESU = { walk: 0.5, stop: 3, lift: 4.6, fly: 5.5, got: 6.6, smile: 6.9, bow: 7.7, go: 9.2, jump: 10.3, land: 10.9, read: 11.7, end: 15.6 };
export function createKaesu(g, data, kinjiro) {
  const v = { t: -1 }, cues = createCues(v), k = kinjiro.v, K = KAESU, P = data.pedestal, A = [22.7, 0.7], B = [25.5, -0.6], C = [26, -1.95], seat = { x: 26.5, z: 0.7, yaw: 0.56, pitch: -0.04 }, LOOK = 0.134 - 0.56, come = Math.atan2(B[0] - A[0], B[1] - A[1]);
  let step = 0, turn = 0; // turn＝きんじろうから 台へ 目を うつした わりあい
  const go = (a, b, u) => {
    const x = k.x, z = k.z; k.x = mix(a[0], b[0], u); k.z = mix(a[1], b[1], u); const d = Math.hypot(k.x - x, k.z - z); k.stride += d;
    if ((step += d) > 0.62) { step = 0; g.sound('stomp', { vol: 0.55 + 0.45 * u, pan: -0.5 * (1 - u) }); }
  };
  return {
    v,
    run(done) {
      g.miseba(seat, () => {
        step = turn = 0; g.whisper(''); Object.assign(k, { mode: 'show', x: A[0], z: A[1], yaw: come, glow: g.options.scare ? 1 : 0.35, show: { y: 0, nod: 0, smile: false } });
        const tune = [0, 4, 7, 9, 7, 11, 9, 7, 4, 7, 11];
        cues.start([
          [K.lift, () => { g.sound('hush', { sec: 2 }); g.sound('kira'); }], [K.fly, () => g.sound('fuwari')],
          [K.got, () => { g.sound('kira', { high: true }); g.whisper(T.kinjiroFound); }], [K.go, () => g.whisper('')],
          [K.jump, () => g.sound('pon')], [K.land, () => g.sound('gatan', { big: true })],
          ...tune.map((i, n) => [K.read + 0.2 + n * 0.3, () => g.sound('kazoe', { i })]),
          [K.end, () => { v.t = -1; k.show = null; kinjiro.still(); g.showEnd(); done(); }]
        ]);
      });
    },
    update(dt) {
      if (!cues.update(dt)) return;
      const t = v.t, me = Math.atan2(seat.x - B[0], seat.z - B[1]), front = Math.atan2(C[0] - B[0], C[1] - B[1]), o = k.show;
      if (t > K.walk && t < K.stop) go(A, B, cut((t - K.walk) / (K.stop - K.walk)));
      else if (t >= K.stop && t < K.go) k.yaw = spin(come, me, (t - K.stop) / 0.6);
      else if (t >= K.go && t < K.jump) { k.yaw = spin(me, front, (t - K.go) / 0.5); if (t > K.go + 0.25) go(B, C, cut((t - K.go - 0.25) / (K.jump - K.go - 0.35))); }
      else if (t >= K.jump) {
        const u = cut((t - K.jump) / (K.land - K.jump)); k.x = mix(C[0], P[0], u); k.z = mix(C[1], P[2], u);
        o.y = P[1] * soft(u * 1.3) + Math.sin(u * Math.PI) * 0.35; k.yaw = spin(front, 0, (t - K.jump) / 1);
      }
      const q = soft((t - K.go - 0.1) / 1.2); g.player.yaw += LOOK * (q - turn); turn = q;
      if (t > K.got) k.glow = Math.max(0, k.glow - dt * 1.6);
      o.smile = t > K.smile; o.nod = soft((t - K.bow) / 0.4) * (1 - soft((t - K.bow - 0.85) / 0.4));
    }
  };
}

// ---- 3階：パーツが 光って 動きだし、うれしくて おどって、立ったまま ねむる
export const ODORI = { lit: [0.6, 1.1, 1.6, 2.1], up: 2.7, dance: 3.3, beat: 0.4, spin: 5.7, stop: 7.3, bow: 7.6, yawn: 9, sleep: 10.4, end: 11.4 };
export function createOdori(g, at) {
  const v = { t: -1 }, cues = createCues(v), O = ODORI, seat = { x: at.x + Math.sin(at.yaw) * 1.3, z: at.z + Math.cos(at.yaw) * 1.3, yaw: at.yaw, pitch: 0.12 };
  return {
    v,
    run(done) {
      g.miseba(seat, () => {
        g.whisper(''); const tune = [0, 2, 4, 7, 4, 7, 9, 7, 11, 9, 7, 4, 7, 4, 2, 0, 4, 7, 11, 11];
        cues.start([
          ...O.lit.map((s, i) => [s, () => g.sound('dokun', { i })]), [O.up, () => { g.sound('kira'); g.sound('koeWa', { wait: 0.15 }); g.whisper(T.jintaiAll); }], [O.dance + 0.6, () => g.whisper('')],
          ...tune.map((i, n) => [O.dance + n * O.beat / 2, () => g.sound('karan', { i, hop: n % 2 === 0 })]),
          [O.bow, () => { g.sound('rattle'); g.whisper(T.jintaiThanks); }], [O.yawn, () => { g.whisper(''); g.sound('akubi'); }],
          [O.end, () => { v.t = -1; g.showEnd(); done(); }]
        ]);
      });
    },
    update: cues.update,
    // いまの かっこう：y・yaw（足す ぶん）・z と x の かたむき・head・lit（パーツごとの 明るさ）・sleep
    pose() {
      const t = v.t, on = soft((t - O.dance) / 0.25) * (1 - soft((t - O.stop) / 0.25)), b = (t - O.dance) / O.beat * Math.PI, nod = soft((t - O.bow) / 0.3) * (1 - soft((t - O.bow - 0.7) / 0.35)), yawn = soft((t - O.yawn) / 0.7) * (1 - soft((t - O.sleep + 0.35) / 0.35));
      const wake = soft((t - O.up) / 0.4), sleep = soft((t - O.sleep) / 0.6), pulse = Math.exp(-(((t - O.lit[3]) % 0.8 + 0.8) % 0.8) * 5);
      return {
        y: Math.abs(Math.sin(b)) * 0.1 * on, yaw: Math.sin(b / 2) * 0.42 * on + soft((t - O.spin) / 0.85) * Math.PI * 2, z: Math.sin(b) * 0.13 * on, x: nod * 0.22,
        headX: nod * 0.35 - yawn * 0.38 + sleep * 0.12, headZ: mix(0.24, Math.sin(b + 0.6) * 0.22 * on, wake) + sleep * 0.2, sleep: t > O.sleep,
        lit: O.lit.map(s => t < s ? 0 : Math.max(Math.exp(-(t - s) * 3), t > O.lit[3] + 0.4 ? pulse : 0) * 0.5 * (1 - sleep))
      };
    }
  };
}

// ---- 1階：かぎばこが ひとりでに 開いて、中から 光が もれる。きんじろうの 足音が 止まる
export function createFuta(g, data) {
  const v = { t: -1, lid: g.state.is('box') ? 1 : 0, light: 0 }, cues = createCues(v), [x, , z] = data.keybox;
  return {
    v,
    run(done) {
      g.miseba({ x: x - 1.3, z: z + 0.2, yaw: -Math.PI / 2 + 0.1, pitch: 0 }, () => {
        g.whisper(''); const scare = g.options.scare, end = scare ? 6.2 : 4;
        cues.start([
          ...[0.2, 1.15, 2.1].map((s, i) => [s, () => g.sound('stomp', { vol: 0.25 + i * 0.12, pan: -0.6 })]),
          [0.7, () => g.sound('gigi')], [2.75, () => g.sound('kira')],
          scare && [3.1, () => g.sound('hush', { sec: 3 })], scare && [4.3, () => g.whisper(T.boxFound)],
          [end, () => { v.t = -1; g.dim = 0; g.whisper(''); g.showEnd(); done(); }]
        ]);
      });
    },
    update(dt) {
      if (!cues.update(dt)) return;
      const t = v.t; v.lid = soft((t - 0.7) / 1.9); v.light = soft((t - 0.9) / 1.6);
      if (g.options.scare) g.dim = 0.7 * soft((t - 3.3) / 0.5) * (1 - soft((t - 5.5) / 0.5));
    }
  };
}

// ---- どの 階も：おふだの まえへ 行く → ひとりでに めくれる → すみの 字が 光る → はしから やぶれる → 舞いちる → もとの 所へ もどる
export const YABURE = { shake: 0.3, glow: 1.0, tear: 2.15, fly: 3.1, end: 5.9 };
export function createPeel(g, data, flags) {
  const v = { t: -1, flag: '', gone: new Set(flags.filter(f => g.state.is(f))) }, cues = createCues(v), out = Math.sign(data.sealTurn), Z = data.seals.reduce((a, s) => a + s[2], 0) / data.seals.length, Y = YABURE; let moved = 0, low = 0, look = [0, 0];
  return {
    v,
    run(flag, done) {
      const p = g.player, back = { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch }, at = data.seals[Math.max(0, flags.indexOf(flag))];
      g.miseba({ x: data.seals[0][0] + out * 1.65, z: Z, yaw: data.sealTurn, pitch: 0.04 }, () => {
        g.whisper(''); v.flag = flag; moved = low = 0; look = [Math.atan2(at[2] - Z, 1.65) * out * 0.95, -0.46]; // やぶれる 1まいの ほうへ 目を よせる・さいごは ゆかへ
        cues.start([
          [Y.shake, () => { g.sound('hush', { sec: 3 }); g.sound('furue'); }], [Y.tear, () => g.sound('yabure')], [Y.fly + 0.45, () => g.sound('kira')],
          [Y.end, () => { v.gone.add(flag); g.veilOver(() => { v.t = -1; g.zoom = 1; g.dim = g.faint = 0; Object.assign(p, back, { vx: 0, vz: 0 }); g.showEnd(); g.after(0.75, done); }); }]
        ]);
      });
    },
    // 目を よせて、まわりを すこし 暗く。とんだ あとは はなれて、おちる 切れはしを 目で おう（見回しは そのまま できる）
    update(dt) {
      if (!cues.update(dt) || v.t < 0) return; const t = v.t, a = soft((t - 0.2) / 2.2), b = soft((t - Y.fly + 0.02) / 0.5), c = soft((t - Y.fly - 0.55) / 1.7), m = a - soft((t - Y.fly - 0.2) / 1.6) * 0.45; if (t >= Y.end) return;
      g.player.yaw += look[0] * (m - moved); moved = m; g.zoom = 1 - 0.46 * a + 0.42 * b; g.faint = soft((t - 0.5) / 1.5) * (1 - soft((t - Y.fly - 0.1) / 1.1)); g.dim = 0.9 * g.faint; const tilt = 0.10 * m + look[1] * c; g.player.pitch += tilt - low; low = tilt;
    }
  };
}

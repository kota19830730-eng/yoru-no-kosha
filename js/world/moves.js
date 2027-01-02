// お化けの 動き。もどり値＝関節（rig.js の J）の かず。大文字の 表は ばねで 追いかける かっこう（base）、関数は そのまま たす 動き（live）。
// t＝その 動きが はじまってからの 秒、p＝足の 進み（1＝1歩）。画面の 点滅は しない・こわい 顔の アップは しない（設計書 2章）。
const { sin, cos, abs, max, min, PI, exp, floor } = Math;
export const cut = v => max(0, min(1, v)), soft = v => { v = cut(v); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
export const add = (...list) => { const o = {}; for (const q of list) for (const k in q) o[k] = (o[k] || 0) + q[k]; return o; };
export const scale = (q, k) => { const o = {}; for (const n in q) o[n] = q[n] * k; return o; };
export const blend = (a, b, k) => add(scale(a, 1 - k), scale(b, k));
// ギギッ：とちゅうで ひっかかりながら 回る（0→1）
export const creak = (t, sec, n = 3) => { const q = cut(t / sec) * n, i = min(n, floor(q)); return (i + (i < n ? soft((q - i) * 3) : 0)) / n; };
// ときどき ピクッと なる。every＝間の 秒
export const twitch = (t, every, sec = 0.16) => { const n = floor(t / every), u = (t - n * every) / sec; return u < 1 ? sin(u * PI) * (n % 2 ? 1 : -1) : 0; };

// コマ送り：動きを 1びょうに fps 回だけ 進める（人形アニメの ように カク、カクと 動く）。fps 0＝なめらか
export const koma = () => { let acc = 0; return (fps, dt, go) => { acc += dt; if (!fps || acc >= 1 / fps) { go(acc); acc = 0; } }; };
// 首を 止めては パッと むきを かえる（人の 首の 動きでは ない）。もどり値＝むき
export const scan = (t, every = 1.55, wide = 0.62) => { const A = [-0.9, 0.35, 1, -0.3, 0.75, -1], n = floor(t / every), a = A[((n % 6) + 6) % 6], b = A[(((n + 1) % 6) + 6) % 6], u = t - n * every; return mix(a, b, soft((u - every + 0.13) / 0.13)) * wide; };

// 足。1歩ごとに 左右が 入れかわる。ついた 足は うしろへ、うかせた 足は ひざを まげて 前へ
export function legs(p, { wide = 0.4, lift = 0.7, snap = 1 } = {}) {
  const o = {};
  for (const i of [0, 1]) { const q = ((p + i) % 2 + 2) % 2, fly = q >= 1, u = fly ? q - 1 : q, e = soft(u ** snap); o[`l${i}f`] = fly ? mix(-wide, wide, e) + sin(u * PI) * lift * 0.45 : mix(wide, -wide, u); o[`l${i}k`] = fly ? sin(min(1, u * 1.15) * PI) * lift + 0.04 : 0.04 + 0.12 * exp(-u * 7) * min(1, u * 20); }
  return o;
}
// 立っている：いき・重心の うつりかわり
export const breathe = (t, k = 1) => ({ lean: sin(t * 1.5) * 0.012 * k, side: sin(t * 0.63) * 0.022 * k, hipZ: sin(t * 0.63 + 0.4) * 0.02 * k, a0f: sin(t * 0.9) * 0.03 * k, a1f: sin(t * 0.9 + 1.3) * 0.03 * k, hz: sin(t * 0.7) * 0.03 * k, hx: sin(t * 1.5 - 0.6) * 0.012 * k });

// ---- 女の子
export const GIRL = {
  // ひじを だらりと、すこし ねこぜ、首を かしげて 立つ
  stand: { lean: 0.12, hx: 0.12, hz: 0.18, a0f: 0.06, a1f: 0.12, a0e: 0.16, a1e: 0.24, a0c: 0.45, a1c: 0.6, l0f: 0.05, l0k: 0.12 },
  // こちらへ 手を のばして ふみ出す
  reach: { y: -0.07, lean: 0.42, twist: -0.22, hx: -0.28, hz: 0.24, a0f: 1.42, a0o: 0.08, a0e: 0.2, a0w: -0.35, a0c: 0.55, a1f: 0.85, a1o: 0.16, a1e: 0.75, a1w: -0.2, a1c: 0.9, l0f: 0.5, l0k: 0.45, l1f: -0.32, l1k: 0.12 },
  // 目の前に 立ちはだかる：りょう手を 前へ
  loom: { y: -0.04, lean: 0.34, hx: -0.16, hz: -0.3, a0f: 1.2, a1f: 1.32, a0o: 0.34, a1o: 0.26, a0e: 0.55, a1e: 0.35, a0w: -0.4, a1w: -0.4, a0c: 0.8, a1c: 0.65, l1f: 0.3, l1k: 0.35 },
  // のぞきこむ
  peer: { y: -0.05, lean: 0.52, side: 0.1, hx: -0.32, hz: 0.5, a0f: -0.18, a1f: 0.05, a0e: 0.25, a1e: 0.5, a0c: 0.4, a1c: 0.7, l0f: 0.12 },
  // ひっ！：手を 口もとへ、のけぞる
  shock: { y: 0.02, lean: -0.24, hx: -0.12, hz: 0.06, a0f: 0.95, a1f: 0.95, a0o: 0.05, a1o: 0.05, a0t: 0.42, a1t: 0.42, a0e: 2.15, a1e: 2.15, a0c: 0.5, a1c: 0.5, l0f: 0.4, l0k: 0.65 },
  // わっ！：りょう手を 上げる
  boo: { y: -0.02, lean: 0.1, hx: -0.1, a0f: 2.35, a1f: 2.35, a0o: 0.42, a1o: 0.42, a0e: 0.45, a1e: 0.45, a0w: -0.3, a1w: -0.3, a0c: 0.3, a1c: 0.3, l0f: 0.55, l0k: 0.4, l1f: -0.3, l1k: 0.2 },
  // まどに 手を ついて 中を 見る
  glass: { lean: 0.2, hx: -0.02, hz: 0.24, a0f: 1.5, a1f: 1.32, a0o: 0.2, a1o: 0.24, a0e: 0.95, a1e: 1.05, a0w: -1.0, a1w: -0.86, a0c: -0.04, a1c: 0.04 },
  // うでが さかさに たれる（天じょうから）
  hang: { lean: 0.16, hx: -0.34, hz: 0.12, a0f: 2.6, a1f: 2.75, a0o: 0.16, a1o: 0.1, a0e: 0.32, a1e: 0.2, a0w: -0.2, a1w: -0.2, a0c: 0.5, a1c: 0.4, l0f: 0.2, l0k: 0.5, l1f: 0.05, l1k: 0.15 },
  // 四つんばい：こしを 落とし、顔だけ 上げる
  crawl: { y: -0.44, lean: 1.28, hx: -1.05, a0f: 1.35, a1f: 1.35, a0o: 0.3, a1o: 0.3, a0e: 0.35, a1e: 0.35, a0w: -0.9, a1w: -0.9, a0c: 0.3, a1c: 0.3, l0o: 0.25, l1o: 0.25 },
  run: { lean: 0.42, hx: -0.2 }, piano: { lean: 0.2, hx: 0.24, a0f: 0.62, a1f: 0.62, a0o: 0.02, a1o: 0.02, a0e: 0.86, a1e: 0.86, a0w: -0.12, a1w: -0.12, a0c: 0.55, a1c: 0.55 }
};
// 走る。うでを ばたばた
export const runLive = (p, k = 1) => { const s = sin(p * PI); return scale({ ...legs(p, { wide: 0.85, lift: 1.5 }), y: abs(cos(p * PI)) * 0.045, twist: s * 0.24, side: s * 0.05, hipZ: -s * 0.05, hz: s * 0.08, a0f: 0.55 + s * 0.95, a1f: 0.55 - s * 0.95, a0e: 1.15 - s * 0.25, a1e: 1.15 + s * 0.25, a0o: 0.12, a1o: 0.12 }, k); };
// 四つんばいで 手足を ばたばた
export const crawlLive = p => { const s = sin(p * PI), c = cos(p * PI); return { y: abs(s) * 0.03, twist: s * 0.3, side: s * 0.12, hipZ: -s * 0.22, hz: sin(p * PI * 0.5) * 0.3, a0f: s * 0.75, a1f: -s * 0.75, a0e: max(0, c) * 0.8, a1e: max(0, -c) * 0.8, l0f: -s * 0.55, l1f: s * 0.55, l0k: max(0, c) * 0.5, l1k: max(0, -c) * 0.5 }; };
// よろよろ すり足
export const creepLive = p => { const s = sin(p * PI); return { ...legs(p, { wide: 0.26, lift: 0.34 }), side: s * 0.1, hipZ: -s * 0.09, twist: s * 0.12, hz: -s * 0.12, a0f: s * 0.12, a1f: -s * 0.16, y: -abs(s) * 0.02 }; };
export const twitchLive = (t, k = 1) => ({ hz: twitch(t, 2.3) * 0.22 * k, hy: twitch(t + 1.1, 3.7) * 0.2 * k, side: twitch(t + 0.05, 2.3) * 0.03 * k, a1c: twitch(t, 1.7, 0.3) * 0.5 * k });
export const shiver = (t, k = 1) => ({ side: sin(t * 39) * 0.012 * k, hz: sin(t * 43) * 0.018 * k, a0e: sin(t * 37) * 0.05 * k, a1e: sin(t * 41) * 0.05 * k });

// ---- 見まわりの かげ
export const KAGE = {
  walk: { lean: 0.14, hx: 0.1, a0f: 0.1, a1f: -0.05, a1c: 0.12 },
  // 明かりを 高く かかげ、首を かしげて 下から のぞく
  look: { y: -0.1, lean: 0.34, side: 0.06, hx: 0.04, hz: 0.3, a0f: 0.62, a0o: 0.3, a0e: 0.22, a1f: 0.35, a1e: 0.55, a1w: -0.3, a1c: 0.35 },
  // ロッカーの 前で かがんで のぞきこむ。長い ゆびで とびらを さぐる
  peek: { y: -0.12, lean: 0.62, hx: -0.2, hz: 0.34, a0f: 0.5, a0o: 0.4, a0e: 0.25, a1f: 1.1, a1e: 0.5, a1w: -0.5, a1c: 0.3 },
  bye: { lean: 0.1, hx: 0.1, hz: 0.14, a0f: 0.3, a0e: 0.2, a1f: 1.35, a1o: 0.5, a1e: 1.35, a1w: 0, a1c: 0.05 }, // 2周目：手を ふる
  grab: { y: -0.12, lean: 0.52, twist: 0.42, hx: -0.12, hz: -0.16, a0f: 0.25, a0o: 0.5, a1f: 1.62, a1o: -0.04, a1e: 0.06, a1w: -0.75, a1c: 0.12 },
  loom: { lean: 0.34, hx: 0.12, hz: 0.22, a0f: 0.7, a0o: 0.35, a0e: 0.2, a1f: 1.35, a1o: 0.18, a1e: 0.3, a1w: -0.6, a1c: 0.28 },
  write: { lean: 0.2, hx: 0.24, hz: 0.08, a0f: 0.42, a0o: 0.24, a1f: 0.72, a1t: 0.3, a1e: 0.95, a1w: -0.2, a1c: 0.45 }
};
// 重い 足を ひきずる。1歩ごとに 体が しずみ、明かりが おくれて ゆれる
export const trudge = p => { const s = sin(p * PI), u = p - floor(p), hit = exp(-u * 6); return { ...legs(p, { wide: 0.3, lift: 0 }), y: -hit * 0.05 + sin(u * PI) * 0.02, lean: hit * 0.07, side: s * 0.075, hipZ: -s * 0.06, twist: s * 0.12, hz: -s * 0.1, hx: hit * 0.08, a0f: s * 0.16, a1f: -s * 0.24, a1e: 0.08 - s * 0.1, a1c: 0.1 + s * 0.12 }; };

// ---- 石の きんじろう
export const KIN = {
  read: { hx: 0.42 }, alert: { lean: -0.05 },
  // 本を かたてに、もう かたほうの 石の 手を のばす
  chase: { lean: 0.26, hx: -0.12, a1f: 0.85, a1o: 0.02, a1e: -0.72, a0f: -0.12 },
  grab: { y: -0.05, lean: 0.36, twist: 0.38, hx: -0.34, hz: -0.14, a1f: 1.42, a1e: -1.3, a0f: -0.3, a0o: 0.2, l0f: 0.55, l0k: 0.55, l1f: -0.4, l1k: 0.15 },
  peer: { lean: 0.1, hx: -0.2, hz: 0.28, a1f: 0.7, a1e: -0.55 }
};
// ズシン、ズシン：ひざを 高く 上げて、いっきに おろす。ついた 瞬間に 体が しずんで ゆれる
export const stomp = (p, k = 1) => { const u = p - floor(p), s = sin(p * PI), hit = exp(-u * 7) * cos(u * 16); return { ...legs(p, { wide: 0.3 * k, lift: 1.05, snap: 1.7 }), y: sin(u * PI) * 0.03 * k - hit * 0.022, side: s * 0.085 * k, hipZ: -s * 0.07 * k, twist: s * 0.13 * k, lean: hit * 0.035, hx: hit * 0.07, hz: -s * 0.06 * k, a0f: hit * 0.04, a1f: hit * 0.06 }; };

// ---- 人体もけい
export const JIN = {
  // カクッと 前へ たおれて、りょう手を つき出す
  loom: { lean: 0.3, side: -0.08, hx: -0.12, hz: 0.55, a0f: 1.35, a0o: 0.1, a0e: 0.35, a1f: 0.75, a1o: 0.18, a1e: 1.25 },
  cheer: { a0f: 2.5, a1f: 2.5, a0o: 0.32, a1o: 0.32, a0e: 0.4, a1e: 0.4, hx: -0.12 },
  bow: { lean: 0.95, hx: 0.3, a0f: -0.15, a1f: -0.15, a0o: 0.12, a1o: 0.12 },
  yawn: { lean: -0.16, hx: -0.4, a0f: 2.75, a0o: 0.3, a0e: 0.7, a1f: 1.1, a1t: 0.55, a1e: 2.2 },
  sleep: { y: -0.05, lean: 0.24, side: 0.07, hx: 0.34, hz: 0.24, a0f: 0.12, a1f: 0.16, a0e: 0.1, a1e: 0.12 }
};
// おねがい（2周目）の ポーズ。右・左は きみから 見て（a0＝もけいの 左手＝きみの 右）
export const JIN_POSE = [
  { a0f: 2.6, a1f: 2.6, a0o: 0.42, a1o: 0.42, a0e: 0.1, a1e: 0.1, hx: -0.08 },
  { a0f: 0.1, a1f: 0.1, a0o: 1.5, a1o: 1.5, a0e: 0.05, a1e: 0.05 },
  { a0f: 2.6, a0o: 0.42, a0e: 0.1, a1f: 0.1, a1o: 0.3, a1e: 0.1, side: 0.06 },
  { a1f: 2.6, a1o: 0.42, a1e: 0.1, a0f: 0.1, a0o: 0.3, a0e: 0.1, side: -0.06 }
];
// おどり：b＝はく（1＝1ぱく）。4はくごとに ふりが かわる
export function dance(b) {
  const s = sin(b * PI), n = floor(b / 4) % 3, o = { y: -0.09 * (1 - abs(s)), hipZ: s * 0.11, side: s * 0.12, hz: sin(b * PI + 0.6) * 0.2 };
  if (n === 0) return { ...o, a0f: 1.25 + s * 1.1, a1f: 1.25 - s * 1.1, a0e: 0.9, a1e: 0.9, a0o: 0.15, a1o: 0.15 }; // こうごに 上げる
  if (n === 1) return { ...o, a0f: 0.1, a1f: 0.1, a0o: 1.35 + s * 0.45, a1o: 1.35 - s * 0.45, a0e: 0.25, a1e: 0.25, twist: s * 0.3 }; // ひろげて ひらひら
  return { ...o, a0f: 2.7, a1f: 2.7, a0o: 0.3 + s * 0.3, a1o: 0.3 - s * 0.3, a0e: 0.3, a1e: 0.3, twist: sin(b * PI / 2) * 0.35 }; // ばんざいで ふる
}
export const jerks = (t, k = 1) => ({ hz: twitch(t, 0.7, 0.1) * 0.16 * k, side: twitch(t + 0.2, 0.9, 0.1) * 0.05 * k, a0e: twitch(t, 0.6, 0.1) * 0.35 * k, a1f: twitch(t + 0.3, 0.8, 0.1) * 0.25 * k });

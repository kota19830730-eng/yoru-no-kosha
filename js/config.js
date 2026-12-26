// 調整する数字は ぜんぶ ここ。
const deg = Math.PI / 180;
export const CFG = {
  player: { eye: 1.35, radius: 0.25, speed: 2.0, accel: 10, maxPitch: 60 * deg, maxStep: 0.05 },
  reach: 2.3, // しらべられる きょり（m）
  door: { seconds: 0.85 },
  veil: 0.55, // くらくなる 秒
  hint: [50, 45, 60], // ヒントが 出るまでの 秒（1回目・2回目・そのあと）
  step: 0.66, // 足音 1歩の 長さ（m）
  lookSpeed: [0.6, 1, 1.5], // 見回す 速さ（おそい・ふつう・はやい）
  look: { mouse: 0.0022, touch: 0.0048, spike: 480 },
  stick: { radius: 56, dead: 0.12 },
  // 縦の画角。横に広がりすぎ・せまくなりすぎ を ふせぐ
  view: { fov: 68, minH: 55, maxH: 100, maxFov: 85, near: 0.05, far: 90 },
  // きんじろう：歩く・追う・びっくりOFFの とき の 速さ（m/秒）、見える きょり、あきらめる きょり、つかまる きょり
  kinjiro: { walk: 0.85, chase: 1.5, gentle: 0.95, see: 5, lose: 7.5, touch: 0.62, polite: 1.4, step: 0.62 },
  fog: { color: 0x070b17, density: 0.085 },
  light: {
    sky: 0x5a78b8, ground: 0x3a3c50, ambient: 0.95,
    torchColor: 0xffe9c4, torch: 10, torchDistance: 22, torchAngle: 30 * deg, torchPenumbra: 0.75, torchDecay: 0.85, torchFollow: 20,
    nearColor: 0xbfd0ff, near: 0.9, nearDistance: 5
  },
  // ライト明るめ：いつもの 何倍か（fog は こさ）
  bright: { ambient: 1.9, torch: 1.5, near: 2, fog: 0.6 },
  quality: { steps: [1.5, 1, 0.75], lowFps: 28, checkSeconds: 3 }
};

// 調整する数字は ぜんぶ ここ。
const deg = Math.PI / 180;
export const CFG = {
  player: { eye: 1.35, radius: 0.25, speed: 2.0, accel: 10, maxPitch: 60 * deg, maxStep: 0.05 },
  reach: 2.3, // しらべられる きょり（m）
  door: { seconds: 0.85 },
  veil: 0.55, // くらくなる 秒
  hint: [50, 45, 60], // ヒントが 出るまでの 秒（1回目・2回目・そのあと）
  hintHard: 100, // むずかしい：この 秒 まよったら「ノートを 見よう」と だけ 言う（ヒントは ノートから 自分で 見る）
  step: 0.66, // 足音 1歩の 長さ（m）
  lookSpeed: [0.6, 1, 1.5], // 見回す 速さ（おそい・ふつう・はやい）
  look: { mouse: 0.0022, touch: 0.0048, spike: 480 },
  stick: { radius: 56, dead: 0.12 },
  // 縦の画角。横に広がりすぎ・せまくなりすぎ を ふせぐ
  view: { fov: 68, minH: 55, maxH: 100, maxFov: 85, near: 0.05, far: 90 },
  // きんじろう：歩く・追う・びっくりOFFの とき の 速さ（m/秒）、見える きょり、あきらめる きょり、つかまる きょり
  kinjiro: { walk: 0.85, chase: 1.5, gentle: 0.95, see: 5, lose: 7.5, touch: 0.62, polite: 1.4, step: 0.62, tired: 0.15 },
  kinjiroHard: { chase: 1.72, see: 6.5, lose: 9, tired: 0.08 }, // むずかしい（主人公の 2.0 より かならず おそく）
  // 見まわりの かげ（3階）：はじめて 来るまで・つぎまでの 秒（ろうかに いる 時間）、鈴の 音から 来るまで、歩く 速さ、見つかる 動き（秒）
  grab: 0.55, // つかまえる 瞬間の 長さ（秒）
  patrol: { first: 16, again: 70, warn: 2.6, speed: 1.9, look: 1.3, from: 9, near: 1.7, slip: 0.4, times: 3 },
  patrolHard: { again: 45, slip: 0.2, times: 99 },
  // きゅう食の ワゴン（4階）：はじめて・つぎの 秒、音だけの 秒、速さ、出てくる きょり。dot＝見ている 向き（大きいほど せまい）、slip＝見て よい 秒
  wagon: { first: 9, again: 30, warn: 3.4, speed: 1.9, from: 8, dot: 0.75, slip: 0.8, times: 3 },
  wagonHard: { again: 22, slip: 0.5, times: 99 },
  // ロッカーに かくれる：中の 立つ z・出る z・出られるまでの 秒・首を ふれる 角度。look＝かげが のぞきこむ 秒、wait＝きんじろうが 前で 待つ 秒
  hide: { z: 0.36, out: 0.88, min: 0.5, yaw: 34 * deg, pitch: 20 * deg, look: 3.4, wait: 2.6 },
  // 石こうの 人（2階）：目を はなすと 近づく。wait＝動きだすまで
  statue: { speed: 1.35, wait: 0.7, touch: 0.62, times: 3 }, statueHard: { speed: 1.75, wait: 0.35, times: 99 },
  // 心ぞうの 音：ゆっくり・はやい とき の 間かく（秒）。何も 起きない「ふり」：はじめて・つぎ・本物の あと の 秒と、1つの 階での 回数
  heart: { slow: 1.05, fast: 0.46 }, feint: { first: [28, 50], again: [45, 85], after: 22, times: 5 },
  // 遊ぶたびに かわる びっくり：はじめて・つぎの 秒、1つの 階での 回数、できない とき もう1つへ かえる 秒、まりの 大きさ
  odoroki: { first: [16, 40], again: [30, 65], times: 2, swap: 9, ball: 0.11 },
  // ロッカーから バン！！（1階）：はじめての 秒、鳴りだす きょり、しずかに する 秒、とび出す きょり、にげる 速さ
  ban: { first: 14, see: 5.4, quiet: 1.7, from: 2.35, speed: 4 },
  // うしろの 足音（2階）：はじめての 秒、足音の 数と 間、立つ きょり、見つめる 秒
  hita: { first: 22, steps: 6, beat: 0.62, gap: 1.6, hold: 1.4 },
  // 目を はなすと 変わる 学校：階ごとの 数、ちゃんと 見た きょり・秒、見えない 向き（小さいほど うしろ）・秒、つぎまでの 秒、とびらの すきま
  utsuroi: { times: { 3: 4, 2: 3, 1: 2 }, see: 5, look: 0.5, hidden: 0.35, away: 1.6, gap: 12, ajar: 0.34 },
  fog: { color: 0x070b17, density: 0.085 },
  light: {
    sky: 0x5a78b8, ground: 0x3a3c50, ambient: 1.72,
    torchColor: 0xffe9c4, torch: 10.5, torchDistance: 24, torchAngle: 33 * deg, torchPenumbra: 0.75, torchDecay: 0.5, torchFollow: 20,
    nearColor: 0xbfd0ff, near: 0.9, nearDistance: 5
  },
  // ライト明るめ：いつもの 何倍か（fog は こさ）
  bright: { ambient: 1.9, torch: 1.5, near: 2, fog: 0.6 },
  // 重い ときに 1だんずつ 下げる。ratio＝こまかさ、finish＝にじみと 色の しあげ、fine＝でこぼこ・うつりこみ・光の すじ
  quality: { steps: [{ ratio: 1.5, finish: 1, fine: 1 }, { ratio: 1.25, finish: 0, fine: 1 }, { ratio: 1.25, finish: 0, fine: 0 }, { ratio: 1, finish: 0, fine: 0 }, { ratio: 0.75, finish: 0, fine: 0 }], lowFps: 28, // 質感や 仕上げを やめる 目やすは 高め（なめらかに 動く ほうが だいじ）
    fineFps: 42, checkSeconds: 3 }
};

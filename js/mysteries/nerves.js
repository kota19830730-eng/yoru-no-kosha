// どきどき：こわい 相手が 近いと 心ぞうの 音が 速く なる。何も いない ときは、たまに「なにか 来そう」な だけの ことが 起きる。
// どちらも「びっくり なし」なら 出ない。ことばは 出さない（ヒントと まちがえない ように）。
import { CFG } from '../config.js';

// 近さを 0〜1 に。from m で きこえはじめる
const close = (far, from) => Math.max(0, Math.min(1, 1 - far / from));
export const danger = {
  patrol: (g, v) => v.mode === 'warn' ? 0.3 : v.mode === 'walk' || v.mode === 'look' ? Math.max(0.3, close(Math.abs(g.player.x - v.x) - CFG.patrol.near, 10)) : 0,
  statue: (g, v) => v.awake && g.player.z > 0.1 && v.caught < (g.state.is('hard') ? CFG.statueHard : CFG.statue).times ? close(Math.hypot(g.player.x - v.x, g.player.z - v.z) - 0.5, 7) : 0,
  kinjiro: (g, v) => { const far = Math.hypot(g.player.x - v.x, g.player.z - v.z); return v.mode === 'search' ? Math.max(0.5, close(far - 0.8, 6)) : v.mode === 'chase' ? Math.max(0.35, close(far - 1, 12)) : v.mode === 'walk' && (g.player.z > 0.1 || g.player.x > 23.8) ? close(far, 7) * 0.7 : 0; }
};

// fear()＝いまの こわさ 0〜1、calm()＝「ふり」を して よい とき、sorts＝この 階で つかう「ふり」
export function createNerves(g, fear, calm, random = Math.random) {
  const H = CFG.heart, F = CFG.feint, v = { k: 0, feints: 0 }, r = (a, b) => a + random() * (b - a); let beat = 0, wait = r(...F.first), dim = 0, last = '';
  const FEINTS = {
    hush() { g.sound('hush', { sec: 5 }); }, // しーん
    behind() { g.sound('hush', { sec: 4 }); g.after(1.8, () => { if (calm()) g.sound('creak'); }); },
    knock() { g.sound('knock', { pan: random() < 0.5 ? -0.7 : 0.7 }); },
    gust() { g.sound('gust'); },
    run() { g.sound('hush', { sec: 3 }); g.after(1.2, () => { if (calm()) g.sound('patter', { pan: random() < 0.5 ? -0.8 : 0.8, vol: 0.9 }); }); },
    kusu() { g.sound('hush', { sec: 4 }); g.after(1.4, () => { if (calm()) g.sound('koeKusu', { pan: random() < 0.5 ? -0.45 : 0.45 }); }); }, // 遠くで くすくす
    dim() { dim = 1; g.sound('hush', { sec: 3.5 }); }
  };
  return { v, FEINTS, update(dt) {
    if (g.busy()) return;
    if (!g.options.scare) { g.dread = v.k = 0; if (dim) g.dim = dim = 0; return; }
    const now = fear(); v.k += (now - v.k) * Math.min(1, dt * (now > v.k ? 2.5 : 0.9)); g.dread = v.k < 0.01 || v.k > 0.86 ? 0 : v.k; // すぐ そばまで 来たら、うなりだけ ふっと 消える
    if (v.k > 0.06) { if ((beat -= dt) <= 0) { beat = H.slow + (H.fast - H.slow) * v.k; g.sound('heart', { vol: 0.35 + 0.65 * v.k }); } } else beat = 0;
    if (dim > 0) { dim = Math.max(0, dim - dt / 1.6); g.dim = now > 0 ? 0 : Math.sin(dim * Math.PI) ** 2 * 0.85; if (now > 0) dim = 0; return; }
    if (now > 0 || !calm()) { wait = Math.max(wait, F.after); return; } // 本物の すぐ あとには しない
    if (v.feints >= F.times || (wait -= dt) > 0) return;
    const names = Object.keys(FEINTS).filter(n => n !== last), n = names[random() * names.length | 0]; last = n; v.feints++; wait = r(...F.again); FEINTS[n]();
  } };
}

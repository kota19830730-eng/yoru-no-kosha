// びっくり演出（どれも 1回だけ・「びっくり なし」なら 出ない・出なくても なぞは とける）。
// 3階：ろうかの 人かげ・かがみ　2階：まどの 手形　1階：カーテン。見せ方は world/frights.js と closeup4.js の mirror。
import { T } from '../text/ja.js';

export const GIRL = [-11.6, 1.45], HAND = [13.8, 1.55, 2.982], CURTAIN = { x: 4.2, z: -4.42, n: 7, w: 0.26 };
const on = g => g.options.scare && !g.busy();
const facing = (p, x, z) => { const dx = x - p.x, dz = z - p.z, far = Math.hypot(dx, dz) || 1; return { far, dot: (-dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) / far }; };

// 3階：西の ろうかの おくに 立っている。近づくと ふっと きえる
export function createGirl(g) {
  const s = g.state, p = g.player, v = { here: false, seen: 0, wave: s.is('again') }; // wave＝2周目：手を ふってくれる
  return { v, update(dt) {
    if (!v.here) {
      if ((v.wave ? !g.busy() : on(g)) && s.is('chime') && !s.is('girl') && g.doors.W.t > 0.6 && p.z > 0.2 && p.x < 3 && p.x > -5) { s.set('girl'); v.here = true; }
      return;
    }
    const { far, dot } = facing(p, ...GIRL); if (dot > 0.9) v.seen += dt;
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
  g.state.set('mirror'); g.closeup.open('mirror', {}); return true;
}
// 2階：通りすぎた まどを、外から たたく
export function createHand(g) {
  const s = g.state, p = g.player, v = { shown: s.is('hand') }; let east = false;
  return { v, update() {
    if (v.shown || p.z < 0.2) return; if (p.x > 15.2) east = true;
    if (east && p.x < 12.2 && p.x > 9 && on(g)) { v.shown = true; s.set('hand'); g.sound('bang', { pan: facing(p, HAND[0], HAND[2]).dot > 0 ? 0.2 : -0.4 }); }
  } };
}
// 1階：ほけん室の カーテンが ひとりでに 開く。中は 空っぽ
export function createCurtain(g, data) {
  const s = g.state, p = g.player, v = { open: false, k: 0 }; let armed = false;
  return { v, update(dt) {
    if (v.open) { v.k = Math.min(1, v.k + dt / 0.38); return; }
    if (p.z > -0.3 || p.x > 9.8) { armed = false; return; }
    const { far, dot } = facing(p, 5.1, -4.42); if (far > 2.6) armed = true;
    if (!on(g) || p.z < -4.3 || !((armed && far < 2) || (s.is('sawPole') && far > 1.6 && far < 4.5 && dot > 0.45))) return;
    v.open = true; s.set('curtain'); g.sound('swish'); g.remove('curtain'); g.show('hankachi'); data.curtainBlock.fill(999);
    g.after(1.5, () => g.say(T.curtainOpen));
  } };
}

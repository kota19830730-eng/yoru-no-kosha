// 七不思議 その3「13だん目の かいだん」。12だんの はずが 13だん。数字の ない だんを 見つけると にげる。
import { CFG } from '../config.js';
import { T } from '../text/ja.js';
// st（floor3 の stairs）: { x, n, fake, run, rise, end }。m＝にせの だんが いなく なったら 1
// 夜ごとに かわる にせの だん。odd＝むずかしい で その だんに 書いてある 数字（となりの 数とは 2つ いじょう ちがう）
export const FAKE = [{ fake: 7, odd: 4 }, { fake: 4, odd: 9 }, { fake: 9, odd: 6 }, { fake: 5, odd: 11 }];
export const stairHeight = (st, m, x) => -Math.min((st.n - m) * st.rise, Math.max(0, x - st.x) * st.rise / st.run);
// 0＝数字なし。むずかしい（st.odd）では、にせの だんにも 数字が ある。でも じゅん番が おかしい（同じ 数字が 2つ）
export const stairLabel = (st, i) => i === st.fake ? st.odd || 0 : i < st.fake ? i + 1 : i;

// 見つかった だんが にげだす 見せ場の だんどり（秒）。rest＝にせの だんより 下の だんの 数。形は world/nigeru.js
// 足音が 上がって くる → しずか → 目が 開く → 見つかっちゃった → 立つ → 走る → とびらに ゴンッ → すきまへ → だんが つまる → 数字が ともる
export function planOf(rest, scare) {
  const walk = scare ? 0.9 : 0, pace = 0.36, eyes = scare ? walk + rest * pace + 0.85 : 0.8, caught = eyes + 1.75, up = caught + 1.7, run = up + 0.95, door = run + 0.75 + rest * 0.13, gone = door + 1.65, shut = gone + 0.1, clank = 0.17, slam = shut + rest * clank + 0.12, count = slam + 0.6, beat = 0.125;
  return { walk, pace, eyes, caught, up, run, door, gone, shut, clank, slam, count, beat, end: count + 12 * beat + 0.8, slow: !scare };
}
export function createKaidan(g, st) {
  const s = g.state, v = { m: s.is('kaidan') ? 1 : 0, running: false, t: -1, plan: null }, rest = st.n - st.fake - 1;
  let loops = 0, cues = [];
  // 見える 所：にせの だんの 1.35m 手まえ。aim＝そこから 見る 向き（上下）
  const X = st.x + (st.fake + 0.5) * st.run, seatX = X - 1.35, aim = (x, y) => Math.atan2(y - stairHeight(st, 0, seatX) - CFG.player.eye, x - seatX), near = aim(X + 0.2, -(st.fake + 0.6) * st.rise), far = Math.max(near, aim(st.end, -st.n * st.rise + 0.35) - 0.14);
  const seat = () => ({ x: seatX, z: 1.5, yaw: -Math.PI / 2, pitch: near }); let turn = 0; // turn＝にげる 先を 目で 追った わりあい
  function begin() {
    const p = v.plan = planOf(rest, g.options.scare), at = (sec, run) => cues.push({ sec, run }); v.t = 0; cues = []; turn = 0; g.whisper('');
    g.sound('hush', { sec: p.up });
    if (p.walk) for (let i = 0; i < rest; i++) at(p.walk + i * p.pace, () => g.sound('hadashi', { vol: 0.35 + 0.65 * (i + 1) / rest, left: i % 2 }));
    at(p.eyes, () => g.sound('pachi', { soft: p.slow })); at(p.eyes + 0.5, () => p.slow || g.sound('pachi', { soft: false, n: 1 })); at(p.eyes + 0.85, () => g.sound('kyoro')); at(p.eyes + 1.2, () => g.sound('kyoro'));
    at(p.caught, () => { g.sound('giku'); g.whisper(T.kaidanCaught); }); at(p.up, () => { g.whisper(''); g.sound('pon'); });
    const feet = rest + 3; for (let i = 0; i < feet; i++) at(p.run + (p.door - p.run) * (i + 0.5) / feet, () => g.sound('toto', { left: i % 2, vol: 1 - 0.5 * i / feet }));
    at(p.door, () => g.sound('gon')); at(p.door + 1.35, () => g.sound('nyuru'));
    for (let i = 0; i < rest; i++) at(p.shut + i * p.clank + 0.15, () => g.sound('gatan', { n: i }));
    at(p.slam + 0.15, () => { v.m = 1; g.sound('gatan', { n: rest, big: true }); });
    for (let i = 0; i < 12; i++) at(p.count + i * p.beat, () => g.sound('kazoe', { i }));
    at(p.end, () => { v.running = false; g.showEnd(); s.set('kaidan'); g.solved('kaidan'); }); at(p.end + 3.2, () => { v.t = -1; });
    cues.sort((a, b) => a.sec - b.sec);
  }
  return {
    v, isSolved: () => s.is('kaidan'), loops: () => loops,
    height: x => stairHeight(st, v.m, x),
    // だんを しらべた。当たりなら true
    find(i) {
      if (i !== st.fake || v.running || v.m) return false;
      v.running = true; g.miseba(seat(), begin); return true;
    },
    update(dt) {
      if (v.t >= 0) { v.t += dt; while (cues.length && cues[0].sec <= v.t) cues.shift().run(); }
      if (v.t > 0 && g.showing) { const k = Math.max(0, Math.min(1, (v.t - v.plan.run - 0.1) / 1.6)), q = k * k * (3 - 2 * k); g.player.pitch += (far - near) * (q - turn); turn = q; }
      const foot = st.x + (st.n - v.m) * st.run;
      if (g.busy()) return;
      if (s.is('kaidan')) { if (g.player.x > foot + 0.7 && !s.is('down')) { s.set('down'); g.arrived(); } return; }
      if (v.running || g.player.x < foot + 0.35) return;
      loops++; g.veilOver(() => { g.player.x = st.x - 0.7; g.player.vx = g.player.vz = 0; g.looped(loops); });
    }
  };
}

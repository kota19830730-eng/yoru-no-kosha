// 七不思議 その3「13だん目の かいだん」。12だんの はずが 13だん。数字の ない だんを 見つけると きえる。
// st（floor3 の stairs）: { x, n, fake, run, rise, end }。m＝にせの だんが きえた わりあい 0〜1
// 夜ごとに かわる にせの だん。odd＝むずかしい で その だんに 書いてある 数字（となりの 数とは 2つ いじょう ちがう）
export const FAKE = [{ fake: 7, odd: 4 }, { fake: 4, odd: 9 }, { fake: 9, odd: 6 }, { fake: 5, odd: 11 }];
export const stairHeight = (st, m, x) => -Math.min((st.n - m) * st.rise, Math.max(0, x - st.x) * st.rise / st.run);
// 0＝数字なし。むずかしい（st.odd）では、にせの だんにも 数字が ある。でも じゅん番が おかしい（同じ 数字が 2つ）
export const stairLabel = (st, i) => i === st.fake ? st.odd || 0 : i < st.fake ? i + 1 : i;

export function createKaidan(g, st) {
  const s = g.state, v = { m: s.is('kaidan') ? 1 : 0, running: false };
  let loops = 0;
  return {
    v, isSolved: () => s.is('kaidan'), loops: () => loops,
    height: x => stairHeight(st, v.m, x),
    // だんを しらべた。当たりなら true
    find(i) {
      if (i !== st.fake || v.running) return false;
      v.running = true; g.sound('vanish'); return true;
    },
    update(dt) {
      if (v.running && v.m < 1 && (v.m = Math.min(1, v.m + dt / 2.6)) === 1) { s.set('kaidan'); g.solved('kaidan'); }
      const foot = st.x + (st.n - v.m) * st.run;
      if (g.busy()) return;
      if (s.is('kaidan')) { if (g.player.x > foot + 0.7 && !s.is('down')) { s.set('down'); g.arrived(); } return; }
      if (v.running || g.player.x < foot + 0.35) return;
      loops++; g.veilOver(() => { g.player.x = st.x - 0.7; g.player.vx = g.player.vz = 0; g.looped(loops); });
    }
  };
}

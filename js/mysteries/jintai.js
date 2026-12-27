// 七不思議 その2「まいごの 人体もけい」。4つの パーツを さがして、同じ形の あなに はめる。
export const PARTS = ['heart', 'lungs', 'stomach', 'gut'];
// 形（まん中が 0,0・およそ -50〜50・y は 下むき）。画面の 絵と 3D の 両方で 使う
export const SHAPES = {
  heart: { color: '#c9473d', path: [['M', 0, 40], ['C', -62, 2, -50, -42, -21, -40], ['C', -6, -39, 0, -28, 0, -20], ['C', 0, -28, 6, -39, 21, -40], ['C', 50, -42, 62, 2, 0, 40]] },
  lungs: { color: '#5f8fb0', path: [['M', 0, -20], ['C', -6, -46, -34, -44, -42, -4], ['C', -50, 34, -44, 44, -26, 38], ['C', -10, 32, -8, 20, -6, 2], ['L', 6, 2], ['C', 8, 20, 10, 32, 26, 38], ['C', 44, 44, 50, 34, 42, -4], ['C', 34, -44, 6, -46, 0, -20]] },
  stomach: { color: '#d9a441', path: [['M', -14, -42], ['C', 2, -46, 2, -30, 4, -22], ['C', 40, -30, 48, 4, 30, 24], ['C', 12, 44, -20, 42, -40, 30], ['C', -46, 22, -38, 12, -28, 16], ['C', -8, 22, -10, 4, -12, -10], ['C', -14, -22, -24, -38, -14, -42]] },
  gut: { color: '#7d9a5b', path: [['M', -42, -40], ['L', 24, -40], ['C', 50, -40, 50, 7, 24, 7], ['L', -24, 7], ['C', -30, 7, -30, 19, -24, 19], ['L', 42, 19], ['L', 42, 38], ['L', -24, 38], ['C', -50, 38, -50, -12, -24, -12], ['L', 24, -12], ['C', 30, -12, 30, -21, 24, -21], ['L', -42, -21]] }
};
// おなかの あなの 場所（200 × 260 の 中）
export const SLOTS = { lungs: [60, 66], heart: [142, 72], stomach: [134, 156], gut: [66, 200] };

// むずかしい：にせものの パーツが 3つ まざっている。「おなじ 色は 2つ ない」（理か室の 黒板）から えらぶ。
// 緑の ちょうは 1つしか ない → はいは 青 → しんぞうは 赤 → いは 黄色。ほかの 組み合わせは ない
// 色は 夜ごとに 入れかわる（PALETTE）。でも 考え方と、答えが 1つだけ なのは 同じ
export const FAKES = ['heart2', 'lungs2', 'stomach2'];
const COLORS = { heart: 'red', heart2: 'blue', lungs: 'blue', lungs2: 'green', stomach: 'yellow', stomach2: 'red', gut: 'green' };
export const shapeOf = id => id.replace('2', '');
const PAINT = { red: SHAPES.heart.color, blue: SHAPES.lungs.color, yellow: SHAPES.stomach.color, green: SHAPES.gut.color };
export const PALETTE = [{}, { red: 'blue', blue: 'green', green: 'yellow', yellow: 'red' }, { red: 'green', blue: 'yellow', yellow: 'blue', green: 'red' }, { red: 'yellow', blue: 'red', yellow: 'green', green: 'blue' }];
export const colorName = (id, tint = 0) => PALETTE[tint][COLORS[id]] || COLORS[id], colorOf = (id, tint = 0) => PAINT[colorName(id, tint)];

// パーツの ある 場所（形は floor3.js の SPOTS）。at＝どの パーツが どこに あるか、board＝黒板に 書く じゅん番（文は T.spots）
export const PLACES = [
  { at: { heart: 'chair', lungs: 'sink', stomach: 'piano', gut: 'shelf' }, board: ['sink', 'chair', 'piano', 'shelf'] },
  { at: { heart: 'teacher', lungs: 'shelf', stomach: 'exit', gut: 'song' }, board: ['exit', 'song', 'shelf', 'teacher'] },
  { at: { heart: 'shelf', lungs: 'piano', stomach: 'locker', gut: 'chair' }, board: ['chair', 'shelf', 'locker', 'piano'] },
  { at: { heart: 'sink', lungs: 'locker', stomach: 'shelf', gut: 'exit' }, board: ['locker', 'exit', 'sink', 'shelf'] }
];

export function createJintai(g, at) {
  const s = g.state, hard = s.is('hard'), tint = hard ? s.nazo.tint : 0, all = hard ? [...PARTS, ...FAKES] : PARTS;
  // fill＝{ あな: 入れた パーツ }。roam＝うしろに 立っている 場所（びっくり演出）
  const v = { placed: new Set(), fill: {}, yaw: at.yaw, wrong: 0, roam: null };
  if (s.is('jintai')) for (const p of PARTS) { v.placed.add(p); v.fill[p] = p; } // もどってきた とき
  let unseen = 0, checking = false;
  const put = (part, slot) => { s.use('part_' + part); v.placed.add(slot); v.fill[slot] = part; g.sound('snap'); };
  const out = slot => { s.give('part_' + v.fill[slot]); v.placed.delete(slot); delete v.fill[slot]; };
  const done = () => { g.closeup.close(); v.yaw = at.yaw; v.roam = null; for (const p of FAKES) s.use('part_' + p); api.happy(() => { s.set('jintai'); g.solved('jintai'); }); };
  const api = {
    happy: end => end(), // ぜんぶ そろった ときの 見せ場（floor3events が 入れる）
    v, isSolved: () => s.is('jintai'),
    hard, all, color: p => colorOf(p, tint), colorName: p => colorName(p, tint), held: () => all.filter(p => s.has('part_' + p)),
    got: p => s.has('part_' + p) || Object.values(v.fill).includes(p),
    // むずかしい：入れた パーツを もう いちど とり出す
    takeOut(slot) { if (!hard || checking || !v.fill[slot]) return false; out(slot); g.sound('drop'); return true; },
    place(part, slot) {
      if (!s.has('part_' + part) || v.placed.has(slot)) return false;
      if (shapeOf(part) !== slot) { g.sound('drop'); return false; }
      put(part, slot); if (v.placed.size < PARTS.length) return true;
      if (PARTS.every(p => v.fill[p] === p)) g.after(1.1, done);
      else { checking = true; g.after(1.3, () => { checking = false; for (const p of PARTS) if (v.fill[p]) out(p); v.wrong++; g.sound('rattle'); }); } // 色が ちがう：ぜんぶ もどってくる
      return true;
    },
    // 見ていない あいだに こっちを 向く（びっくり演出 OFF なら うごかない）
    update(dt) {
      if (!g.options.scare || v.roam || s.is('jintai') || !s.is('chime') || g.closeup.isOpen()) return;
      const p = g.player, dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz);
      if (p.z > -0.2 || p.x > -12 || d < 1.2) { unseen = 0; return; }
      const facing = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d;
      unseen = facing < 0.35 ? unseen + dt : 0;
      const want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw));
      if (unseen > 1.2 && Math.abs(turn) > 0.35) { v.yaw = want; unseen = 0; g.sound('rattle', { pan: 0 }); }
    }
  };
  return api;
}

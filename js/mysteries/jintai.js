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

export function createJintai(g, at) {
  const s = g.state, v = { placed: new Set(), yaw: at.yaw };
  let unseen = 0;
  return {
    v, isSolved: () => s.is('jintai'),
    held: () => PARTS.filter(p => s.has('part_' + p)),
    place(part, slot) {
      if (!s.has('part_' + part) || v.placed.has(slot)) return false;
      if (part !== slot) { g.sound('drop'); return false; }
      s.use('part_' + part); v.placed.add(part); s.set('placed_' + part); g.sound('snap');
      if (v.placed.size === PARTS.length) g.after(1.1, () => { g.closeup.close(); v.yaw = at.yaw; s.set('jintai'); g.solved('jintai'); });
      return true;
    },
    // 見ていない あいだに こっちを 向く（びっくり演出 OFF なら うごかない）
    update(dt) {
      if (!g.options.scare || s.is('jintai') || !s.is('chime') || g.closeup.isOpen()) return;
      const p = g.player, dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz);
      if (p.z > -0.2 || p.x > -12 || d < 1.2) { unseen = 0; return; }
      const facing = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d;
      unseen = facing < 0.35 ? unseen + dt : 0;
      const want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw));
      if (unseen > 1.2 && Math.abs(turn) > 0.35) { v.yaw = want; unseen = 0; g.sound('rattle', { pan: 0 }); }
    }
  };
}

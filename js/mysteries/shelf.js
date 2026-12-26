// 七不思議 その4「ひとりでに ならぶ 本だな」。なぞなぞの 答えの 本を じゅんに おす。はじめの 字を つなぐと「たすけて」。
// 4つめの なぞなぞは にじんで 読めない（はじめの 字が「た・す・け・？」だと 気づけば わかる）。
export const ORDER = ['tanuki', 'suika', 'kemuri', 'tebukuro'];
export const BOOKS = [['neko', '#4b3a55'], ['kemuri', '#5d5f63'], ['sakana', '#2f5262'], ['tanuki', '#7a4f2c'], ['ringo', '#7c2f2b'], ['tebukuro', '#38513a'], ['kaze', '#8a7a4a'], ['suika', '#2f5a40']];
// むずかしい：カードの 行が ばらばら。かりた 日の じゅんに ならべなおす（T.cardHard の 日づけ と この じゅん番が 同じ）
export const CARD_HARD = ['kemuri', 'tebukuro', 'tanuki', 'suika'];
export const LOST = ['tanuki', 'tebukuro']; // ゆかに おちている 2さつ

export function createShelf(g) {
  const s = g.state, v = { pulled: [], wrong: 0, orb: 0 };
  const inPlace = id => !LOST.includes(id) || s.is('back_' + id);
  return {
    v, hard: s.is('hard'), inPlace, isSolved: () => s.is('shelf'), hasCard: () => s.has('card'), missing: () => LOST.filter(id => !inPlace(id)).length,
    // 持っている 本を たなに もどす。もどした 数
    putBack() { let n = 0; for (const id of LOST) if (s.use('book_' + id)) { s.set('back_' + id); n++; } return n; },
    pull(id) {
      if (s.is('shelf') || v.pulled.length === ORDER.length || v.pulled.includes(id) || !inPlace(id)) return;
      if (ORDER[v.pulled.length] !== id) { v.pulled = []; v.wrong++; g.sound('drop'); return; }
      v.pulled.push(id); g.sound('snap');
      if (v.pulled.length === ORDER.length) g.after(1.6, () => { g.closeup.close(); s.set('shelf'); g.solved('shelf'); });
    },
    update(dt) { if (v.orb > 0 && (v.orb = Math.max(0, v.orb - dt / 6)) === 0) s.set('freed'); }
  };
}

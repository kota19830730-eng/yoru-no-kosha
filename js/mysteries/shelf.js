// 七不思議 その4「ひとりでに ならぶ 本だな」。なぞなぞの 答えの 本を じゅんに おす。はじめの 字を つなぐと、おばけの ことばに なる。
// 4つめの なぞなぞは にじんで 読めない（「た・す・け・？」のように、ことばから わかる）。ことばは 夜ごとに かわる。
const COLOR = { neko: '#4b3a55', kemuri: '#5d5f63', sakana: '#2f5262', tanuki: '#7a4f2c', ringo: '#7c2f2b', tebukuro: '#38513a', kaze: '#8a7a4a', suika: '#2f5a40', mikan: '#a8642c', tsuki: '#39415f', daruma: '#8a2f2a', shirokuma: '#8d9496', yoru: '#2b2f45', koori: '#5b7f8c', koma: '#75623a' };
// row＝たなの ならび、order＝おす じゅん番、lost＝ゆかに おちている 2さつ、
// card＝むずかしい の カードの 行（ばらばら。かりた 日の じゅんに ならべなおすと order に なる。日づけは T.cardDays）
// 気をつける：読めない 4つめを ほかの 字に しても ことばに なる 本（だしてね・ここだけ など）は たなに おかない
export const SHELVES = [
  { row: ['neko', 'kemuri', 'sakana', 'tanuki', 'ringo', 'tebukuro', 'kaze', 'suika'], order: ['tanuki', 'suika', 'kemuri', 'tebukuro'], lost: ['tanuki', 'tebukuro'], card: ['kemuri', 'tebukuro', 'tanuki', 'suika'] },
  { row: ['sakana', 'tebukuro', 'neko', 'mikan', 'suika', 'kemuri', 'ringo', 'tsuki'], order: ['mikan', 'tsuki', 'kemuri', 'tebukuro'], lost: ['tsuki', 'kemuri'], card: ['tsuki', 'mikan', 'tebukuro', 'kemuri'] },
  { row: ['yoru', 'kaze', 'shirokuma', 'ringo', 'daruma', 'suika', 'tebukuro', 'sakana'], order: ['daruma', 'shirokuma', 'tebukuro', 'yoru'], lost: ['daruma', 'yoru'], card: ['yoru', 'daruma', 'tebukuro', 'shirokuma'] },
  { row: ['daruma', 'suika', 'koma', 'tsuki', 'yoru', 'ringo', 'koori', 'sakana'], order: ['koori', 'koma', 'daruma', 'yoru'], lost: ['koma', 'daruma'], card: ['daruma', 'koori', 'koma', 'yoru'] }
].map(q => ({ ...q, books: q.row.map(id => [id, COLOR[id]]) }));
export const LOST_BOOKS = [...new Set(SHELVES.flatMap(q => q.lost))];

export function createShelf(g) {
  const s = g.state, set = SHELVES[s.nazo.shelf], { order: ORDER, lost: LOST } = set, v = { pulled: [], wrong: 0, orb: 0, fly: false, bye: false }; // fly＝本が とんでいる、bye＝とび去る
  const inPlace = id => !LOST.includes(id) || s.is('back_' + id);
  return {
    v, set, no: s.nazo.shelf, hard: s.is('hard'), inPlace, isSolved: () => s.is('shelf'), hasCard: () => s.has('card'), missing: () => LOST.filter(id => !inPlace(id)).length,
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

// おばけ図かん：会った おばけと、見た びっくり。1回 遊びおわっても、始めから やりなおしても のこる（この 端末の 中だけ）。
import { loadZukan, storeZukan } from './save.js';

// 旗の どれかが 立ったら「会った」
export const MET = {
  piano: ['girl', 'piano'], jintai: ['sawJintai', 'behind', 'jintai'], kaidan: ['kaidan'], shelf: ['freed'],
  lady: ['sawLady', 'portrait'], kinjiro: ['metKinjiro'], watcher: ['patrol'], statue: ['sawStatue', 'statue'],
  yotsuba: ['eighth']
};
// わけ（ほんとうは…）が 分かる 旗。会った おばけ だけ 書きかわる
export const KNOW = { piano: 'piano', jintai: 'jintai', kaidan: 'kaidan', shelf: 'shelf', lady: 'portrait', kinjiro: 'kinjiro', watcher: 'friends', statue: 'friends', yotsuba: 'eighth' };
// おねがいを かなえた（しおりを 作った）：なかよし の はんこ。knew は 1＝わけを 知った・2＝なかよし
export const FRIEND = { piano: 'ok_girl', jintai: 'ok_jin', shelf: 'ok_hon', lady: 'ok_kao', kinjiro: 'ok_ishi', yotsuba: 'shiori' };
// yotsuba＝8つめ。会うまで ページにも 出さない
export const SECRET = 'yotsuba', GHOSTS = Object.keys(MET).filter(id => id !== SECRET), SCARES = ['window', 'ceiling', 'dash', 'dark', 'behind', 'hands', 'ball'];

export function createZukan() {
  const d = loadZukan(), keep = () => storeZukan(d);
  const add = (list, id) => { const first = !list[id]; list[id] = (list[id] || 0) + 1; if (first) d.fresh.push((list === d.met ? 'g_' : 's_') + id); keep(); return first; };
  const zukan = {
    met: id => d.met[id] || 0, seen: id => d.seen[id] || 0, isFresh: key => d.fresh.includes(key),
    ghosts: () => GHOSTS.filter(id => d.met[id]).length, extra: () => d.met[SECRET] ? 1 : 0, page: () => d.met[SECRET] ? [...GHOSTS, SECRET] : GHOSTS, scares: () => SCARES.filter(id => d.seen[id]).length,
    freshIn: page => d.fresh.some(k => k.startsWith(page === 'ghosts' ? 'g_' : 's_')),
    any: () => zukan.ghosts() + zukan.scares() > 0,
    // その ページを 見おわった
    looked(page) { const n = d.fresh.length; d.fresh = d.fresh.filter(k => !k.startsWith(page === 'ghosts' ? 'g_' : 's_')); if (d.fresh.length !== n) keep(); },
    see: id => SCARES.includes(id) && add(d.seen, id),
    // 旗を 見て、こんや はじめて 会った おばけを 書きこむ（zu_ の 旗は 1かい 遊ぶ あいだ のこるので、2ど 数えない）。はじめての おばけが いたら true
    check(state) { let first = false; for (const id of Object.keys(MET)) if (!state.is('zu_' + id) && MET[id].some(f => state.is(f))) { state.set('zu_' + id); first = add(d.met, id) || first; } return first; },
    knows: id => !!d.knew[id], friend: id => d.knew[id] > 1,
    learn(state) { let any = false; for (const id of Object.keys(KNOW)) if (d.met[id] && !d.knew[id] && state.is(KNOW[id])) { d.knew[id] = 1; if (!d.fresh.includes('g_' + id)) d.fresh.push('g_' + id); any = true; } for (const id of Object.keys(FRIEND)) if (d.met[id] && !(d.knew[id] > 1) && state.is(FRIEND[id])) { d.knew[id] = 2; if (!d.fresh.includes('g_' + id)) d.fresh.push('g_' + id); any = true; } if (any) keep(); return any; }
  };
  return zukan;
}

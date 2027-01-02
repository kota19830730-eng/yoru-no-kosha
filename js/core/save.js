// 階の はじめと、階の とちゅう（mid＝とった 物・出てきた 物。game.js の snapshot）を おぼえる。この 端末の 中だけに のこる（どこにも 送らない）。
const KEY = 'yoru-save', listsOf = m => m && Array.isArray(m.gone) && Array.isArray(m.shown) ? m : undefined, midOf = s => listsOf(s.mid);
export function loadSave() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && Array.isArray(s.items) && Array.isArray(s.flags) && ([2, 1].includes(s.floor) || (s.floor === 4 && (listsOf(s.below) || s.flags.includes('rush'))) || [5, 6].includes(s.floor) || (s.floor === 3 && (s.flags.includes('back') || midOf(s)))) ? { ...s, mid: midOf(s) } : null; } catch (e) { return null; } }
// クリアした しるし と「こわさ」の せってい
const CLEAR = 'yoru-clear', SET = 'yoru-set';
export function storeClear() { try { localStorage.removeItem(KEY); localStorage.setItem(CLEAR, '1'); } catch (e) { /* なくても よい */ } }
export function isClear() { try { return localStorage.getItem(CLEAR) === '1'; } catch (e) { return false; } }
// 4階の 子に 会って おわった しるし
const EIGHT = 'yoru-eighth';
export function storeEighth() { try { localStorage.setItem(EIGHT, '1'); } catch (e) { /* なくても よい */ } }
export function isEighth() { try { return localStorage.getItem(EIGHT) === '1'; } catch (e) { return false; } }
// はじまりの 場面を 見た しるし（2回目からは とばせる）
const SEEN = 'yoru-seen';
export function storeSeen() { try { localStorage.setItem(SEEN, '1'); } catch (e) { /* なくても よい */ } }
export function isSeen() { try { return isClear() || localStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
// おばけ図かん。met・seen＝{ 名前: 回数 }、knew＝わけを 知った、fresh＝まだ 見ていない 新しい もの（core/zukan.js）
const ZUKAN = 'yoru-zukan', counts = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, n]) => Number.isInteger(n) && n > 0));
export function loadZukan() { try { const o = JSON.parse(localStorage.getItem(ZUKAN)) || {}; return { met: counts(o.met), seen: counts(o.seen), knew: counts(o.knew), fresh: Array.isArray(o.fresh) ? o.fresh.map(String) : [] }; } catch (e) { return { met: {}, seen: {}, knew: {}, fresh: [] }; } }
export function storeZukan(o) { try { localStorage.setItem(ZUKAN, JSON.stringify(o)); } catch (e) { /* なくても 遊べる */ } }
// まえに 遊んだ とき、階ごとに 出た びっくり（つぎは ちがう ものを 出す）
const ODO = 'yoru-odoroki';
export function loadOdoroki() { try { const o = JSON.parse(localStorage.getItem(ODO)) || {}, r = {}; for (const f of [3, 2, 1]) r[f] = Array.isArray(o[f]) ? o[f] : []; return r; } catch (e) { return {}; } }
export function storeOdoroki(floor, kinds) { try { localStorage.setItem(ODO, JSON.stringify({ ...loadOdoroki(), [floor]: kinds })); } catch (e) { /* なくても よい */ } }
// まえに 遊んだ ときの 謎の 答えの 番ごう（つぎは ちがう 答えに する。mysteries/nazo.js）
const NZ = 'yoru-nazo';
export function loadNazo() { try { const o = JSON.parse(localStorage.getItem(NZ)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
export function storeNazo(o) { try { localStorage.setItem(NZ, JSON.stringify(o)); } catch (e) { /* なくても よい */ } }
export const SETTING = { scare: true, bright: false, speed: 1, sound: true };
export function loadSetting() { try { const s = JSON.parse(localStorage.getItem(SET)); if (!s) return null; const o = { ...SETTING }; for (const k in o) if (typeof s[k] === typeof o[k]) o[k] = s[k]; o.speed = [0, 1, 2].includes(o.speed) ? o.speed : 1; return o; } catch (e) { return null; } }
export function storeSetting(o) { try { localStorage.setItem(SET, JSON.stringify(o)); } catch (e) { /* そのときだけ */ } }
export function storeSave(floor, carry) { try { localStorage.setItem(KEY, JSON.stringify({ floor, ...carry })); } catch (e) { /* ためられなくても あそべる */ } }
// れんしゅうで おぼえた こと
export function loadKnown() { try { const a = JSON.parse(localStorage.getItem('yoru-renshu')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
export function storeKnown(list) { try { localStorage.setItem('yoru-renshu', JSON.stringify(list)); } catch (e) { /* のこせなくても 遊べる */ } }

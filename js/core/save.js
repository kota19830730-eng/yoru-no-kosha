// 階の はじめと、階の とちゅう（mid＝とった 物・出てきた 物。game.js の snapshot）を おぼえる。この 端末の 中だけに のこる（どこにも 送らない）。
const KEY = 'yoru-save', midOf = s => s.mid && Array.isArray(s.mid.gone) && Array.isArray(s.mid.shown) ? s.mid : undefined;
export function loadSave() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && Array.isArray(s.items) && Array.isArray(s.flags) && ([2, 1].includes(s.floor) || (s.floor === 3 && (s.flags.includes('back') || midOf(s)))) ? { ...s, mid: midOf(s) } : null; } catch (e) { return null; } }
// クリアした しるし と「こわさ」の せってい
const CLEAR = 'yoru-clear', SET = 'yoru-set';
export function storeClear() { try { localStorage.removeItem(KEY); localStorage.setItem(CLEAR, '1'); } catch (e) { /* なくても よい */ } }
export function isClear() { try { return localStorage.getItem(CLEAR) === '1'; } catch (e) { return false; } }
// はじまりの 場面を 見た しるし（2回目からは とばせる）
const SEEN = 'yoru-seen';
export function storeSeen() { try { localStorage.setItem(SEEN, '1'); } catch (e) { /* なくても よい */ } }
export function isSeen() { try { return isClear() || localStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
// まえに 遊んだ とき、階ごとに 出た びっくり（つぎは ちがう ものを 出す）
const ODO = 'yoru-odoroki';
export function loadOdoroki() { try { const o = JSON.parse(localStorage.getItem(ODO)) || {}, r = {}; for (const f of [3, 2, 1]) r[f] = Array.isArray(o[f]) ? o[f] : []; return r; } catch (e) { return {}; } }
export function storeOdoroki(floor, kinds) { try { localStorage.setItem(ODO, JSON.stringify({ ...loadOdoroki(), [floor]: kinds })); } catch (e) { /* なくても よい */ } }
export const SETTING = { scare: true, bright: false, speed: 1, sound: true };
export function loadSetting() { try { const s = JSON.parse(localStorage.getItem(SET)); if (!s) return null; const o = { ...SETTING }; for (const k in o) if (typeof s[k] === typeof o[k]) o[k] = s[k]; o.speed = [0, 1, 2].includes(o.speed) ? o.speed : 1; return o; } catch (e) { return null; } }
export function storeSetting(o) { try { localStorage.setItem(SET, JSON.stringify(o)); } catch (e) { /* そのときだけ */ } }
export function storeSave(floor, carry) { try { localStorage.setItem(KEY, JSON.stringify({ floor, ...carry })); } catch (e) { /* ためられなくても あそべる */ } }

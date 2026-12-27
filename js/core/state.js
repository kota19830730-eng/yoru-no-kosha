// 持ち物と「できごとの 旗」。Three.js にも 画面にも 頼らない。
// nazo＝この 夜の 謎の 答えの 番ごう（mysteries/nazo.js）
// carry＝前の 階から もってきた { items, flags }
import { nazoOf } from '../mysteries/nazo.js';
export function createState(onItems = () => {}, carry = {}) {
  const items = [...(carry.items || [])], flags = new Set(carry.flags || []), caught = { kinjiro: 0, other: 0, ...carry.caught }; // caught＝つかまった 回数（さいごの 称号に つかう）
  return {
    items, flags, caught, nazo: nazoOf(flags),
    carry: () => ({ items: [...items], flags: [...flags], caught: { ...caught } }),
    give(id) { if (!items.includes(id)) { items.push(id); onItems(items); } },
    use(id) { const i = items.indexOf(id); if (i < 0) return false; items.splice(i, 1); onItems(items); return true; },
    has: id => items.includes(id),
    set: f => { flags.add(f); },
    is: f => flags.has(f)
  };
}

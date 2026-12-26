// 持ち物と「できごとの 旗」。Three.js にも 画面にも 頼らない。
// carry＝前の 階から もってきた { items, flags }
export function createState(onItems = () => {}, carry = {}) {
  const items = [...(carry.items || [])], flags = new Set(carry.flags || []);
  return {
    items, flags,
    carry: () => ({ items: [...items], flags: [...flags] }),
    give(id) { if (!items.includes(id)) { items.push(id); onItems(items); } },
    use(id) { const i = items.indexOf(id); if (i < 0) return false; items.splice(i, 1); onItems(items); return true; },
    has: id => items.includes(id),
    set: f => { flags.add(f); },
    is: f => flags.has(f)
  };
}

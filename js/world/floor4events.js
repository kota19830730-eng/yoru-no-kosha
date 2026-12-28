// ないはずの 4階で 起きること。すすみぐあいは ぜんぶ 旗なので、3階と 行き来しても のこる。
import { T } from '../text/ja.js';
import { heightOf4 } from './floor4.js';
import { createYotsuba, createWagon, FUDA } from '../mysteries/yotsuba.js';
import { createNerves } from '../mysteries/nerves.js';
import { rushEvents } from '../mysteries/nobori.js';
import { noteOf } from '../core/note.js';

export function floor4Events(g, data) {
  if (g.state.is('rush')) return rushEvents(g, data); // 2周目の おわり：もどって きた 4階
  const s = g.state; let going = false;
  const yotsuba = createYotsuba(g, data), wagon = createWagon(g, data, () => s.is('in4') && !s.is('called') && !g.dim);
  const nerves = createNerves(g, () => wagon.v.mode === 'warn' ? 0.35 : wagon.v.mode ? Math.max(0.35, Math.min(1, 1 - Math.abs(wagon.v.x - g.player.x) / 11)) : 0, () => !wagon.v.mode && !yotsuba.v.show);
  const down = () => { if (going) return; going = true; g.veilOver(() => g.leave(3)); }; g.leaveTo3 = down;
  for (const id of ['B1', 'B2']) if (s.is('called') && g.doors[id]) g.doors[id].lock = null;
  return {
    mysteries: { yotsuba, wagon }, height: heightOf4, canSave: () => !going && !yotsuba.v.show && !s.is('eighth'),
    start() { if (s.is('in4')) return; g.after(1, () => g.say(T.floor4Intro, () => s.set('in4'))); },
    inspect(t) {
      if (t.door) { if (t.door[0] === 'B') yotsuba.knock(t.door); else g.toggleDoor(t.door); }
      else if (t.fu) yotsuba.find(t); else if (t.id === 'lonely') yotsuba.desk();
      else if (t.id === 'mirror') g.say(T.look4.mirror); else g.say(T.look4[t.id] || T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', noteOf(s, 3)); else g.say(T.items[id].look); },
    solved() {},
    goal: () => !s.is('in4') || yotsuba.v.show ? '' : s.is('called') ? 'desk8' : yotsuba.all() ? 'name8' : !s.is('sawDoor8') && !FUDA.some(yotsuba.got) ? 'door8' : 'fuda8',
    update(dt) { nerves.update(dt); wagon.update(dt); yotsuba.update(dt); if (g.player.x > 28.1) down(); }
  };
}

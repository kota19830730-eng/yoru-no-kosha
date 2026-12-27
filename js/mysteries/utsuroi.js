// 目を はなすと 変わる 学校。いちど ちゃんと 見た 物が、見えない あいだに そっと 変わる。音も ことばも 出さない（自分で 気づく）。
// なにが 変わるかは 階ごとに くじ。「びっくり なし」では 変わらない。見せ方は world/utsuroi.js（首ぞうは props2.js）。
// at＝変わる 物の 場所（ぜんぶが 目に 入らない ときだけ 変わる）。room＝その 物が ある 部屋の x（なければ ろうか）
import { CFG } from '../config.js';
import { isFree } from '../core/collision.js';
import { facing } from './frights.js';

function listOf(floor, data) { return raw(floor, data).map(q => ({ ...q, id: floor + '_' + q.id })); } // きろくは 階を またぐので、名前に 階を つける
function raw(floor, data) {
  const posters = data.decals.map((d, i) => ({ d, i })).filter(q => q.d.kind === 'poster').map(({ d, i }) => ({ id: 'poster' + i, kind: 'poster', decal: i, at: [[d.at[0], d.at[2]]] }));
  const chairs = (id, x0, x1) => { const index = data.chairs.map((c, i) => i).filter(i => data.chairs[i].x > x0 && data.chairs[i].x < x1); return { id, kind: 'chairs', index, at: index.map(i => [data.chairs[i].x, data.chairs[i].z]), room: [x0, x1] }; };
  const door = id => { const c = data.doors.find(d => d.id === id).closed; return { id: 'door' + id, kind: 'door', door: id, at: [[(c[0] + c[2]) / 2, 0]] }; };
  if (floor === 3) return [...posters, chairs('chairsA', 2, 10), chairs('chairsB', 14, 22), chairs('chairsM', -9, -1), { id: 'paper', kind: 'paper', decal: data.decals.findLastIndex(d => d.kind === 'paper'), at: [[9.8, -2.4]], room: [2, 10] }, door('A1'), door('M1'), door('R1')];
  if (floor === 2) return [...posters, { id: 'busts', kind: 'busts', at: data.busts.map(b => [b[0], b[2]]), room: [2, 10] }, door('P1'), door('L1')];
  return posters; // 1階の とびらは さわらない（きんじろうから にげる 道だから）
}

// calm()＝いま 変えて よいか
export function createUtsuroi(g, floor, data, calm = () => true) {
  const K = CFG.utsuroi, s = g.state, p = g.player, all = listOf(floor, data).filter(q => q.at.length), v = { done: {} };
  // done[id]＝変わった しるし（to＝そのとき きみが いた 所。いすや 首ぞうは そっちを 向く）。とびら いがいは きろくにも のこる
  const mark = (q, to) => { v.done[q.id] = { q, to }; };
  const gate = q => { const c = data.doors.find(d => d.id === q.door).closed; return [(c[0] + c[2]) / 2, 1]; };
  for (const q of all) if (s.is('ut_' + q.id)) mark(q, q.room ? [(q.room[0] + q.room[1]) / 2, 1.5] : [p.x, p.z]);
  const luck = all.map(q => [g.random(), q]).sort((a, b) => a[0] - b[0]).map(l => l[1]);
  // しゅるいが かたよらない ように、同じ しゅるいは 2つまで
  const cards = g.options.vary === false ? [] : luck.filter(q => !v.done[q.id]).filter((q, i, l) => l.slice(0, i).filter(o => o.kind === q.kind).length < 2).slice(0, Math.max(0, K.times[floor] - Object.keys(v.done).length)).map(q => ({ q, seen: 0, away: 0 }));
  let wait = 0;
  const inside = q => q.room ? p.z < -0.1 && p.x > q.room[0] && p.x < q.room[1] : p.z > 0;
  function change(q) {
    if (q.kind === 'door') {
      const d = g.doors[q.door]; if (d.moving) return false;
      if (d.open) { if (!isFree(p.x, p.z, CFG.player.radius + 0.4, [d.closed])) return false; g.shutNow(q.door); } else d.t = K.ajar; // 開けた はずが しまっている／しめた はずが すこし 開いている
    } else s.set('ut_' + q.id);
    mark(q, [p.x, p.z]); return true;
  }
  return { v, cards, all, change, gate,
    // 変わった 物を しらべた ときの ことばの 名前（なければ ''）
    moved(t) { const x = (t.b[0] + t.b[3]) / 2, z = (t.b[2] + t.b[5]) / 2; for (const { q } of Object.values(v.done)) { if (q.kind === 'poster' && t.id.startsWith('poster') && Math.abs(q.at[0][0] - x) < 0.4) return 'poster'; if (q.kind === 'paper' && t.id === 'papers') return 'papers'; if (q.kind === 'busts' && t.id === 'bust') return 'bust'; if (q.kind === 'chairs' && ['chair', 'songchair', 'desk'].includes(t.id) && z < 0 && x > q.room[0] && x < q.room[1]) return t.id; } return ''; },
    update(dt) {
      if (!g.options.scare || g.busy() || !cards.length) return; wait -= dt;
      for (const c of cards) {
        const near = c.q.at.map(a => facing(p, ...a));
        if (inside(c.q) && near.some(n => n.far < K.see && n.dot > 0.85)) c.seen += dt;
        c.away = near.every(n => n.dot < K.hidden || n.far > 16) ? c.away + dt : 0;
        if (c.seen < K.look || c.away < K.away || wait > 0 || g.hiding || g.dim || !calm()) continue;
        if (change(c.q)) { wait = K.gap; cards.splice(cards.indexOf(c), 1); return; }
      }
    }
  };
}

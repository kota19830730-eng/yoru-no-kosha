// 見ている物を さがす。箱 [x0,y0,z0,x1,y1,z1] と 視線の 交わりだけで 決める（Three.js に頼らない）。
export function rayBox(o, d, b, pad = 0) {
  let near = 0, far = Infinity;
  for (let i = 0; i < 3; i++) {
    const lo = b[i] - pad, hi = b[i + 3] + pad;
    if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo || o[i] > hi) return Infinity; continue; }
    let a = (lo - o[i]) / d[i], c = (hi - o[i]) / d[i];
    if (a > c) [a, c] = [c, a];
    near = Math.max(near, a); far = Math.min(far, c);
    if (near > far) return Infinity;
  }
  return near;
}

// things: { id, b, pad }。pad＝拾う物など、少し はずれても 当たりにする ゆとり
export function pick(o, d, things, walls, reach) {
  let wall = Infinity;
  for (const w of walls) wall = Math.min(wall, rayBox(o, d, w));
  // 1回目は きっちり、だめなら 2回目は ゆるく（子どもの 指でも ねらえるように）
  for (const soft of [0, 0.16]) {
    let best = null, bt = Math.min(reach, wall + 0.06);
    for (const t of things) {
      if (t.gone || t.hidden) continue;
      const k = rayBox(o, d, t.b, Math.max(soft, t.pad || 0));
      if (k < bt) { bt = k; best = t; }
    }
    if (best) return best;
  }
  return null;
}

export const direction = (yaw, pitch) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];

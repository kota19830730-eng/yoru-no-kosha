// 当たり判定。プレイヤー＝円、壁や家具＝上から見た長方形 [x0, z0, x1, z1]。Three.js に頼らない。
function pushOut(p, r, b) {
  const nx = Math.max(b[0], Math.min(p.x, b[2])), nz = Math.max(b[1], Math.min(p.z, b[3]));
  const dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 > 1e-12) {
    const d = Math.sqrt(d2), k = (r - d) / d;
    p.x += dx * k; p.z += dz * k;
    return true;
  }
  // 中心が 長方形の中：いちばん近い辺から 出す
  const L = p.x - b[0], R = b[2] - p.x, N = p.z - b[1], S = b[3] - p.z, m = Math.min(L, R, N, S);
  if (m === L) p.x = b[0] - r; else if (m === R) p.x = b[2] + r; else if (m === N) p.z = b[1] - r; else p.z = b[3] + r;
  return true;
}

export function resolve(p, r, boxes) {
  for (let i = 0; i < 4; i++) {
    let hit = false;
    for (const b of boxes) if (pushOut(p, r, b)) hit = true;
    if (!hit) break;
  }
  return p;
}

export function isFree(x, z, r, boxes) {
  for (const b of boxes) {
    const dx = x - Math.max(b[0], Math.min(x, b[2])), dz = z - Math.max(b[1], Math.min(z, b[3]));
    if (dx * dx + dz * dz < r * r - 1e-6) return false;
  }
  return true;
}

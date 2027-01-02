// 階の データを 作る 道具（壁・まど・とびら・しらべる物）。どの階も これで 作る。Three.js に頼らない。
export const H = 3, TH = 0.075; // 天井の高さ・壁の厚さの半分
export const C = {
  frame: 0x8d949e, wood: 0x9a6b42, woodDark: 0x6e4a2e, door: 0xa87a4c, white: 0xffffff, cream: 0xd9d2bd,
  steel: 0x9aa3ad, steelDark: 0x7b848f, red: 0xc23a30, curtain: 0xc9c2a6, lamp: 0xb9bec6, stone: 0xa9aeb2, black: 0x1b1b21, lab: 0x2b3138
};

// かくれられる ロッカーの 大きさ（北の かべに つける）
export const LOCKER = { w: 0.62, h: 1.86, z0: TH, z1: 0.56 };

export function createKit() {
  const boxes = [], colliders = [], glass = [], decals = [], desks = [], chairs = [], patches = [], jars = [], doors = [], things = [];
  // しらべられる物。b＝箱、more＝{ item, door, pad }
  const thing = (id, b, more = {}) => things.push({ id, b, ...more });
  const box = (m, x0, y0, z0, x1, y1, z1, c = C.white, solid = false) => {
    boxes.push({ m, b: [x0, y0, z0, x1, y1, z1], c });
    if (solid) colliders.push([x0, z0, x1, z1]);
  };
  // 形は kagu.js が 作る 家具の「かたまり」。ぶつかる はんいと、光の 計算（tools/hikari.js）だけに つかう
  const kagu = [], lump = (x0, y0, z0, x1, y1, z1, c = C.wood, solid = false) => { boxes.push({ m: 'plain', b: [x0, y0, z0, x1, y1, z1], c, off: 1 }); if (solid) colliders.push([x0, z0, x1, z1]); };
  // dir 'x'＝x 方向に のびる壁（z = at）、'z'＝z 方向に のびる壁（x = at）
  const along = (dir, at, t, a, b, y0, y1, m, c, solid) => dir === 'x'
    ? box(m, a, y0, at - t, b, y1, at + t, c, solid) : box(m, at - t, y0, a, at + t, y1, b, c, solid);

  function wall(dir, at, from, to, holes = []) {
    let p = from;
    for (const h of [...holes].sort((l, r) => l.a - r.a)) {
      if (h.a > p) along(dir, at, TH, p, h.a, 0, H, 'wall', C.white, true);
      if (h.y0 > 0) along(dir, at, TH, h.a, h.b, 0, h.y0, 'wall', C.white, true);
      along(dir, at, TH, h.a, h.b, h.y1, H, 'wall');
      if (h.y0 > 0) windowIn(dir, at, h); else doorFrame(dir, at, h);
      p = h.b;
    }
    if (to > p) along(dir, at, TH, p, to, 0, H, 'wall', C.white, true);
  }
  function windowIn(dir, at, h) {
    const f = 0.05, t = 0.05, mid = (h.a + h.b) / 2;
    along(dir, at, TH + 0.04, h.a, h.b, h.y0, h.y0 + 0.04, 'plain', C.frame);
    along(dir, at, t, h.a, h.b, h.y1 - f, h.y1, 'plain', C.frame);
    along(dir, at, t, h.a, h.a + f, h.y0, h.y1, 'plain', C.frame);
    along(dir, at, t, h.b - f, h.b, h.y0, h.y1, 'plain', C.frame);
    along(dir, at, t * 0.7, mid - f / 2, mid + f / 2, h.y0, h.y1, 'plain', C.frame);
    for (const [p, q, o] of [[h.a + f, mid - f / 2, 0.016], [mid + f / 2, h.b - f, -0.016]]) { const e = 0.032, d = 0.014; for (const [u, v] of [[p, p + e], [q - e, q]]) along(dir, at + o, d, u, v, h.y0 + 0.04, h.y1 - f, 'plain', C.steel); for (const [u, v] of [[h.y0 + 0.04, h.y0 + 0.04 + e], [h.y1 - f - e, h.y1 - f]]) along(dir, at + o, d, p + e, q - e, u, v, 'plain', C.steel); } // ガラス戸の わく
    glass.push(dir === 'x' ? [h.a, h.y0, at - 0.004, h.b, h.y1, at + 0.004] : [at - 0.004, h.y0, h.a, at + 0.004, h.y1, h.b]);
  }
  function doorFrame(dir, at, h) { // 内がわへ 少し 出す（かべの 切り口と 同じ 面に すると、ちらちらする）
    along(dir, at, TH + 0.02, h.a - 0.05, h.a + 0.012, 0, h.y1 + 0.05, 'plain', C.woodDark);
    along(dir, at, TH + 0.02, h.b - 0.012, h.b + 0.05, 0, h.y1 + 0.05, 'plain', C.woodDark);
    along(dir, at, TH + 0.02, h.a, h.b, h.y1 - 0.04, h.y1 + 0.05, 'plain', C.woodDark);
  }
  // 引き戸（廊下がわ）。lock＝かぎの 種類（floor3events の LOCK）。parts は しまっている 位置。開くと slide だけ 横へ うごく
  function slideDoor(id, a, b, slide, lock) {
    const z0 = TH + 0.022, z1 = z0 + 0.035, parts = [];
    const add = (x0, y0, z, x1, y1, zz, c) => parts.push({ b: [x0, y0, z, x1, y1, zz], c });
    const zm = (z0 + z1) / 2, e = 0.13; // わく・ガラス・下の 板（おくに ひっこむ）
    for (const [p, q] of [[a, a + e], [b - e, b]]) add(p, 0.02, z0, q, 2.0, z1, C.door); for (const [p, q] of [[0.02, 0.2], [0.93, 1.1], [1.84, 2.0]]) add(a + e, p, z0, b - e, q, z1, C.door);
    add(a + e, 0.2, zm - 0.008, b - e, 0.93, zm + 0.008, C.wood); for (let k = 1; k < 4; k++) { const x = a + e + (b - a - 2 * e) * k / 4; add(x - 0.007, 0.2, zm - 0.012, x + 0.007, 0.93, zm + 0.012, C.woodDark); }
    add(a + e, 1.1, zm - 0.004, b - e, 1.84, zm + 0.004, 0x2a3448); add((a + b) / 2 - 0.011, 1.1, zm - 0.012, (a + b) / 2 + 0.011, 1.84, zm + 0.012, C.door); add(a + e, 1.46, zm - 0.012, b - e, 1.482, zm + 0.012, C.door);
    const hx = slide > 0 ? a + 0.07 : b - 0.12; // ひき手
    add(hx, 0.85, z1, hx + 0.05, 1.08, z1 + 0.006, 0x3b2a1c); add(hx, 0.85, z0 - 0.006, hx + 0.05, 1.08, z0, 0x3b2a1c);
    doors.push({ id, axis: 'x', leaves: [{ parts, slide }], lock, closed: [a, -TH, b, z1] });
    // 開いている あいだは、よせた とびらを しらべて しめる
    thing('door', [a, 0, -TH, b, 2.02, z1], { door: id, slide });
  }


  // まん中から 左右に 開く とびら（x = at の 壁）。dir＝あく 部屋の 向き（+1 / -1）
  function doubleDoor(id, at, dir, lock, more = {}) {
    const leaf = (a, b, slide) => {
      const n = at + dir * (TH + 0.022), f = n + dir * 0.035, e = slide < 0 ? b : a, s = Math.sign(slide) * 0.02, parts = [], put = (x0, y0, z0, x1, y1, z1, c) => parts.push({ b: [Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1)], c });
      const m = (n + f) / 2, w = 0.11; for (const [p, q] of [[a, a + w], [b - w, b]]) put(n, 0.02, p, f, 2.03, q, C.door); for (const [p, q] of [[0.02, 0.2], [0.95, 1.12], [1.84, 2.03]]) put(n, p, a + w, f, q, b - w, C.door);
      put(m - 0.008, 0.2, a + w, m + 0.008, 0.95, b - w, C.wood); put(m - 0.012, 0.2, (a + b) / 2 - 0.007, m + 0.012, 0.95, (a + b) / 2 + 0.007, C.woodDark); put(m - 0.004, 1.12, a + w, m + 0.004, 1.84, b - w, 0x2a3448); put(m - 0.012, 1.47, a + w, m + 0.012, 1.492, b - w, C.door);
      for (const [p, q] of [[f, f + dir * 0.004], [n - dir * 0.004, n]]) put(p, 0.02, e, q, 2.03, e + s, C.woodDark);
      thing('door', [Math.min(at - dir * TH, f), 0, a, Math.max(at - dir * TH, f), 2.05, b], { door: id, slide }); return { parts, slide };
    };
    doors.push({ id, axis: 'z', leaves: [leaf(0.8, 1.5, -0.68), leaf(1.5, 2.2, 0.68)], lock, closed: [at - TH - 0.06, 0.8, at + TH + 0.06, 2.2], ...more });
  }
  // xs＝まん中の x。かえす 値を data.hides に 入れる
  function lockers(...xs) { for (const x of xs) { const a = x - LOCKER.w / 2, b = x + LOCKER.w / 2; colliders.push([a, 0, b, LOCKER.z1]); thing('hide', [a, 0, 0.01, b, LOCKER.h, LOCKER.z1 + 0.02], { at: x }); } return xs; }
  return { kagu, lump, lockers, boxes, colliders, glass, decals, desks, chairs, patches, jars, doors, things, thing, box, wall, slideDoor, doubleDoor };
}

// 2周目の おわり「4階が 消える 夜」の 場所 2つ。yard＝校庭から 見上げる（6番）、climb＝上への 階だん（5番）。Three.js に 頼らない。
import { C } from './kit.js';

const base = { glass: [[0, -9, 0, 0.01, -8.99, 0.01]], decals: [], desks: [], chairs: [], jars: [], doors: [], things: [], seals: [], hides: [], patches: [{ x0: 0, x1: 0.01, z0: 0, z1: 0.01, skew: 0, power: 0 }] };

// ---- 校庭：北に 校舎。立って 見上げるだけ
export const YARD = { x: 12.6, z: 15.5, wall: 0, mid: 12, wide: 30, high: 3.5, panes: 8 };
export const yard = () => ({ ...base, things: [], doors: [], boxes: [], colliders: [], start: { x: YARD.x, z: YARD.z, yaw: -0.03, pitch: 0.24 }, lamp: { x: 12.6, y: 1.9, z: 14.9, color: 0xffd9a8, power: 11, distance: 11 }, bounds: [0, 8, 1, 9] });

// ---- 階だん：西（-x）へ のぼる。miss だん目が ない
export const NOBORI = { n: 9, run: 0.34, rise: 0.2, miss: 3, z0: 0.35, z1: 2.65, mid: 1.5, far: -6.2, top: 5 };
export const heightOf5 = x => x > 0 ? 0 : Math.min(NOBORI.n, Math.floor(-x / NOBORI.run) + 1) * NOBORI.rise;
export function climb() {
  const S = NOBORI, boxes = [], colliders = [], W = S.n * S.run, H = S.n * S.rise, box = (m, x0, y0, z0, x1, y1, z1, c = C.white) => boxes.push({ m, b: [x0, y0, z0, x1, y1, z1], c }), wall = (x0, z0, x1, z1, y1) => { box('wall', x0, -1.5, z0, x1, y1, z1); colliders.push([x0, z0, x1, z1]); };
  box('hall', 0, -0.1, -0.7, 6, 0, 3.7); box('ceil', 0, 3.4, -0.9, 6, 3.5, 3.9); box('hall', S.far, H - 0.2, S.z0, -W, H, S.z1);
  for (let i = 0; i < S.n; i++) { if (i === S.miss) continue; const x = -i * S.run, y = (i + 1) * S.rise; box('hall', x - S.run, i > S.miss ? -1.4 : 0, S.z0, x, y, S.z1); box('plain', x - 0.04, y, S.z0, x + 0.004, y + 0.005, S.z1, 0x20262a); }
  { const x = -S.miss * S.run; box('plain', x - S.run, -1.5, S.z0, x, -1.4, S.z1, 0x050608); }
  wall(S.far, S.z0 - 0.15, 0, S.z0, S.top); wall(S.far, S.z1, 0, S.z1 + 0.15, S.top); wall(0, -0.9, 0.15, S.z0, S.top); wall(0, S.z1, 0.15, 3.9, S.top); wall(0, -0.9, 6, -0.7, 3.4); wall(0, 3.7, 6, 3.9, 3.4); wall(6, -0.9, 6.15, 3.9, 3.4); wall(S.far - 0.15, S.z0, S.far, S.z1, S.top);
  return { ...base, things: [], doors: [], boxes, colliders, start: { x: 5, z: S.mid, yaw: Math.PI / 2 }, lamp: { x: -4.9, y: 3.2, z: S.mid, color: 0xffc070, power: 8, distance: 7 }, bounds: [0, -0.7, 6, 3.7] };
}

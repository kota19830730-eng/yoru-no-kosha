// きんじろうの 本の ページ：むずかしい 字が びっしり。左から 右へ めくれる（だんどりは mysteries/yomu.js）
import * as THREE from 'three';
import { YOMU } from '../mysteries/yomu.js';

// 読めそうで 読めない 古い 字（ほんとうの 字では ない）
function letters(seed) {
  const c = document.createElement('canvas'); c.width = 300; c.height = 390; const g = c.getContext('2d'); let n = seed * 7919 + 1; const r = (a, b) => { n = (n * 16807) % 2147483647; return a + n / 2147483647 * (b - a); };
  g.fillStyle = '#b8ae90'; g.fillRect(0, 0, 300, 390); g.fillStyle = 'rgba(84,62,34,.13)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r(0, 300), r(0, 390), r(8, 46), r(8, 34), r(0, 3), 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,54,36,.45)'; g.lineWidth = 1.5; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(24 + i * 42, 22); g.lineTo(24 + i * 42 + r(-1, 1), 368); g.stroke(); }
  g.strokeStyle = '#2a2118'; g.lineCap = 'round';
  for (let col = 0; col < 6; col++) for (let row = 0; row < 9; row++) {
    if (row > 6 && r(0, 1) < 0.35) break; const x = 45 + col * 42 + r(-2, 2), y = 44 + row * 38, w = 13; g.lineWidth = r(2.2, 3.4);
    const line = (a, b, d, e) => { g.beginPath(); g.moveTo(x + a + r(-1, 1), y + b + r(-1, 1)); g.quadraticCurveTo(x + (a + d) / 2 + r(-2, 2), y + (b + e) / 2 + r(-2, 2), x + d, y + e); g.stroke(); };
    for (let i = 0, m = 2 + r(0, 3) | 0; i < m; i++) { const h = -13 + i * 26 / m, q = r(6, w); line(-q, h, q, h - 1.5); } line(r(-5, 5), -15, r(-5, 5), 12); if (r(0, 1) < 0.6) line(-2, 1, -w, 14); if (r(0, 1) < 0.6) line(2, 1, w, 14); if (r(0, 1) < 0.4) { line(-w, -9, -w, 9); line(w, -9, w, 9); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function yomuView(game, keep, body) {
  const yomu = game.mysteries.yomu, geo = keep(new THREE.PlaneGeometry(0.108, 0.142)), mats = [1, 2, 3].map(i => keep(new THREE.MeshLambertMaterial({ map: keep(letters(i)), side: THREE.DoubleSide })));
  const all = new THREE.Group(); all.position.set(0, 0.925, 0.268); all.rotation.x = -0.8; all.visible = false; body.add(all);
  const leaf = (mat, lift) => { const a = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.position.set(0.057, 0, lift); a.add(m); all.add(a); return a; };
  const right = leaf(mats[0], 0.0085), left = new THREE.Mesh(geo, mats[1]), turn = leaf(mats[2], 0.012); right.rotation.y = -0.26; { const a = new THREE.Group(); left.position.set(-0.057, 0, 0.0085); a.rotation.y = 0.26; a.add(left); all.add(a); }
  return () => {
    const { t, flips, waking } = yomu.v; all.visible = t >= 0 && (!waking || yomu.v.kind === 'doze'); if (!all.visible) return;
    const q = flips.map(f => (t - f) / YOMU.flip).find(u => u >= 0 && u <= 1); turn.visible = q !== undefined; if (turn.visible) { const u = q * q * (3 - 2 * q); turn.rotation.y = -(Math.PI - 0.26) + u * (Math.PI - 0.52); }
    const n = flips.filter(f => t > f + YOMU.flip * 0.5).length; right.children[0].material = mats[n % 3]; left.material = mats[(n + 1) % 3]; // めくる たびに べつの 字
  };
}

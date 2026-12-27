// ロッカーの 中から：くらい とびらの すき間ごしに ろうかを 見る。
import { rng } from '../world/ink.js';

export function createPeek(el) {
  const w = 1600, h = 1000, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; let drawn = false;
  function draw() {
    const r = rng(17), l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#07090d'); l.addColorStop(0.5, '#10151b'); l.addColorStop(1, '#05070a'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,140,150,.035)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 20 + r() * 120); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(94,62,40,${0.05 + r() * 0.16})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 16, 2 + r() * 10, r() * 3, 0, 7); g.fill(); }
    // すき間 6本。ふちに 外の 光が うすく のる
    for (let i = 0; i < 6; i++) {
      const y = 196 + i * 104, x0 = 330, x1 = 1270, t = 74;
      const s = g.createLinearGradient(0, y - 26, 0, y + t + 30); s.addColorStop(0, 'rgba(120,150,190,0)'); s.addColorStop(0.2, 'rgba(120,150,190,.20)'); s.addColorStop(0.8, 'rgba(150,175,205,.30)'); s.addColorStop(1, 'rgba(120,150,190,0)'); g.fillStyle = s; g.fillRect(x0 - 8, y - 26, x1 - x0 + 16, t + 56);
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.roundRect ? g.roundRect(x0, y, x1 - x0, t, 12) : g.rect(x0, y, x1 - x0, t); g.fill(); g.globalCompositeOperation = 'source-over';
      const d = g.createLinearGradient(0, y, 0, y + 20); d.addColorStop(0, 'rgba(3,5,9,.85)'); d.addColorStop(1, 'rgba(3,5,9,0)'); g.fillStyle = d; g.fillRect(x0, y, x1 - x0, 20);
    }
    el.append(c); drawn = true;
  }
  // hide＝{ t 入ってからの 秒, yaw, pitch }（入って いない ときは null）
  return hide => {
    el.hidden = !hide; if (!hide) return; if (!drawn) draw(); const k = Math.min(1, hide.t / 0.45), b = Math.sin(hide.t * 1.5) * 3;
    c.style.transform = `translate(${(-hide.yaw * 90).toFixed(1)}px, ${(hide.pitch * 90 + b).toFixed(1)}px) scale(1.16)`; el.style.setProperty('--dark', (1 - k).toFixed(3));
  };
}

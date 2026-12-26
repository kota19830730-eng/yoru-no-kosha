// 黒板の 書かれかた。だれが 書いたか わからない 字。大きさは 1408×384 の 中の 場所。
import { write, chalk, rng } from './ink.js';
const w = 1408, h = 384;
const STYLE = {
  // 3年1組：ふつうの れんらく…の さいごの 1行だけ ようすが ちがう
  A(g, d) {
    chalk(g, w, h, c => { write(c, d.text[0], 90, 76, 78, { seed: 3, wild: 0.35, align: 'left' }); d.text.slice(1, 3).forEach((s, i) => write(c, s, 130, 168 + i * 76, 60, { seed: 9 + i, wild: 0.35, align: 'left' })); });
    chalk(g, w, h, c => write(c, d.text[3], 560, 290, 118, { seed: 24, wild: 1, drip: 0.9, align: 'left' }), { seed: 9 });
    chalk(g, w, h, c => { write(c, d.duty[0], w - 110, 78, 46, { seed: 4, wild: 0.3 }); write(c, d.duty[1], w - 110, 150, 58, { seed: 6, wild: 0.3 }); c.strokeStyle = '#eef0e4'; c.lineWidth = 7; c.lineJoin = 'round'; const r = rng(17); c.beginPath(); c.moveTo(w - 190, 226); for (let i = 0; i < 34; i++) c.lineTo(w - 190 + r() * 160, 200 + r() * 54); c.stroke(); }, { seed: 3 });
  },
  B(g, d) { chalk(g, w, h, c => { write(c, d.text[0], 560, 150, 208, { seed: 21, wild: 0.9, drip: 0.9 }); write(c, d.text[1], 1010, 306, 96, { seed: 8, wild: 1, drip: 0.5 }); }, { seed: 12 }); },
  // 同じ ことばを 何回も
  M(g, d) {
    const r = rng(77); chalk(g, w, h, c => { for (let i = 0; i < 26; i++) write(c, d.text[1], 60 + r() * (w - 120), 40 + r() * (h - 80), 34 + r() * 46, { seed: 40 + i, wild: 1 }); }, { seed: 4, alpha: 0.34 });
    chalk(g, w, h, c => write(c, d.text[0], w / 2, 196, Math.min(176, 1290 / d.text[0].length), { seed: 15, wild: 0.9, drip: 0.8 }), { seed: 14 });
  },
  // しょくいん室：まだ 帰っていない 子（名前は 1つ。ぬりつぶされている＝7つめ）
  S(g, d) {
    chalk(g, w, h, c => write(c, d.text[0], 90, 84, 92, { seed: 5, wild: 0.35, align: 'left' }), { seed: 6 });
    chalk(g, w, h, c => { write(c, d.text[1], 704, 250, 170, { seed: 6, wild: 0.6 }); c.strokeStyle = '#eef0e4'; c.lineWidth = 10; c.lineJoin = 'round'; const r = rng(23); c.beginPath(); c.moveTo(500, 250); for (let i = 0; i < 120; i++) c.lineTo(490 + r() * 430, 158 + r() * 190); c.stroke(); }, { seed: 8 });
  },
  R(g, d) {
    if (d.text.length > 5) { // むずかしい：さいごの 1行だけ 大きい
      chalk(g, w, h, c => write(c, d.text[0], 330, 62, 88, { seed: 31, wild: 1, drip: 0.5 }), { seed: 21 });
      chalk(g, w, h, c => d.text.slice(1, 5).forEach((s, i) => write(c, s, i % 2 ? 740 : 70, 156 + (i >> 1) * 70, 54, { seed: 50 + i, wild: 0.55, align: 'left' })), { seed: 22 });
      chalk(g, w, h, c => write(c, d.text[5], w / 2, 318, 100, { seed: 63, wild: 0.9, drip: 0.6 }), { seed: 25 }); return;
    }
    chalk(g, w, h, c => write(c, d.text[0], 400, 82, 120, { seed: 31, wild: 1, drip: 0.6 }), { seed: 21 });
    chalk(g, w, h, c => d.text.slice(1).forEach((s, i) => write(c, s, i % 2 ? 760 : 80, 222 + (i >> 1) * 96, 62, { seed: 50 + i, wild: 0.55, align: 'left' })), { seed: 22 });
  }
};
// 3年1組の ひるま：まだ ふつうの れんらく だけ
STYLE.day = (g, d) => {
  chalk(g, w, h, c => { write(c, d.text[0], 90, 82, 84, { seed: 3, wild: 0.2, align: 'left' }); d.text.slice(1, 3).forEach((s, i) => write(c, s, 130, 186 + i * 92, 72, { seed: 9 + i, wild: 0.2, align: 'left' })); });
  chalk(g, w, h, c => { write(c, d.duty[0], w - 110, 78, 46, { seed: 4, wild: 0.2 }); write(c, d.duty[1], w - 110, 150, 58, { seed: 6, wild: 0.2 }); });
};
export function drawBoard(g, d) {
  g.fillStyle = '#1b3f33'; g.fillRect(0, 0, w, h); const r = rng(33);
  // 消しのこし と 手で こすった あと
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(206,222,208,${0.012 + r() * 0.028})`; g.save(); g.translate(r() * w, r() * h); g.rotate((r() - 0.5) * 0.7); g.fillRect(-160, -14, 200 + r() * 320, 14 + r() * 34); g.restore(); }
  STYLE[d.style](g, d);
}

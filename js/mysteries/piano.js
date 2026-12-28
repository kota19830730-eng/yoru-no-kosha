// 七不思議 その1「ひとりで なる ピアノ」。はじめの 5つの 音だけ くりかえす。つづきを ひいて あげると とける。
// 正解の 判定は ここだけ（画面にも Three.js にも 頼らない）。0＝ド … 7＝高いド。曲は 自作。
export const FIRST = [5, 7, 6, 5, 2];
// つづきは 遊ぶたびに かわる。hidden＝この音だけ がくふの 字が にじんでいる（同じ 高さの 音ぷを さがせば わかる）
// どれも hidden の 音は、FIRST か つづきの 中に 字の 読める ものが ある
export const TUNES = [{ last: [3, 2, 1, 2, 5], hidden: 3 }, { last: [3, 4, 2, 1, 0], hidden: 2 }, { last: [2, 5, 6, 7, 5], hidden: 2 }, { last: [1, 3, 2, 4, 5], hidden: 4 }];
// むずかしい：つづきは 3まいに やぶれている。まえの 紙の さいごの 音と、つぎの 紙の はじめの 音が 同じ（ならべ方は 1つだけ。1まい目は FIRST の さいごの ミから）
// blur＝字が にじんでいる 音。どの 音も、ほかの どこかに 同じ 高さの 字が のこっている
export const SHEETS = ['sheet_c', 'sheet', 'sheet_b'];
export const TORN = [
  [{ notes: [2, 3, 1], blur: [0] }, { notes: [1, 4, 6], blur: [0, 2] }, { notes: [6, 7, 5], blur: [0, 1, 2] }],
  [{ notes: [2, 5, 3], blur: [1] }, { notes: [3, 4, 1], blur: [0] }, { notes: [1, 7, 6], blur: [0, 1, 2] }],
  [{ notes: [2, 4, 7], blur: [0] }, { notes: [7, 5, 1], blur: [0, 1] }, { notes: [1, 3, 5], blur: [0, 2] }],
  [{ notes: [2, 1, 4], blur: [0] }, { notes: [4, 6, 3], blur: [0, 1] }, { notes: [3, 5, 7], blur: [0, 1, 2] }]
];

// 見せ場で きみが 立つ 所（ピアノの ななめ うしろ）
const SEAT = at => ({ x: at.x + 1.75, z: at.z + 2.15, yaw: 0.94, pitch: 0.02 });

export function createPiano(g, at) {
  const s = g.state, hard = s.is('hard'), tune = TUNES[s.nazo.piano], pieces = TORN[s.nazo.piano], goal = hard ? pieces.flatMap(p => p.notes) : tune.last;
  const v = { keys: new Array(8).fill(0), input: [], wrong: 0, ghost: 0, finishing: false, order: [1, 2, 0], play: 0, notes: [], last: false }; // order＝紙の いまの ならび。play＝見せ場で ひいている 子の こさ、notes＝とび出した 音ぷ、last＝さいごの 音まで ひいた
  let queue = [], wait = 2.5;
  const strike = (i, vol, pan = 0) => { v.keys[i] = 1; g.sound('note', { i, vol, pan }); if (g.showing) v.notes.push(i); };
  const missing = () => hard ? SHEETS.filter(id => !s.has(id)).length : 0;
  // きょりと 向きで 音の 大きさ・左右を かえる
  function heard() {
    if (g.closeup.isOpen()) return [0.9, 0];
    const p = g.player, dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz), side = (dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / (d || 1);
    const shut = p.z > 0 && !g.doors.M1.open ? 0.6 : 1;
    return [Math.max(0.12, Math.min(0.9, 3.2 / (d + 1.5))) * shut, side * 0.7];
  }
  const phrase = (seq, gap, from = 0) => seq.forEach((i, n) => queue.push({ sec: from + n * gap, i }));
  function finish() {
    const all = [...FIRST, ...goal]; v.finishing = true; queue = [];
    // 見せ場：ピアノの 前の 子が あらわれて、曲を さいごまで ひく → ふりむいて わらう → ことば
    queue.push({ sec: 0.8, run: () => g.miseba(SEAT(at), () => {
      const from = 1.5, gap = 0.46, end = from + all.length * gap + 0.25; v.play = 0.01; v.notes = []; v.last = false; phrase(all, gap, from);
      [0, 2, 4, 7].forEach((i, n) => queue.push({ sec: end + n * 0.11, i })); // さいごの わ音
      queue.push({ sec: end + 1.1, run: () => { v.last = true; v.ghost = 1; v.play = 0; } }, { sec: end + 4.6, run: () => { v.finishing = false; g.showEnd(); s.set('piano'); g.solved('piano'); } });
    }) });
  }
  return {
    v, hard, missing, tune, pieces, goal, has: n => s.has(SHEETS[n]), isSolved: () => s.is('piano'),
    hit: strike, // 2周目の 合わせて ひく おねがい
    listen() { if (v.finishing) return; queue = []; phrase(FIRST, 0.5, 0.15); wait = 13; },
    swap(a, b) { if (v.finishing) return; [v.order[a], v.order[b]] = [v.order[b], v.order[a]]; g.sound('page'); },
    press(i) {
      if (v.finishing || s.is('piano')) return;
      queue = []; strike(i, 0.9); if (missing()) return; // 紙が たりない あいだは 音が 出るだけ
      // ちがったら はじめから（むずかしいは 長いので、その 紙の はじめから）
      if (goal[v.input.length] !== i) { v.input.length = hard ? v.input.length - v.input.length % 3 : 0; v.wrong++; g.sound('wrong'); return; }
      v.input.push(i); if (v.input.length === goal.length) finish();
    },
    update(dt) {
      for (let i = 0; i < 8; i++) v.keys[i] = Math.max(0, v.keys[i] - dt * 2.4);
      if (v.play > 0) v.play = Math.min(1, v.play + dt / 1.2);
      if (v.ghost > 0) v.ghost = Math.max(0, v.ghost - dt / 7);
      for (const q of queue) q.sec -= dt;
      while (queue.length && queue[0].sec <= 0) { const q = queue.shift(); if (q.run) q.run(); else strike(q.i, ...heard()); }
      if (s.is('back') && !s.is('gave_girl') && !g.closeup.isOpen() && (wait -= dt) < 0) { wait = 11; phrase([2, 1, 0], 0.95); } // さがしものを している
      if (!s.is('chime') || s.is('piano') || v.finishing || g.closeup.isOpen()) return;
      if ((wait -= dt) < 0) { wait = 13; phrase(FIRST, 0.62); }
    }
  };
}

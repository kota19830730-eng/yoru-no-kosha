// 七不思議 その1「ひとりで なる ピアノ」。はじめの 5つの 音だけ くりかえす。つづきを ひいて あげると とける。
// 正解の 判定は ここだけ（画面にも Three.js にも 頼らない）。0＝ド … 7＝高いド。曲は 自作。
export const FIRST = [5, 7, 6, 5, 2], LAST = [3, 2, 1, 2, 5];
export const HIDDEN = 3; // LAST の この音だけ がくふの 字が にじんでいる（同じ 高さの 音ぷを さがせば わかる）

export function createPiano(g, at) {
  const s = g.state, v = { keys: new Array(8).fill(0), input: [], wrong: 0, ghost: 0, finishing: false };
  let queue = [], wait = 2.5;
  const strike = (i, vol, pan = 0) => { v.keys[i] = 1; g.sound('note', { i, vol, pan }); };
  // きょりと 向きで 音の 大きさ・左右を かえる
  function heard() {
    if (g.closeup.isOpen()) return [0.9, 0];
    const p = g.player, dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz), side = (dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / (d || 1);
    const shut = p.z > 0 && !g.doors.M1.open ? 0.6 : 1;
    return [Math.max(0.12, Math.min(0.9, 3.2 / (d + 1.5))) * shut, side * 0.7];
  }
  const phrase = (seq, gap, from = 0) => seq.forEach((i, n) => queue.push({ sec: from + n * gap, i }));
  function finish() {
    v.finishing = true; queue = [];
    phrase([...FIRST, ...LAST], 0.44, 0.9);
    queue.push({ sec: 0.9 + 10 * 0.44 + 1, run: () => { v.finishing = false; g.closeup.close(); v.ghost = 1; s.set('piano'); g.solved('piano'); } });
  }
  return {
    v, isSolved: () => s.is('piano'),
    listen() { if (v.finishing) return; queue = []; phrase(FIRST, 0.5, 0.15); wait = 13; },
    press(i) {
      if (v.finishing || s.is('piano')) return;
      queue = []; strike(i, 0.9);
      if (LAST[v.input.length] !== i) { v.input = []; v.wrong++; g.sound('wrong'); return; }
      v.input.push(i); if (v.input.length === LAST.length) finish();
    },
    update(dt) {
      for (let i = 0; i < 8; i++) v.keys[i] = Math.max(0, v.keys[i] - dt * 2.4);
      if (v.ghost > 0) v.ghost = Math.max(0, v.ghost - dt / 7);
      for (const q of queue) q.sec -= dt;
      while (queue.length && queue[0].sec <= 0) { const q = queue.shift(); if (q.run) q.run(); else strike(q.i, ...heard()); }
      if (!s.is('chime') || s.is('piano') || g.closeup.isOpen()) return;
      if ((wait -= dt) < 0) { wait = 13; phrase(FIRST, 0.62); }
    }
  };
}

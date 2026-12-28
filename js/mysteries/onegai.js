// 2周目だけ：おばけからの おねがい 5つ と、四つ葉さがし。どちらも やらなくても さいごまで 行ける。失敗・時間切れは ない。
// 旗：ask_○ 話を 聞いた → ok_○ かなえた（girl ピアノの 子・jin もけい・hon 本だなの 子・kao 絵の 人たち・ishi きんじろう）
//     cl_4・cl_3・cl_2・cl_1 その 階の 四つ葉を 持っている（4階は よつばが くれる）。4まいで しおりに なる → shiori
import { T } from '../text/ja.js';
import { pan } from './frights.js';

export const ASKS = ['girl', 'jin', 'hon', 'kao', 'ishi'], LEAVES = [4, 3, 2, 1];
export const askDone = s => ASKS.filter(k => s.is('ok_' + k)).length, leafCount = s => LEAVES.filter(n => s.is('cl_' + n)).length;
// 2人で ひく 曲（きみの 4つ → ピアノの 子の 4つ）。0＝ド〜7＝高いド
export const DUET = [{ me: [0, 2, 4, 5], her: [4, 2, 4, 2] }, { me: [3, 5, 7, 5], her: [4, 3, 2, 1] }, { me: [2, 4, 5, 7], her: [5, 4, 1, 0] }];
// もけいの ポーズ（じゅん番）。0 ばんざい・1 ひろげる・2 右を 上げる・3 左を 上げる（右・左は きみから 見て）
export const DANCE = [0, 2, 1, 3, 2, 0];

// 四つ葉を 1まい 手に入れる。4まい そろったら しおりに。もどり値＝足す ことば
export function giveLeaf(g, floor) {
  const s = g.state; s.set('cl_' + floor); const n = leafCount(s);
  if (n < LEAVES.length) { s.give('leaf_' + floor); return [T.leaf.count.replace('#', n)]; }
  for (const f of LEAVES) s.use('leaf_' + f); s.give('shiori'); s.set('shiori'); return T.leaf.all;
}

// parts：その 階の なぞ（piano・at＝ピアノの 場所・seat＝もけいの 前・book＝まいごの 本の 場所）
export function createOnegai(g, floor, parts = {}) {
  const s = g.state, L = T.onegai, on = () => s.is('again'), ok = k => s.is('ok_' + k);
  // mode＝いま 遊んでいる おねがい、pose＝もけいの ポーズ（-1 なし・9 おどる）、smile＝わらった 絵の 数、beat＝おどりの 秒
  const v = { mode: '', pose: -1, smile: ok('kao') ? 5 : 0, beat: 0, orb: false }; let cues = [], cry = 1.5, leafSaid = false;
  const at = (sec, run) => cues.push({ sec, run }), stop = () => { v.mode = ''; v.pose = -1; cues = []; if (parts.piano) parts.piano.v.play = 0; };
  // かなえた：手もとの 絵を とじて、ことばへ
  function done(k, wait = 1.2) {
    stop(); if (parts.piano) parts.piano.v.ghost = 1; g.closeup.close(); g.showEnd(); s.set('ok_' + k); g.sound('solve');
    g.after(wait, () => g.say(L.thanks[k], () => { if (askDone(s) === ASKS.length) g.after(1.5, () => g.whisper(L.all)); }));
  }
  // とちゅうで やめた（かなえた ときは mode が もう 空）
  const leave = () => { if (!v.mode) return; stop(); g.showEnd(); };

  // ---- ピアノの 子：2人で 1曲。turn＝me きみの 番・her あの子の 番・end さいごの わ音
  const duet = { v: { round: 0, at: 0, turn: 'me' }, keys: () => parts.piano.v.keys, next: () => duet.v.turn === 'me' ? DUET[duet.v.round].me[duet.v.at] : -1, leave,
    press(i) {
      const d = duet.v, piano = parts.piano; if (!v.mode || d.turn === 'end') return; piano.hit(i, 0.9); if (i !== duet.next()) return;
      if (i > 1) piano.hit(i - 2, 0.3); // となりで そっと 合わせて くれる
      if (++d.at < 4) return; d.turn = 'her'; d.at = 0;
      DUET[d.round].her.forEach((n, q) => at(0.55 + q * 0.36, () => piano.hit(n, 0.75)));
      at(2.2, () => { if (++d.round < DUET.length) { d.turn = 'me'; return; } d.round--; d.turn = 'end'; [0, 2, 4, 7].forEach((n, q) => at(0.25 + q * 0.13, () => piano.hit(n, 0.8))); at(2.4, () => done('girl', 1.8)); });
    }
  };
  // ---- もけい：同じ ポーズを えらぶ
  const odoru = { v: { at: 0, miss: 0, turn: 'me' }, leave, total: DANCE.length,
    choose(n) {
      const d = odoru.v; if (!v.mode || d.turn !== 'me') return; if (n !== DANCE[d.at]) { d.miss++; g.sound('kata'); return; }
      g.sound('karan', { i: [0, 2, 4, 7, 9, 11][d.at], hop: true }); d.turn = 'wait'; at(0.55, () => {
        if (++d.at < DANCE.length) { v.pose = DANCE[d.at]; d.turn = 'me'; return; }
        d.turn = 'end'; v.pose = 9; v.beat = 0; [0, 2, 4, 7, 4, 7, 9, 7, 11, 9, 7, 11].forEach((i, q) => at(q * 0.27, () => g.sound('karan', { i, hop: q % 2 === 0 }))); at(3.6, () => done('jin'));
      });
    }
  };
  // ---- 絵の 人たち：口を なぞる（なぞれたかは ui/closeup8.js が 数える）→ かべの 絵が じゅんに わらう
  const egao = { v: { done: [] }, leave, order: [0, 1, 2, 3],
    smiled(no) { if (egao.v.done.includes(no)) return; egao.v.done.push(no); g.sound('kira'); },
    finish() {
      if (!v.mode) return; v.mode = 'wall'; g.miseba({ x: 5.15, z: -3.5, yaw: Math.PI / 2, pitch: 0.06 }, () => { for (let i = 0; i < 5; i++) at(1 + i * 0.55 + (i > 3 ? 0.5 : 0), () => { v.smile = i + 1; g.sound(i > 3 ? 'koeFu' : 'kira'); }); at(5.6, () => done('kao', 0.4)); });
    }
  };
  // ---- きんじろう：3まいの ページを お話の じゅんに
  const ehon = { v: { put: [], wrong: 0, right: false }, leave,
    put(n) {
      const d = ehon.v; if (!v.mode || d.right || d.put.includes(n)) return; d.put.push(n); g.sound('page'); if (d.put.length < 3) return;
      if (d.put.join() === '0,1,2') { d.right = true; g.sound('kira'); at(3.2, () => done('ishi')); } else at(0.9, () => { d.put = []; d.wrong++; g.sound('wrong'); });
    }
  };

  const PLAY = {
    girl() { g.miseba({ x: parts.at.x + 1.75, z: parts.at.z + 2.15, yaw: 0.94, pitch: -0.2 }, () => { v.mode = 'girl'; Object.assign(duet.v, { round: 0, at: 0, turn: 'me' }); parts.piano.v.notes = []; parts.piano.v.last = false; parts.piano.v.ghost = 0; parts.piano.v.play = 0.01; g.closeup.open('duet', duet); }); },
    jin() { g.miseba({ ...parts.seat, pitch: -0.2 }, () => { v.mode = 'jin'; Object.assign(odoru.v, { at: 0, miss: 0, turn: 'me' }); v.pose = DANCE[0]; g.closeup.open('odoru', odoru); }); },
    kao() { v.mode = 'kao'; egao.v.done = []; g.closeup.open('egao', egao); },
    ishi() { v.mode = 'ishi'; Object.assign(ehon.v, { put: [], right: false }); g.closeup.open('ehon', ehon); },
    // 本だなの 子：まいごの 本を さがしに 行く
    hon() { if (s.has('maigo')) { s.use('maigo'); done('hon', 0.7); return; } g.show('maigo'); g.whisper(L.search); }
  };
  if (floor === 2 && on() && s.is('ask_hon') && !s.has('maigo') && !ok('hon')) g.show('maigo');
  if (s.is('eighth') && !s.is('cl_4') && !s.is('shiori')) { s.set('cl_4'); s.give('leaf_4'); } // 前の 版の きろくから つづけた とき
  if (s.is('eighth') && !s.is('cl_' + floor)) g.show('yotsu');

  return {
    v, duet, odoru, egao, ehon, ok,
    // その おばけに 話しかけた。おねがいの 話に なったら true
    talk(k) {
      if (!on()) return false; if (ok(k)) { g.say(L.after[k]); return true; }
      if (k === 'hon' && s.has('maigo')) { g.say(L.give, PLAY.hon); return true; }
      const first = !s.is('ask_' + k); s.set('ask_' + k); g.say(first ? L.ask[k] : L.again[k], PLAY[k]); return true;
    },
    // ふしぎが とけて すこし したら、まだ 用が ありそうな ようす
    later(k, sec = 2.5) { if (on() && !ok(k)) g.after(sec, () => { if (!g.busy()) g.whisper(L.still[k]); }); },
    take(t) { if (t.id === 'maigo') { g.take(t); g.say(L.found); return; } g.remove(t.id); g.sound('pickup'); g.say([...T.leaf.found, ...giveLeaf(g, floor)]); },
    update(dt) {
      if (v.pose === 9) v.beat += dt; for (const c of cues) c.sec -= dt; let i; while ((i = cues.findIndex(c => c.sec <= 0)) >= 0) cues.splice(i, 1)[0].run();
      if (floor === 2 && !v.orb && on() && s.is('freed')) { v.orb = true; g.show('honko'); this.later('hon', 3); }
      if (g.busy()) return; const p = g.player;
      // まいごの 本：小さな 音で 知らせる
      if (floor === 2 && s.is('ask_hon') && !ok('hon') && !s.has('maigo') && (cry -= dt) < 0) { cry = 2.8; const far = Math.hypot(parts.book[0] - p.x, parts.book[1] - p.z); if (far < 16) g.sound('kata', { pan: pan(p, ...parts.book), vol: Math.max(0.3, 1.1 - far / 12) }); }
      if (!leafSaid && parts.leaf && s.is('eighth') && !s.is('cl_' + floor) && !s.is('rush') && Math.hypot(parts.leaf[0] - p.x, parts.leaf[1] - p.z) < 4.5) { leafSaid = true; g.sound('kira', { high: true }); g.whisper(T.leaf.near); }
    }
  };
}

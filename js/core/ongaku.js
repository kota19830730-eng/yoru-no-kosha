// 音楽を ながす。曲は oto/kyoku（作り方は tools/oto/kyoku.js）。いちどに 1曲だけ 読み、つぎの 曲に なったら 手ばなす。
import { loadTune } from './oto.js';
// vol 大きさ・rest 終わってから もう1度 ならすまでの 秒（なし＝1回だけ）・every つなぎ目の ない くりかえしの 長さ
const TUNES = { daimei: { vol: 1.5, rest: [3, 4] }, houkago: { vol: 0.9 }, yoru3: { vol: 1.5, rest: [14, 30] }, yoru2: { vol: 1.5, rest: [14, 30] }, yoru1: { vol: 1.5, rest: [10, 24] }, yoru4: { vol: 1.5, rest: [8, 16] }, oware: { vol: 1.15, every: 32 * 60 / 138 }, oware2: { vol: 1.25, every: 32 * 60 / 108 }, atsumari: { vol: 1.2, rest: [3, 5] }, asa: { vol: 1.15, rest: [6, 8] } };
export function createMusic(ctx, to) {
  const bus = ctx.createGain(); bus.connect(to); let now = '', voice = null, asked = 0, duck = 1;
  const stop = (v, sec) => { if (!v) return; v.dead = true; const t = ctx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, sec / 3.5); for (const s of v.list) try { s.stop(t + sec * 1.5); } catch (e) { /* もう 止まっている */ } };
  function start(v, at, skip = 0) { const s = ctx.createBufferSource(); s.buffer = v.buf; s.connect(v.g); s.start(at, skip); v.list = [...v.list.slice(-1), s]; v.next = v.T.every ? at + v.T.every : v.T.rest ? at + v.buf.duration - skip + v.T.rest[0] + Math.random() * (v.T.rest[1] - v.T.rest[0]) : Infinity; }
  return {
    get name() { return now; },
    // name の 曲へ。'' なら しずかに 消す。inn 出てくる 秒・out きえる 秒
    want(name, { inn = 2.5, out = 2.5 } = {}) {
      if (name === now) return; now = name; const id = ++asked; stop(voice, out); voice = null; if (!name) return;
      loadTune(name).then(buf => { if (id !== asked) return; const v = voice = { T: TUNES[name], buf, g: ctx.createGain(), list: [], next: 0 }, t = ctx.currentTime; v.g.connect(bus); v.g.gain.setValueAtTime(0, t); v.g.gain.linearRampToValueAtTime(v.T.vol, t + inn); start(v, t + 0.05); }).catch(() => { /* 曲が なくても 遊べる */ });
    },
    // ほかの 音を 聞かせたい ときは 小さく
    duck(x) { if (Math.abs(x - duck) < 0.02) return; duck = x; bus.gain.setTargetAtTime(x, ctx.currentTime, x < 0.5 ? 0.25 : 1.2); },
    update() { if (voice && ctx.currentTime > voice.next - 0.3) start(voice, Math.max(ctx.currentTime, voice.next)); }
  };
}

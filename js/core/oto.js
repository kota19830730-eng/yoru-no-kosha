// 本物の 録音と 楽器から 作った 音（oto/ の mp3・作り方は tools/oto/）を 読んで おく。読めて いない あいだは、audio.js の 計算の 音で かわりを する。
const BASE = new URL('../../oto/', import.meta.url), R = 44100;
export const lib = {}, level = {};
let started = null;
const decode = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const raw = await r.arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(2, 1, R); return new Promise((a, b) => { const p = c.decodeAudioData(raw, a, b); if (p && p.then) p.then(a, b); }); };
// 効果音を ぜんぶ。はじめの 場面で つかう ものから
const FIRST = ['gaya', 'chime', 'chair0', 'chair1', 'door0', 'utsuLow', 'utsuMid', 'utsuHi', 'utsuBell', 'kodomo0', 'crow', 'chalk'];
export function loadOto() {
  return started ||= (async () => {
    Object.assign(level, await (await fetch(new URL('level.json', BASE))).json()); const names = [...FIRST, ...Object.keys(level).filter(n => !FIRST.includes(n))]; let i = 0;
    const one = async () => { while (i < names.length) { const n = names[i++]; try { lib[n] = await decode(new URL('kouka/' + n + '.mp3', BASE)); } catch (e) { /* この 音だけ 計算の 音で */ } } }; await Promise.all([one(), one(), one()]); return Object.keys(lib).length;
  })().catch(() => { started = null; return 0; });
}
export const loadTune = name => decode(new URL('kyoku/' + name + '.mp3', BASE));

// なにかを たたいた 音：高さ f に あわせて、本物の 木・たいこ・鉄の 録音を えらぶ
const BODY = [[190, 'utsuLow', 90], [1000, 'utsuMid', 261.63], [1950, 'utsuHi', 1046.5], [1e9, 'utsuBell', 1046.5]];
export function struck(ctx, to, t, o) {
  const [, name, base] = BODY.find(q => o.f < q[0]), b = lib[name]; if (!b) return false; const s = ctx.createBufferSource(), g = ctx.createGain(), rate = f => Math.max(0.2, Math.min(5, f / base)), end = t + o.attack + o.decay;
  s.buffer = b; s.playbackRate.setValueAtTime(rate(o.f) * (0.985 + Math.random() * 0.03), t); if (o.to) s.playbackRate.exponentialRampToValueAtTime(rate(o.to > o.f ? o.to : o.f * (o.to / o.f) ** 0.3), t + (o.glide || o.decay)); // 本物の 物は、たたいた あと 高さが あまり 下がらない
  g.gain.setValueAtTime(o.gain * 1.1, t); g.gain.setValueAtTime(o.gain * 1.1, t + o.decay * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, end + o.decay * 0.5); s.connect(g); g.connect(to); s.start(t); s.stop(end + o.decay * 0.5 + 0.02); return true;
}
// 録音を 1回 ならす
export function take(k, t, name, { vol = 1, pan = 0, rate = 1, echo = 0 } = {}) {
  const s = k.ctx.createBufferSource(), o = k.out(vol * level[name] / 0.83, pan, echo); s.buffer = lib[name]; s.playbackRate.value = rate; s.connect(o); s.start(t); return s;
}
// くりかえす 音（がやがや・うなり・虫）
export function loop(ctx, name, to) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = lib[name]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(to); s.start(0, Math.random() * lib[name].duration); return { s, g }; }

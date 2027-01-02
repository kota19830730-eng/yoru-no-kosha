// 本物の 楽器の 録音（VSCO 2 Community Edition・CC0）を、楽譜の とおりに ならす。
const fs = require('fs'), path = require('path'), { R, load, pitch, speed, fade, filt, loud, gain, both, rnd } = require('./lib.js');
const SRC = process.env.OTO_SRC; if (!SRC) { console.log('OTO_SRC に 録音の フォルダを（とり方は toru.js）'); process.exit(1); }
const V = path.join(SRC, 'vsco'), N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
// up＝名前より なん半音 高い 音か（この 楽器集は オクターブの 数え方が 1つ ちがう）
const KITS = {
  harp: ['Strings/Harp', /wav$/, 0], cello: ['Strings/Cello Section/susvib', /_1\.wav$/, 12], celloTrem: ['Strings/Cello Section/trem', /wav$/, 12], celloPizz: ['Strings/Cello Section/pizzT', /wav$/, 12], celloSpic: ['Strings/Cello Section/spic', /wav$/, 12],
  violin: ['Strings/Violin Section/susVib', /wav$/, 12], violinTrem: ['Strings/Violin Section/Trem', /wav$/, 12], viola: ['Strings/Viola Section/susvib', /wav$/, 12], bass: ['Strings/Solo Contrabass/SusNV', /wav$/, 12], glock: ['Percussion/Glock', /wav$/, 12], marimba: ['Percussion/Marimba', /wav$/, 12], flute: ['Woodwinds/Flute/susvib', /_1\.wav$/, 12]
};
const cache = {};
function kit(name) {
  if (cache[name]) return cache[name]; let list;
  if (name === 'piano1' || name === 'piano2') { const d = path.join(V, 'Keys/Upright Piano'); list = fs.readdirSync(d).filter(f => f.startsWith('Player_dyn' + name[5] + '_')).map(f => ({ f: path.join(d, f), midi: 21 + 2 * +/_(\d+)\.wav/.exec(f)[1] })); }
  else { const [d, re, up] = KITS[name], dir = path.join(V, d); list = fs.readdirSync(dir).filter(f => re.test(f)).map(f => { const m = /_([A-G]#?)(\d)[_.]/.exec(f); return { f: path.join(dir, f), midi: N[m[1]] + 12 * (+m[2] + 1) + up }; }); }
  return cache[name] = list;
}
// 1つの 録音：大きさを そろえ、高さの ずれを 直す
function sample(q) {
  if (q.s) return q; const s = load(q.f, { trim: true }), head = both(s, x => x.slice(0, R)), p = pitch(s), off = p.sure > 0.85 ? 12 * Math.log2(p.hz / 440) + 69 - q.midi : 0, err = off - 12 * Math.round(off / 12); q.tune = Math.abs(err) < 0.4 ? err : 0; q.s = gain(s, 0.1 / (loud(head) || 1)); return q;
}
const made = {};
// name の 楽器で midi の 高さを sec 秒（ひいて のこる 楽器は 長めに）
function note(name, midi, sec, { soft = 0, attack = 0.003, release = 0.3, bright = 0 } = {}) {
  const q = sample(kit(name).reduce((a, b) => Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a)), key = [name, midi, soft, bright].join(); let s = made[key] ||= (() => { let x = speed(q.s, 2 ** ((midi - q.midi - q.tune) / 12)); if (soft) x = filt(x, 'lp', soft, 0.6); if (bright) x = filt(x, 'hs', 2500, 0.7, bright); return x; })();
  const n = Math.min(s[0].length, Math.floor((sec + release) * R)); return fade(both(s, x => x.slice(0, n)), attack, Math.min(release, n / R * 0.9));
}
// 楽譜の 道具。tempo＝1分の 拍、bars＝小節、beats＝1小節の 拍。区切りで すこし ゆっくりに する
function clock({ tempo, beats = 3, bars, slow = [], start = 0.4, sway = 0.04 }) { const t = [start], b = 60 / tempo; for (let i = 0; i < bars * beats; i++) { const bar = Math.floor(i / beats), k = slow.includes(bar + 1) ? 1.1 + 0.16 * (i % beats) / beats * 2 : 1 + sway * Math.sin(bar / 4 * Math.PI * 2 - 1); t.push(t[i] + b * k); } const at = x => { const k = Math.max(0, Math.min(t.length - 2, Math.floor(x))); return t[k] + (t[k + 1] - t[k]) * (x - k); }; return { at, end: t[t.length - 1], beats }; }
const human = (v = 0.011) => rnd(-v, v) + rnd(-v, v) * 0.5;
module.exports = { note, kit, clock, human, SRC };

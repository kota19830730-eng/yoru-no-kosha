// ななふしぎ ノートに 見せる こと。known＝いま 読める 行の 数（7行目は いつも 見える）
export const FLAGS = ['piano', 'jintai', 'kaidan', 'shelf', 'portrait', 'kinjiro', 'seven'];
import { LOST } from '../mysteries/lost.js';
// lost＝わすれものを まだ 返していない 相手（むずかしい）
const lostOf = state => state.is('back') ? LOST.filter(l => !state.is('gave_' + l.who)).map(l => l.who) : [];
export const noteOf = (state, known) => ({ seven: state.is('seven'), eighth: state.is('eighth'), lost: lostOf(state), star: state.is('again'), hint: state.is('hard') && !state.is('out') ? state.askHint : null, done: FLAGS.map(f => state.is(f)), known });

// ななふしぎ ノートに 見せる こと。known＝いま 読める 行の 数（7行目は いつも 見える）
export const FLAGS = ['piano', 'jintai', 'kaidan', 'shelf', 'portrait', 'kinjiro', 'seven'];
export const noteOf = (state, known) => ({ seven: state.is('seven'), star: state.is('again'), hint: state.is('hard') && !state.is('out') ? state.askHint : null, done: FLAGS.map(f => state.is(f)), known });

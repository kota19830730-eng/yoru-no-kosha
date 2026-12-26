// メッセージ。原稿用紙の ますに 1字ずつ 書かれていく。
const COLS = 20, ROWS = 2, SPEED = 26; // 1秒に 26字

export function createMessage(el, { sound, onChange }) {
  let pages = null, page = 0, then = null, cells = [], shown = 0, clock = 0, age = 0;
  const paper = document.createElement('div'), voice = document.createElement('p');
  paper.className = 'paper'; paper.setAttribute('aria-hidden', 'true'); voice.className = 'voice'; voice.setAttribute('aria-live', 'polite');
  el.append(paper, voice);

  function draw() {
    const lines = pages[page].split('\n');
    cells = []; paper.replaceChildren();
    for (let y = 0; y < ROWS; y++) {
      const row = document.createElement('div'); row.className = 'row';
      const text = [...(lines[y] || '')];
      for (let x = 0; x < COLS; x++) {
        const c = document.createElement('i');
        if (text[x] && text[x].trim()) { c.textContent = text[x]; cells.push(c); }
        row.append(c);
      }
      // せまい画面で 半分に おれたとき、空の 半分を 出さない
      if (text.length <= COLS / 2) row.classList.add('short');
      paper.append(row);
    }
    voice.textContent = pages[page].replace(/\s+/g, ' ');
    shown = clock = age = 0; el.classList.remove('full');
  }
  function reveal(n) { while (shown < n && shown < cells.length) cells[shown++].classList.add('on'); if (shown >= cells.length) el.classList.add('full'); }

  return {
    isOpen: () => !!pages,
    open(p, done) { pages = p; page = 0; then = done || null; draw(); el.hidden = false; onChange(true); sound('page'); },
    advance() {
      if (!pages || age < 0.18) return; // うっかり 2回 押しても とばない
      if (shown < cells.length) { reveal(cells.length); return; }
      if (++page < pages.length) { draw(); sound('page'); return; }
      const f = then; pages = then = null; el.hidden = true; onChange(false); if (f) f();
    },
    update(dt) {
      if (!pages) return;
      age += dt; clock += dt;
      const n = Math.floor(clock * SPEED);
      if (n > shown && shown < cells.length) { if (shown % 2 === 0) sound('blip'); reveal(n); }
    }
  };
}

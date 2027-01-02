// キー・マウス・タッチを「移動」と「視点」の 同じ形に まとめる。
import { CFG } from '../config.js';

const KEYS = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};

export function createInput(el, stickEl, { onUnlock, onAction, onTap, onItem }) {
  const held = new Set(), knob = stickEl.firstElementChild;
  let active = false, modal = false, // modal＝手もとの 絵を 見ている あいだ（マウスの 矢じるしを 出す）
    frozen = false, // frozen＝メッセージを 読んでいる あいだ
    lookX = 0, lookY = 0;
  let stick = null, swipe = null, drag = null; // それぞれ 使っている指（ポインター）
  const axis = { x: 0, y: 0 };
  // ちょんと おしただけ（なぞっていない）か
  const start = e => ({ id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: e.timeStamp, far: false });
  const track = (p, e) => { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 12) p.far = true; };
  const isTap = (p, e) => !p.far && e.timeStamp - p.at < 350; // さわった 時刻で はかる（画面が ひっかかっても タップが 消えない）

  const locked = () => document.pointerLockElement === el;

  function endStick() { stick = null; axis.x = axis.y = 0; stickEl.hidden = true; }
  function clear() { held.clear(); endStick(); swipe = drag = null; lookX = lookY = 0; }

  function lock() {
    if (!el.requestPointerLock || locked() || modal) return;
    // Esc の すぐあとなどは ことわられる。そのときは ドラッグで 見回せる
    try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ドラッグで動かす */ }
  }

  // e.code を使う（日本語入力が ON でも 動くように）
  addEventListener('keydown', e => {
    if (!active || modal || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['KeyE', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); if (!e.repeat) onAction(); return; }
    if (/^Digit[1-9]$/.test(e.code)) { onItem(+e.code[5] - 1); return; }
    if (!KEYS[e.code]) return;
    held.add(e.code); e.preventDefault();
  });
  addEventListener('keyup', e => held.delete(e.code));
  addEventListener('blur', clear);

  document.addEventListener('pointerlockchange', () => {
    if (locked()) { if (!active || modal) document.exitPointerLock(); } else if (active && !modal) onUnlock();
  });
  document.addEventListener('mousemove', e => {
    if (!active || frozen || !locked()) return;
    // ブラウザが まれに 出す とびはねた値は すてる
    if (Math.abs(e.movementX) > CFG.look.spike || Math.abs(e.movementY) > CFG.look.spike) return;
    lookX += e.movementX * CFG.look.mouse; lookY += e.movementY * CFG.look.mouse;
  });

  el.addEventListener('pointerdown', e => {
    if (!active || modal) return;
    e.preventDefault();
    if (e.pointerType === 'mouse') {
      if (e.button) return;
      if (locked() || frozen) { lock(); onAction(); return; }
      drag = start(e); lock(); return;
    }
    if (frozen) { onAction(); return; }
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* なくても 動く */ }
    if (e.clientX < el.clientWidth / 2 && !stick) {
      stick = start(e);
      stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px';
      knob.style.transform = '';
    } else if (!swipe) swipe = start(e);
  });
  el.addEventListener('pointermove', e => {
    if (!active) return;
    if (stick && e.pointerId === stick.id) {
      track(stick, e); if (stick.far) stickEl.hidden = false;
      const R = CFG.stick.radius;
      let dx = (e.clientX - stick.x) / R, dy = (e.clientY - stick.y) / R;
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      knob.style.transform = `translate(${dx * R}px, ${dy * R}px)`;
      const ok = len > CFG.stick.dead;
      axis.x = ok ? dx : 0; axis.y = ok ? -dy : 0;
      return;
    }
    const s = swipe && e.pointerId === swipe.id ? swipe : drag && e.pointerId === drag.id && !locked() ? drag : null;
    if (!s) return;
    track(s, e);
    lookX += (e.clientX - s.x) * CFG.look.touch; lookY += (e.clientY - s.y) * CFG.look.touch;
    s.x = e.clientX; s.y = e.clientY;
  });
  const up = e => {
    const p = [stick, swipe, drag].find(q => q && q.id === e.pointerId);
    if (p && active && !frozen && e.type === 'pointerup' && isTap(p, e)) onTap(p.x0, p.y0);
    if (stick && e.pointerId === stick.id) endStick();
    if (swipe && e.pointerId === swipe.id) swipe = null;
    if (drag && e.pointerId === drag.id) drag = null;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault()); // iPhone の ひろげる操作

  return {
    setActive(on) { clear(); active = on; if (!on && locked()) document.exitPointerLock(); },
    lock,
    setModal(on) { clear(); modal = on; if (on && locked()) document.exitPointerLock(); },
    setFrozen(on) { clear(); frozen = on; },
    // x＝右、y＝前。長さは 1 まで
    move() {
      let x = axis.x, y = axis.y;
      for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; }
      const len = Math.hypot(x, y);
      return len > 1 ? { x: x / len, y: y / len } : { x, y };
    },
    takeLook() { const r = { x: lookX, y: lookY }; lookX = lookY = 0; return r; }
  };
}

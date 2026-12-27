// ホーム画面に 入れる（インストール）。Android・パソコンの Chrome は ボタン 1つ、ほかは やり方を 紙で 見せる。
// Chrome からの 合図（beforeinstallprompt）は 早く 来るので、index.html が 先に うけとって window.yoruInstall に おく。
import { T } from '../text/ja.js';

export function createInstall(onChange) {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const inside = /Line\/|FBAN|FBAV|Instagram|; wv\)/.test(ua); // LINE などの 中の ブラウザ
  const opened = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches; let done = false;
  // アイコンから 開いた ときは、きろくを かってに けされないように たのんで おく
  if (opened && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  addEventListener('yoru-install', onChange);
  addEventListener('appinstalled', () => { done = true; window.yoruInstall = null; onChange(); });
  return {
    can: () => !opened && !done && (!!window.yoruInstall || ios || android),
    // 出せたら true。出せない ときは ways() を 見せる
    ask() { const e = window.yoruInstall; if (!e) return false; window.yoruInstall = null; e.prompt(); e.userChoice.then(r => { if (r.outcome === 'accepted') done = true; onChange(); }).catch(() => {}); return true; },
    ways: () => inside ? T.installInside : ios ? T.installIos : T.installAndroid
  };
}

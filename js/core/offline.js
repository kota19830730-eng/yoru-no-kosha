// 電波なしで 遊べるように する（ためる 係は sw.js）と、新しい 版への 入れかえ。
// calm()＝いま 読みなおしても じゃまに ならないか（題の 画面で、何も 開いて いない とき）
export function startOffline(calm) {
  // 手もとで 直している ときは 使わない（古い ファイルが 出て こまる）。ためす ときは #sw
  if (!navigator.serviceWorker || !(location.protocol === 'https:' || location.hash.includes('sw'))) return;
  const sw = navigator.serviceWorker; let swapping = false;
  const swap = w => { if (!w || !sw.controller || !calm()) return; swapping = true; w.postMessage('skip'); }; // 遊んでいる とちゅうなら、つぎに 開いた とき
  sw.addEventListener('controllerchange', () => { if (swapping && calm()) location.reload(); });
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    swap(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') swap(w); }); });
    if (reg.active) reg.active.postMessage('fill');
  }).catch(() => { /* ためられなくても 遊べる */ });
}

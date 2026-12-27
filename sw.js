// 電波が なくても 遊べるように、ファイルを 端末に ためておく。
// VERSION と FILES は node tools/pack.js が 書きこむ（手で 直さない）。直した ものを 公開する 前に かならず 動かす。
const VERSION = 'b5d9dedd59';
const FILES = ["./","css/style.css","img/icon-180.png","img/icon-192.png","img/icon-512.png","img/zukan/ball.jpg","img/zukan/behind.jpg","img/zukan/ceiling.jpg","img/zukan/dark.jpg","img/zukan/dash.jpg","img/zukan/hands.jpg","img/zukan/jintai.jpg","img/zukan/kaidan.jpg","img/zukan/kinjiro.jpg","img/zukan/lady.jpg","img/zukan/piano.jpg","img/zukan/shelf.jpg","img/zukan/statue.jpg","img/zukan/watcher.jpg","img/zukan/window.jpg","img/zukan/yotsuba.jpg","index.html","js/config.js","js/core/audio.js","js/core/collision.js","js/core/game.js","js/core/input.js","js/core/interact.js","js/core/koe.js","js/core/movie.js","js/core/note.js","js/core/offline.js","js/core/player.js","js/core/save.js","js/core/state.js","js/core/zukan.js","js/main.js","js/mysteries/frights.js","js/mysteries/jintai.js","js/mysteries/kaidan.js","js/mysteries/kasane.js","js/mysteries/keybox.js","js/mysteries/kimi.js","js/mysteries/kinjiro.js","js/mysteries/lost.js","js/mysteries/nazo.js","js/mysteries/nerves.js","js/mysteries/odoroki.js","js/mysteries/piano.js","js/mysteries/portraits.js","js/mysteries/shelf.js","js/mysteries/utsuroi.js","js/mysteries/yotsuba.js","js/text/ja.js","js/ui/closeup.js","js/ui/closeup2.js","js/ui/closeup3.js","js/ui/closeup4.js","js/ui/closeup5.js","js/ui/closeup6.js","js/ui/ending.js","js/ui/install.js","js/ui/items.js","js/ui/message.js","js/ui/peek.js","js/ui/title.js","js/ui/titleArt.js","js/ui/zukan.js","js/world/boards.js","js/world/builder.js","js/world/cast.js","js/world/clay.js","js/world/crowd.js","js/world/dust.js","js/world/figures.js","js/world/floor1.js","js/world/floor1events.js","js/world/floor2.js","js/world/floor2events.js","js/world/floor3.js","js/world/floor3events.js","js/world/floor4.js","js/world/floor4events.js","js/world/frights.js","js/world/glyphs.js","js/world/hideview.js","js/world/ink.js","js/world/kid.js","js/world/kit.js","js/world/lights.js","js/world/mirrorview.js","js/world/miseba.js","js/world/nigeru.js","js/world/odoroki.js","js/world/outside.js","js/world/papers1.js","js/world/portrait.js","js/world/props1.js","js/world/props2.js","js/world/props3.js","js/world/props4.js","js/world/pupils.js","js/world/seals.js","js/world/shapes.js","js/world/stage.js","js/world/textures.js","js/world/utsuroi.js","js/world/wavearm.js","manifest.webmanifest","vendor/three/three.core.js","vendor/three/three.module.js"];
const NAME = 'yoru-' + VERSION;
// 途中まで 新しい・途中から 古い、に ならないように、ぜんぶ そろってから 入れかえる
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
// ほかの アプリ（同じ 住所に いる）の ためた ものは けさない
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('yoru-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'skip') self.skipWaiting();
  // ほかの アプリに けされて いたら 入れなおす
  if (e.data === 'fill') e.waitUntil(caches.open(NAME).then(async c => { if ((await c.keys()).length < FILES.length) await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); }).catch(() => {}));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

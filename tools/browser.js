// Chrome を うらで 動かす 道具（shot.js と play.js が 使う）
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const { create } = require('./serve.js'), wait = ms => new Promise(r => setTimeout(r, ms));
async function open({ w, h, touch = false, dpr = 1, page = '#debug' }) {
  const server = create(); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'yoru-'));
  const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const pf = path.join(dir, 'DevToolsActivePort'); for (let i = 0; i < 100 && !fs.existsSync(pf); i++) await wait(100);
  await wait(300);
  const port = fs.readFileSync(pf, 'utf8').split('\n')[0];
  const tab = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(t => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = {}, errors = [];
  ws.addEventListener('message', m => {
    const d = JSON.parse(m.data);
    if (d.id) { const p = pend[d.id]; delete pend[d.id]; return d.error ? p[1](new Error(d.error.message)) : p[0](d.result); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errors.push(d.params.args.map(a => a.value || a.description).join(' '));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text);
  });
  const send = (method, params = {}) => new Promise((a, b) => { pend[++id] = [a, b]; ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: touch });
  if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const run = async s => { const r = await send('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  await send('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/' + page });
  for (let i = 0; i < 100 && !(await run('!!window.__yoru')); i++) await wait(100);
  await wait(500);
  return {
    send, run, errors, wait,
    async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); },
    async close() { send('Browser.close').catch(() => {}); await wait(500); chrome.kill(); server.close(); server.closeAllConnections(); await wait(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* のこっても よい */ } }
  };
}
module.exports = { open };

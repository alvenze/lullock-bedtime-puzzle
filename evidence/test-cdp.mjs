// Lullock local test, run 2x per session: serves game/, drives desktop Chrome over CDP,
// screenshots the 4 ?shot= scenes, plays the real game with a mouse drag (no in-page cheats),
// and fails on any console error or any non-localhost network request.
// Usage: node evidence/test-cdp.mjs   (expects `node serve.ts --port 8080` already running)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const DEBUG_PORT = 9333;
const BASE = 'http://localhost:8080';
const SHOTS = [
  ['1-start.jpg', '?shot=start&seed=1'],
  ['2-settled-one.jpg', '?shot=mid&seed=1'],
  ['3-settled-all.jpg', '?shot=late&seed=1'],
  ['4-breathing.jpg', '?shot=breath&seed=1'],
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const failures = [];
const consoleErrors = [];
const networkUrls = [];
const fail = (message) => failures.push(message);

async function waitForDebug() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
      if (response.ok) return;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('Chrome DevTools did not come up');
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    let id = 0;
    const pending = new Map();
    ws.onopen = () => resolve({
      send(method, params = {}) {
        return new Promise((resolveCall, rejectCall) => {
          const callId = ++id;
          pending.set(callId, { resolveCall, rejectCall });
          ws.send(JSON.stringify({ id: callId, method, params }));
        });
      },
      close() { ws.close(); },
    });
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== undefined && pending.has(message.id)) {
        const { resolveCall, rejectCall } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) rejectCall(new Error(`${message.error.message}`));
        else resolveCall(message.result);
      } else if (message.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(message.params.exceptionDetails?.text ?? JSON.stringify(message.params.exceptionDetails));
      } else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
        consoleErrors.push(message.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      } else if (message.method === 'Network.requestWillBeSent') {
        networkUrls.push(message.params.request.url);
      }
    };
    ws.onerror = reject;
  });
}

async function evaluate(session, expression) {
  const result = await session.send('Runtime.evaluate', { expression, returnByValue: true });
  if (result.exceptionDetails) throw new Error(`evaluate failed: ${JSON.stringify(result.exceptionDetails)}`);
  return result.result.value;
}

async function waitFor(session, expression, label) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await evaluate(session, expression)) return;
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${label}`);
}

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=1280,480',
  `--remote-debugging-port=${DEBUG_PORT}`, 'about:blank',
], { stdio: 'ignore' });

try {
  await waitForDebug();
  const targets = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const session = await connect(page.webSocketDebuggerUrl);
  await session.send('Runtime.enable');
  await session.send('Page.enable');
  await session.send('Network.enable');
  // Force a true 1280x480 viewport: headless Chrome's --window-size is not reliable here
  // (it came up 1280x287, which would also break the screenshots' 480 px short-side rule).
  await session.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 480, deviceScaleFactor: 1, mobile: false });

  // 1. The four screenshot scenes: real renders, __shotReady, saved as JPEG.
  for (const [name, query] of SHOTS) {
    await session.send('Page.navigate', { url: `${BASE}/${query}` });
    await waitFor(session, 'window.__shotReady === true', `${name} ready`);
    const shot = await session.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
    const bytes = Buffer.from(shot.data, 'base64');
    writeFileSync(`screenshots/${name}`, bytes);
    console.log(`${name}: ${bytes.length} bytes`);
    if (bytes.length > 262144) fail(`${name} is ${bytes.length} bytes, over the 256 KiB cap`);
    // JPEG dimensions from the SOF0 marker: long side at most 1280, short side at least 480.
    let offset = 2;
    let dims = null;
    while (offset < bytes.length - 9) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      const length = bytes.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        dims = { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
        break;
      }
      offset += 2 + length;
    }
    console.log(`${name}: ${dims ? `${dims.width}x${dims.height}` : 'dimensions unreadable'}`);
    if (!dims) fail(`${name}: could not read JPEG dimensions`);
    else if (Math.max(dims.width, dims.height) > 1280 || Math.min(dims.width, dims.height) < 480) {
      fail(`${name} is ${dims.width}x${dims.height}, outside the 1280x480 screenshot rule`);
    }
  }

  // 2. Real play: open a fresh session, drag the dial to the Hare's guide, hold, expect a settle.
  await session.send('Page.navigate', { url: `${BASE}/?seed=1` });
  await waitFor(session, 'window.__lullock && window.__lullock.phase === "title"', 'title phase');
  const before = await evaluate(session, '({ phase: window.__lullock.phase, rotation: window.__lullock.rotation, settled: window.__lullock.settled })');
  console.log('before drag:', JSON.stringify(before));
  if (before.phase !== 'title' || before.settled !== 0) fail(`unexpected opening state: ${JSON.stringify(before)}`);

  // The Hare's guide sits at target angle 0.9. Press first: the click starts the session
  // (and shuffles the opening turn), so read the rotation after the press, then turn the dial
  // by the wrapped delta, dragging the pointer around the dial centre (640, 252), radius 150.
  const cx = 640;
  const cy = 252;
  const point = (angle) => ({ x: Math.round(cx + Math.cos(angle) * 150), y: Math.round(cy + Math.sin(angle) * 150) });
  const start = point(0);
  await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: start.x, y: start.y, button: 'left', clickCount: 1 });
  await sleep(300);
  const opened = await evaluate(session, '({ phase: window.__lullock.phase, rotation: window.__lullock.rotation })');
  console.log('after press:', JSON.stringify(opened));
  if (opened.phase !== 'play') fail(`expected play phase after click, got ${opened.phase}`);
  let delta = 0.9 - opened.rotation;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  const steps = 24;
  for (let step = 1; step <= steps; step += 1) {
    const p = point((delta * step) / steps);
    await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, button: 'left' });
    await sleep(50);
  }
  await sleep(1500);
  const after = await evaluate(session, '({ phase: window.__lullock.phase, settled: window.__lullock.settled, dim: window.__lullock.dim, names: window.__lullock.settledNames })');
  console.log('after drag:', JSON.stringify(after));
  if (after.phase !== 'play') fail(`expected play phase after drag, got ${after.phase}`);
  // The three solutions are far apart (0.9, 2.11, -0.89), so this one turn settles the
  // Hare alone; the Lantern and the Boat still wait for their own turns.
  if (after.settled !== 1 || after.names[0] !== 'The Hare') fail(`expected only The Hare settled after dragging to its guide, got ${JSON.stringify(after)}`);
  if (after.dim !== 1) fail(`dim ${after.dim} does not match settled 1`);
  await session.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point(delta).x, y: point(delta).y, button: 'left', clickCount: 1 });

  // 3. Keyboard: a short ArrowLeft nudge turns the ring the other way.
  const rotationBeforeKey = (await evaluate(session, 'window.__lullock.rotation'));
  await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
  await sleep(400);
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
  await sleep(200);
  const rotationAfterKey = await evaluate(session, 'window.__lullock.rotation');
  console.log(`rotation before key: ${rotationBeforeKey}, after: ${rotationAfterKey}`);
  if (!(rotationAfterKey < rotationBeforeKey)) fail('ArrowLeft did not turn the dial left');

  // 4. Console errors and network requests across the whole run.
  if (consoleErrors.length > 0) fail(`console errors: ${consoleErrors.join(' | ')}`);
  const outside = networkUrls.filter((url) => !url.startsWith('http://localhost:8080') && !url.startsWith('data:') && url !== 'about:blank');
  if (outside.length > 0) fail(`non-local requests: ${outside.join(', ')}`);
  console.log(`network requests seen: ${networkUrls.length}, all local: ${outside.length === 0}`);

  session.close();
} finally {
  chrome.kill();
}

if (failures.length > 0) {
  console.error(`\nTEST FAILED (${failures.length}):`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
console.log('\nTEST PASSED: 4 screenshots, drag settles a cluster, arrow key turns, no console errors, no outside requests.');

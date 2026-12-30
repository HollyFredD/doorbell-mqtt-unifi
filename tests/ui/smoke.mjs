import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const webDir = path.join(root, 'web');

const profiles = [
  {
    name: 'welcome_home',
    files: ['image.png', 'Doorbell classique.ogg', 'profile.json'],
    hasImage: true,
    hasSound: true,
    welcome: { enabled: true, file: 'image.png', count: 29, durationMs: 5000, loop: true },
    ringButton: { enabled: true, file: 'Doorbell classique.ogg', repeatTimes: 1, volume: 50 },
  },
  {
    name: 'merry_xmas',
    files: ['image.png', 'freesound_536245.wav', 'profile.json'],
    hasImage: true,
    hasSound: true,
    welcome: { enabled: true, file: 'image.png', count: 60, durationMs: 5600, loop: true },
    ringButton: { enabled: true, file: 'freesound_536245.wav', repeatTimes: 1, volume: 50 },
  },
];

let lastApplied = 'welcome_home';
let syncStatus = { welcome_home: 'identical', merry_xmas: 'different' };
const requests = [];

function setApplied(name) {
  lastApplied = name;
  for (const p of profiles) syncStatus[p.name] = p.name === name ? 'identical' : 'different';
}

const png1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64'
);

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : null);
      } catch {
        resolve(null);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = url.pathname;
  const body = ['POST', 'PUT'].includes(req.method) ? await readBody(req) : null;
  if (route.startsWith('/api/')) requests.push({ method: req.method, path: route, body });

  if (req.method === 'GET' && route === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(webDir, 'index.html')));
  }
  if (req.method === 'GET' && route === '/style.css') {
    res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(webDir, 'style.css')));
  }
  if (req.method === 'GET' && route === '/app.js') {
    res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(webDir, 'app.js')));
  }
  if (req.method === 'GET' && route === '/api/bootstrap') {
    return json(res, 200, {
      app: { version: '1.1.2-test', applyMethod: 'ipc' },
      config: {
        mqtt: { host: 'mqtt', port: 1883, username: 'hass' },
        ssh: { host: '192.168.0.81', port: 22, username: 'ubnt', password_env: 'UNIFI_PROTECT_RECOVERY_CODE' },
        unifi: { apply_method: 'ipc' },
      },
      status: { profileName: lastApplied },
      profiles,
      ringVolume: 50,
      giphyEnabled: true,
      freesoundEnabled: true,
    });
  }
  if (req.method === 'GET' && route === '/api/sync/status') {
    return json(res, 200, {
      supported: true,
      applyMethod: 'ipc',
      profiles: profiles.map((p) => ({ name: p.name, status: syncStatus[p.name] })),
    });
  }
  if (req.method === 'PUT' && route === '/api/config') {
    return json(res, 200, { ok: true });
  }
  let m = route.match(/^\/api\/profiles\/([^/]+)\/(metadata|apply|image|sound)$/);
  if (m) {
    const name = decodeURIComponent(m[1]);
    const action = m[2];
    const p = profiles.find((x) => x.name === name);
    if (!p) return json(res, 404, { error: 'Profil introuvable' });
    if (action === 'image' && req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'image/png' });
      return res.end(png1x1);
    }
    if (action === 'metadata' && req.method === 'PUT') {
      if (body?.welcome) Object.assign(p.welcome, body.welcome);
      if (body?.ringButton) Object.assign(p.ringButton, body.ringButton);
      return json(res, 200, p);
    }
    if (action === 'apply' && req.method === 'POST') {
      setApplied(name);
      return json(res, 200, { ok: true });
    }
  }
  return json(res, 404, { error: 'Not found' });
});

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    chromium.executablePath(),
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error('No Chrome/Chromium binary found; set CHROME_PATH');
  return found;
}

async function waitText(page, selector, expected) {
  await page.waitForFunction(
    ([sel, text]) => document.querySelector(sel)?.textContent?.trim() === text,
    [selector, expected]
  );
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--no-sandbox'],
});

try {
  const context = await browser.newContext({ locale: 'fr-FR' });
  await context.addInitScript(() => {
    try {
      localStorage.setItem('doorbell.profile', 'merry_xmas');
    } catch {}
  });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelector('#boot')?.classList.contains('hide'));

  // 1. Last applied profile wins over stale localStorage.
  assert.equal(await page.inputValue('#profile-select'), 'welcome_home');
  await waitText(page, '#status-text', 'Synchronisé');
  assert.equal(await page.evaluate(() => localStorage.getItem('doorbell.profile')), 'welcome_home');

  // 2. Switching profiles auto-saves the pending edits of the profile being left,
  //    applies the new one and offers a one-click undo.
  await page.locator('#slider-duration').evaluate((el) => {
    el.value = '7.5';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/profiles/merry_xmas/apply') && r.request().method() === 'POST'),
    page.selectOption('#profile-select', 'merry_xmas'),
  ]);
  await page.waitForFunction(() => document.querySelector('#profile-select')?.value === 'merry_xmas');
  await waitText(page, '#status-text', 'Synchronisé');
  const savedWelcome = requests.find(
    (r) => r.method === 'PUT' && r.path === '/api/profiles/welcome_home/metadata'
  );
  assert.equal(savedWelcome?.body?.welcome?.durationMs, 7500);
  assert.equal(lastApplied, 'merry_xmas');

  const appliedToast = page.locator('.toast').filter({ hasText: 'merry_xmas' }).last();
  await appliedToast.waitFor();
  assert.match(await appliedToast.textContent(), /appliqué au carillon/);
  const undo = appliedToast.locator('.toast-action');
  assert.equal(await undo.textContent(), 'Annuler');
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/profiles/welcome_home/apply') && r.request().method() === 'POST'),
    undo.click(),
  ]);
  await page.waitForFunction(() => document.querySelector('#profile-select')?.value === 'welcome_home');
  await waitText(page, '#status-text', 'Synchronisé');
  assert.equal(lastApplied, 'welcome_home');

  // 3. Silent refresh on focus reflects changes made outside the page (e.g. Home Assistant).
  setApplied('merry_xmas');
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/sync/status')),
    page.evaluate(() => window.dispatchEvent(new Event('focus'))),
  ]);
  await waitText(page, '#status-text', 'Non synchronisé');

  // 4. Settings never prefill secrets; blank keeps them, typing sends the new value only.
  await page.click('#btn-settings');
  await page.waitForSelector('#cfg-mqtt-pass');
  assert.equal(await page.inputValue('#cfg-mqtt-pass'), '');
  assert.equal(await page.getAttribute('#cfg-mqtt-pass', 'placeholder'), 'Laisser vide pour conserver');
  await page.fill('#cfg-mqtt-pass', 'new-mqtt-secret');
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/config') && r.request().method() === 'PUT'),
    page.click('#cfg-save'),
  ]);
  let cfgReq = requests.filter((r) => r.method === 'PUT' && r.path === '/api/config').at(-1);
  assert.equal(cfgReq.body.mqtt.password, 'new-mqtt-secret');
  assert.equal(cfgReq.body.ssh.password, undefined);

  await page.click('#btn-settings');
  await page.waitForSelector('#cfg-mqtt-pass');
  assert.equal(await page.inputValue('#cfg-mqtt-pass'), '');
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/config') && r.request().method() === 'PUT'),
    page.click('#cfg-save'),
  ]);
  cfgReq = requests.filter((r) => r.method === 'PUT' && r.path === '/api/config').at(-1);
  assert.equal(cfgReq.body.mqtt.password, undefined);
  assert.equal(cfgReq.body.ssh.password, undefined);

  console.log('UI smoke tests passed');
} finally {
  await browser.close();
  server.close();
}

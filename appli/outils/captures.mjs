#!/usr/bin/env node
// Captures d'écran pour la fiche App Store. Par défaut iPhone 6,3 pouces (1206 × 2622 pixels),
// la taille que demande App Store Connect depuis fin 2026 ; --format=6.9 donne 1320 × 2868.
//
// Pilote Edge ou Chrome sans fenêtre (protocole DevTools, sans dépendance) sur le banc
// d'essai local, qui sert pausecardio.fr avec appli.js glissé dedans comme dans l'appli.
//   node appli/outils/captures.mjs --banc=http://localhost:8130/ --sortie=appli/captures
// Options : --nav=CHEMIN (navigateur), --seule=N (une seule capture).
// Rien n'est envoyé nulle part : les images sont écrites dans le dossier de sortie.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const args = process.argv.slice(2);
const opt = (n, d) => { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : d; };
const BANC = opt('banc', 'http://localhost:8130/');
const SORTIE = opt('sortie', 'appli/captures');
const NAV = opt('nav', ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium', '/usr/bin/google-chrome']
  .find(p => fs.existsSync(p)));
const SEULE = opt('seule', null);
const [LARG, HAUT] = opt('format', '6.3') === '6.9' ? [440, 956] : [402, 874];
const attendre = ms => new Promise(r => setTimeout(r, ms));

// Ce que l'appli native fournit à la page (version, notifications configurées), pour que
// les écrans soient ceux de l'appli et non ceux du banc.
const AVANT = `
  try {
    sessionStorage.setItem('pc-splash', '1');
    localStorage.setItem('pc-appli-avertissement', 'vu');
    localStorage.setItem('pc-appli-suivies', JSON.stringify(['ic']));
    localStorage.setItem('pc-appli-notif', 'oui');
  } catch (e) {}
  // pas de barre de défilement d'ordinateur sur un écran de téléphone
  document.addEventListener('DOMContentLoaded', () => {
    const st = document.createElement('style');
    st.textContent = '* { scrollbar-width: none !important; } ::-webkit-scrollbar { display: none !important; }';
    document.head.appendChild(st);
  });
  window.__pcVersion = '1.0';
  window.__pcPushConfig = true;
  window.Capacitor = { Plugins: { FirebaseMessaging: {
    checkPermissions: () => Promise.resolve({ receive: 'granted' }), getToken: () => Promise.resolve({ token: 'x' }),
    subscribeToTopic: () => Promise.resolve(), unsubscribeFromTopic: () => Promise.resolve(),
    addListener: () => Promise.resolve({ remove() {} }), requestPermissions: () => Promise.resolve({ receive: 'granted' }) } } };
`;

// Chaque écran : thème, puis ce qu'on fait dans la page avant la capture.
const ECRANS = [
  { nom: '1-accueil', theme: 'light', js: `window.scrollTo(0, 0);` },
  { nom: '2-surspecialite', theme: 'light', js: `
      document.querySelector('.pc-pastille-spec[data-spec="rythmo"]').click();
      await pause(300);
      const t = document.querySelector('.pc-pastilles'); window.scrollTo(0, t.getBoundingClientRect().top + scrollY - 12);` },
  { nom: '3-fiche', theme: 'light', js: `
      const c = [...document.querySelectorAll('.pc-carte-fil')].find(b => { const a = document.getElementById(b.dataset.id); return a && a.querySelector('.cle') && a.querySelector('.verdict'); });
      c.click(); await pause(900);` },
  { nom: '4-cette-semaine', theme: 'light', js: `
      document.querySelector('[data-onglet="semaine"]').click(); await pause(700);` },
  { nom: '5-reglages', theme: 'light', js: `
      document.querySelector('[data-onglet="reglages"]').click(); await pause(700);` },
  { nom: '6-sombre', theme: 'dark', js: `
      document.querySelector('.pc-pastille-spec[data-spec="interv"]').click();
      await pause(300);
      const t = document.querySelector('.pc-pastilles'); window.scrollTo(0, t.getBoundingClientRect().top + scrollY - 12);` }
];

async function principal() {
  if (!NAV) throw new Error('navigateur introuvable (--nav=)');
  fs.mkdirSync(SORTIE, { recursive: true });
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-captures-'));
  const port = 9300 + Math.floor(Math.random() * 500);
  const nav = spawn(NAV, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=' + port, '--user-data-dir=' + profil, 'about:blank'], { stdio: 'ignore' });
  try {
    let cibles = null;
    for (let i = 0; i < 40 && !cibles; i++) {
      await attendre(250);
      try { cibles = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch (e) {}
    }
    const page = cibles.find(c => c.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
    let n = 0; const attente = new Map();
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && attente.has(d.id)) { attente.get(d.id)(d); attente.delete(d.id); } };
    const cdp = (method, params = {}) => new Promise((ok, ko) => {
      const id = ++n; attente.set(id, d => d.error ? ko(new Error(method + ' : ' + d.error.message)) : ok(d.result));
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluer = async code => {
      const r = await cdp('Runtime.evaluate', { expression: `(async () => { const pause = ms => new Promise(r => setTimeout(r, ms)); ${code} })()`, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('page : ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      return r.result && r.result.value;
    };

    await cdp('Page.enable');
    await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: LARG, height: HAUT, deviceScaleFactor: 3, mobile: true });
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await cdp('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: AVANT });

    for (const [i, e] of ECRANS.entries()) {
      if (SEULE && String(i + 1) !== SEULE) continue;
      await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: e.theme }] });
      await cdp('Page.navigate', { url: BANC });
      await attendre(3500);
      await evaluer(`document.getElementById('splash') && document.getElementById('splash').remove();`);
      await evaluer(e.js);
      await attendre(700);
      const img = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const f = path.join(SORTIE, e.nom + '.png');
      fs.writeFileSync(f, Buffer.from(img.data, 'base64'));
      console.log('CAPTURE ' + f);
    }
    ws.close();
  } finally {
    nav.kill();
  }
}

principal().catch(e => { console.error('ERREUR ' + e.message); process.exit(1); });

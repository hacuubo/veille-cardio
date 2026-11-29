#!/usr/bin/env node
// Certificats Apple du compte développeur, via l'API App Store Connect.
//
// Pourquoi : chaque fabrication sur un Mac GitHub (machine neuve à chaque fois) demande à
// Apple un nouveau certificat « développement » pour signer l'archive. Apple en limite le
// nombre ; une fois la limite atteinte, la fabrication échoue (29/11/2026). D'où :
//   --lister                      affiche tous les certificats (id, type, nom, expiration)
//   --noter=FICHIER               garde la liste des id existants avant la fabrication
//   --nettoyer-depuis=FICHIER     révoque les certificats DÉVELOPPEMENT créés depuis --noter
//                                 (ceux de cette fabrication seulement ; rien d'autre)
//   --revoquer=ID1,ID2            révoque ces certificats précis (décision de Robin)
//
// Clé : APPSTORE_KEY_ID, APPSTORE_ISSUER_ID, APPSTORE_KEY_P8 (secrets GitHub). Révoquer un
// certificat de développement n'affecte ni les versions déjà envoyées à Apple ni la
// distribution (TestFlight, App Store), signée par un autre certificat géré par Apple.

import crypto from 'node:crypto';
import fs from 'node:fs';

const args = process.argv.slice(2);
const opt = n => { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : null; };
const API = 'https://api.appstoreconnect.apple.com/v1';
const DEV = new Set(['DEVELOPMENT', 'IOS_DEVELOPMENT', 'MAC_APP_DEVELOPMENT']);

function jeton() {
  const { APPSTORE_KEY_ID: kid, APPSTORE_ISSUER_ID: iss, APPSTORE_KEY_P8: cle } = process.env;
  if (!kid || !iss || !cle) throw new Error('clé App Store Connect absente');
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const t = Math.floor(Date.now() / 1000);
  const corps = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: t, exp: t + 1100, aud: 'appstoreconnect-v1' });
  const sig = crypto.sign('sha256', Buffer.from(corps), { key: cle, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return corps + '.' + sig;
}

async function appel(chemin, methode = 'GET') {
  const r = await fetch(API + chemin, { method: methode, headers: { Authorization: 'Bearer ' + jeton() } });
  if (methode === 'DELETE') { if (!r.ok && r.status !== 404) throw new Error('révocation refusée : ' + r.status + ' ' + await r.text()); return null; }
  const j = await r.json();
  if (!r.ok) throw new Error('API ' + r.status + ' : ' + JSON.stringify(j.errors || j));
  return j;
}

async function certificats() {
  const j = await appel('/certificates?limit=200&fields[certificates]=name,displayName,certificateType,platform,expirationDate,serialNumber');
  return j.data.map(c => ({ id: c.id, type: c.attributes.certificateType, nom: c.attributes.displayName || c.attributes.name,
    expire: (c.attributes.expirationDate || '').slice(0, 10) }));
}

async function principal() {
  if (args.includes('--lister')) {
    const l = await certificats();
    console.log(`CERTIFICATS ${l.length}`);
    for (const c of l) console.log(`  ${c.id}  ${c.type.padEnd(22)} expire ${c.expire}  ${c.nom}`);
    return;
  }
  const noter = opt('noter');
  if (noter) { const l = await certificats(); fs.writeFileSync(noter, JSON.stringify(l.map(c => c.id))); console.log(`NOTE ${l.length} certificats avant fabrication`); return; }
  const depuis = opt('nettoyer-depuis');
  if (depuis) {
    if (!fs.existsSync(depuis)) { console.log('RIEN liste « avant » absente : aucun nettoyage'); return; }
    const avant = new Set(JSON.parse(fs.readFileSync(depuis, 'utf8')));
    const nouveaux = (await certificats()).filter(c => !avant.has(c.id) && DEV.has(c.type));
    for (const c of nouveaux) { await appel('/certificates/' + c.id, 'DELETE'); console.log(`REVOQUE ${c.id} ${c.type} ${c.nom} (créé par cette fabrication)`); }
    if (!nouveaux.length) console.log('RIEN aucun certificat de développement créé par cette fabrication');
    return;
  }
  const ids = opt('revoquer');
  if (ids) {
    const l = await certificats();
    for (const id of ids.split(',').map(x => x.trim()).filter(Boolean)) {
      const c = l.find(x => x.id === id);
      if (!c) { console.log(`ABSENT ${id}`); continue; }
      if (!DEV.has(c.type)) { console.log(`REFUSE ${id} ${c.type} : seuls les certificats de développement sont révoqués ici`); continue; }
      await appel('/certificates/' + id, 'DELETE');
      console.log(`REVOQUE ${id} ${c.type} ${c.nom}`);
    }
    return;
  }
  console.log('usage : --lister | --noter=F | --nettoyer-depuis=F | --revoquer=ID,ID');
}

principal().catch(e => { console.error('ERREUR ' + e.message); process.exit(1); });

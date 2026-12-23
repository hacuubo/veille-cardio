#!/usr/bin/env node
// Où en est Pause Cardio sur l'App Store ? Lecture seule, via l'API App Store Connect :
// état de chaque version, envois à la vérification, dernières versions TestFlight.
// N'envoie, ne modifie et ne publie rien.
//
// Clé : APPSTORE_KEY_ID, APPSTORE_ISSUER_ID, APPSTORE_KEY_P8 (secrets GitHub).
// Lancé par le workflow appli-etat.yml ; pour actualiser, relancer sa dernière exécution.

import crypto from 'node:crypto';

const API = 'https://api.appstoreconnect.apple.com/v1';
const BUNDLE = 'fr.pausecardio.app';

function jeton() {
  const { APPSTORE_KEY_ID: kid, APPSTORE_ISSUER_ID: iss, APPSTORE_KEY_P8: cle } = process.env;
  if (!kid || !iss || !cle) throw new Error('clé App Store Connect absente');
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const t = Math.floor(Date.now() / 1000);
  const corps = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: t, exp: t + 1100, aud: 'appstoreconnect-v1' });
  return corps + '.' + crypto.sign('sha256', Buffer.from(corps), { key: cle, dsaEncoding: 'ieee-p1363' }).toString('base64url');
}
async function lire(chemin) {
  const r = await fetch(API + chemin, { headers: { Authorization: 'Bearer ' + jeton() } });
  const j = await r.json();
  if (!r.ok) throw new Error('API ' + r.status + ' : ' + JSON.stringify(j.errors || j));
  return j;
}

async function principal() {
  const app = (await lire('/apps?filter[bundleId]=' + BUNDLE + '&limit=1')).data[0];
  if (!app) throw new Error('appli introuvable');

  for (const v of (await lire('/apps/' + app.id + '/appStoreVersions?limit=5')).data) {
    const a = v.attributes;
    console.log(`VERSION ${a.versionString} : ${a.appVersionState || a.appStoreState} (publication ${a.releaseType}, créée ${a.createdDate})`);
  }
  const envois = await lire('/reviewSubmissions?filter[app]=' + app.id + '&limit=10');
  for (const s of envois.data) {
    console.log(`ENVOI ${s.attributes.submittedDate || 'non envoyé'} : ${s.attributes.state}`);
    for (const i of (await lire('/reviewSubmissions/' + s.id + '/items')).data) console.log(`  élément : ${i.attributes.state}`);
  }
  for (const b of (await lire('/builds?filter[app]=' + app.id + '&sort=-uploadedDate&limit=4&include=buildBetaDetail')).data) {
    console.log(`BUILD ${b.attributes.version} : ${b.attributes.processingState}, reçu ${b.attributes.uploadedDate}, expire ${b.attributes.expirationDate}`);
  }
}

principal().catch(e => { console.error('ERREUR ' + e.message); process.exit(1); });

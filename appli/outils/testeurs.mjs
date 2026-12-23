#!/usr/bin/env node
// Donne chaque nouvelle version de l'appli aux testeurs externes (groupe TestFlight « Amis »),
// via l'API App Store Connect. Lancé par le workflow appli-ios.yml après chaque envoi.
//
// Étapes, toutes sans effet si elles sont déjà faites (on peut relancer sans risque) :
//   1. attendre qu'Apple ait fini de traiter la version (état VALID, 5 à 30 minutes) ;
//   2. écrire « Éléments à tester » (texte de appli/notes-testeurs.txt) ;
//   3. ajouter la version au groupe ;
//   4. la soumettre à la relecture bêta d'Apple (obligatoire pour les testeurs externes ;
//      souvent immédiate après la première version acceptée).
//
//   --build=23            numéro de fabrication (CURRENT_PROJECT_VERSION = n° du run GitHub)
//   --groupe=Amis         nom du groupe externe (défaut : Amis)
//   --attendre=40         minutes d'attente au plus pour le traitement d'Apple (défaut : 40)
//   --notes=FICHIER       texte « Éléments à tester » (défaut : appli/notes-testeurs.txt)
//   --essai               montre ce qui serait fait, sans rien changer
//
// Clé : APPSTORE_KEY_ID, APPSTORE_ISSUER_ID, APPSTORE_KEY_P8 (secrets GitHub). N'envoie aucun
// courriel, ne touche ni au site ni à la routine. Une relecture refusée par Apple (par exemple
// parce qu'une autre version est encore en relecture) est signalée sans faire échouer la
// fabrication.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (n, d = null) => { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : d; };
const ESSAI = args.includes('--essai');
const API = 'https://api.appstoreconnect.apple.com/v1';
const BUNDLE = 'fr.pausecardio.app';
const ici = path.dirname(fileURLToPath(import.meta.url));

function jeton() {
  const { APPSTORE_KEY_ID: kid, APPSTORE_ISSUER_ID: iss, APPSTORE_KEY_P8: cle } = process.env;
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const t = Math.floor(Date.now() / 1000);
  const corps = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: t, exp: t + 1100, aud: 'appstoreconnect-v1' });
  const sig = crypto.sign('sha256', Buffer.from(corps), { key: cle, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return corps + '.' + sig;
}

// Juste après le traitement, Apple répond parfois « introuvable » pour une version qu'il vient
// d'annoncer prête (23/12/2026) : on réessaie, en espaçant, sur 404 et sur les pannes passagères.
async function appel(chemin, methode = 'GET', donnees) {
  for (let essai = 1; ; essai++) {
    try { return await appelSimple(chemin, methode, donnees); }
    catch (e) {
      if (essai >= 6 || !(e.statut === 404 || e.statut === 429 || e.statut >= 500)) throw e;
      console.log('REESSAI dans 20 s (réponse ' + e.statut + ' d’Apple)');
      await attente(20000);
    }
  }
}
async function appelSimple(chemin, methode, donnees) {
  const r = await fetch(API + chemin, {
    method: methode,
    headers: { Authorization: 'Bearer ' + jeton(), 'Content-Type': 'application/json' },
    body: donnees ? JSON.stringify(donnees) : undefined
  });
  const texte = await r.text();
  const j = texte ? JSON.parse(texte) : null;
  if (!r.ok) { const e = new Error('API ' + r.status + ' : ' + JSON.stringify((j && j.errors) || texte)); e.statut = r.status; e.erreurs = j && j.errors; throw e; }
  return j;
}
const attente = ms => new Promise(r => setTimeout(r, ms));

async function principal() {
  const { APPSTORE_KEY_ID, APPSTORE_ISSUER_ID, APPSTORE_KEY_P8 } = process.env;
  if (!APPSTORE_KEY_ID || !APPSTORE_ISSUER_ID || !APPSTORE_KEY_P8) { console.log('RIEN clé App Store Connect absente'); return; }
  const numero = opt('build');
  if (!numero) throw new Error('--build=N manquant');
  const nomGroupe = opt('groupe', 'Amis');
  const fichierNotes = opt('notes', path.join(ici, '..', 'notes-testeurs.txt'));
  const notes = fs.existsSync(fichierNotes) ? fs.readFileSync(fichierNotes, 'utf8').trim() : '';

  const app = (await appel('/apps?filter[bundleId]=' + BUNDLE + '&limit=1')).data[0];
  if (!app) throw new Error('appli ' + BUNDLE + ' introuvable');

  const groupe = (await appel('/betaGroups?filter[app]=' + app.id + '&filter[name]=' + encodeURIComponent(nomGroupe) + '&limit=5'))
    .data.find(g => g.attributes.name === nomGroupe);
  if (!groupe) throw new Error('groupe « ' + nomGroupe + ' » introuvable');
  if (groupe.attributes.isInternalGroup) throw new Error('groupe « ' + nomGroupe + ' » interne : rien à faire');

  // 1. traitement d'Apple
  const fin = Date.now() + Number(opt('attendre', '40')) * 60000;
  let build = null;
  for (;;) {
    build = (await appel('/builds?filter[app]=' + app.id + '&filter[version]=' + encodeURIComponent(numero) + '&limit=1')).data[0];
    const etat = build && build.attributes.processingState;
    if (etat === 'VALID') break;
    if (etat === 'FAILED' || etat === 'INVALID') throw new Error('version ' + numero + ' refusée au traitement (' + etat + ')');
    if (Date.now() > fin) { console.log('::warning::Version ' + numero + ' pas encore traitée par Apple : non ajoutée au groupe ' + nomGroupe + '.'); return; }
    console.log('ATTENTE version ' + numero + ' : ' + (etat || 'pas encore visible chez Apple'));
    await attente(60000);
  }
  console.log('TRAITEE version ' + numero + ' (' + build.id + ')');

  // 2. « Éléments à tester »
  if (notes) {
    const locs = (await appel('/builds/' + build.id + '/betaBuildLocalizations')).data;
    const fr = locs.find(l => /^fr/.test(l.attributes.locale));
    if (fr && (fr.attributes.whatsNew || '').trim() === notes) console.log('DEJA éléments à tester');
    else if (ESSAI) console.log('ESSAI écrirait les éléments à tester');
    else if (fr) { await appel('/betaBuildLocalizations/' + fr.id, 'PATCH', { data: { type: 'betaBuildLocalizations', id: fr.id, attributes: { whatsNew: notes } } }); console.log('NOTES mises à jour'); }
    else {
      await appel('/betaBuildLocalizations', 'POST', { data: { type: 'betaBuildLocalizations', attributes: { locale: 'fr-FR', whatsNew: notes },
        relationships: { build: { data: { type: 'builds', id: build.id } } } } });
      console.log('NOTES écrites');
    }
  }

  // 3. ajout au groupe
  const dansGroupe = (await appel('/betaGroups/' + groupe.id + '/relationships/builds?limit=200')).data.some(b => b.id === build.id);
  if (dansGroupe) console.log('DEJA dans le groupe ' + nomGroupe);
  else if (ESSAI) console.log('ESSAI ajouterait la version au groupe ' + nomGroupe);
  else { await appel('/betaGroups/' + groupe.id + '/relationships/builds', 'POST', { data: [{ type: 'builds', id: build.id }] }); console.log('AJOUT au groupe ' + nomGroupe); }

  // 4. relecture bêta
  const detail = (await appel('/builds/' + build.id + '/buildBetaDetail')).data;
  const etatExterne = detail && detail.attributes.externalBuildState;
  const soumise = (await appel('/betaAppReviewSubmissions?filter[build]=' + build.id + '&limit=1')).data[0];
  if (soumise) console.log('DEJA soumise à la relecture (' + soumise.attributes.betaReviewState + ')');
  else if (etatExterne === 'BETA_APPROVED' || etatExterne === 'IN_BETA_TESTING') console.log('DEJA acceptée (' + etatExterne + ')');
  else if (ESSAI) console.log('ESSAI soumettrait la version à la relecture bêta');
  else {
    try {
      const s = await appel('/betaAppReviewSubmissions', 'POST', { data: { type: 'betaAppReviewSubmissions',
        relationships: { build: { data: { type: 'builds', id: build.id } } } } });
      console.log('SOUMISE à la relecture bêta (' + s.data.attributes.betaReviewState + ')');
    } catch (e) {
      console.log('::warning::Relecture bêta non soumise : ' + e.message);
      return;
    }
  }
  console.log('::notice::Version ' + numero + ' donnée au groupe ' + nomGroupe + ' (état : ' + (etatExterne || '?') + ').');
}

principal().catch(e => { console.log('::warning::Testeurs : ' + e.message); console.error('ERREUR ' + e.message); process.exit(1); });

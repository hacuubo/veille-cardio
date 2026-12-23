/*
 * Réglages propres aux applications Pause Cardio (iPhone et Android).
 *
 * Ce fichier n'existe QUE dans l'application : il est glissé dans la page par le code natif
 * (ios/App/App/AppDelegate.swift, classe PauseCardioViewController) au moment où l'application
 * affiche https://pausecardio.fr. Le site lui-même, et l'appli installée depuis le navigateur,
 * ne le voient jamais : rien ici ne modifie leur rendu.
 *
 * Ce qu'il ajoute, tout sous la classe « pc-appli » posée sur <html> :
 *  - les marges de l'encoche et de la barre d'accueil (hauteur fournie par iOS) ;
 *  - une barre d'onglets en bas : Accueil, Favoris, Cette semaine, Lus, Réglages ;
 *  - l'accueil « Le fil » : pastilles des surspécialités, bloc de la semaine, dernières parutions ;
 *  - une feuille « Cette semaine » : la liste du dernier courriel (reprise du bandeau du site) ;
 *  - un haut de page allégé : sans le bandeau « Cette semaine », sans l'encart d'inscription
 *    replié du haut (la version dépliée reste en bas de page), sans les puces d'années ;
 *  - les surspécialités favorites (punaise dans la tête de chaque surspécialité), épinglées en tête ;
 *  - une feuille « Réglages » : notifications, années affichées, surspécialités favorites, à propos ;
 *  - les notifications (module Firebase), actives seulement quand la version les embarque.
 *
 * Mémoire propre à l'appli (sur le téléphone, jamais envoyée) :
 *  pc-appli-suivies  liste des surspécialités favorites (codes data-spec)
 *  pc-appli-notif    « oui » si le lecteur a demandé les notifications
 *  pc-appli-masquees surspécialités masquées de l'accueil (Réglages)
 *  pc-appli-annees   années affichées (par défaut : l'année en cours seule, comme le site)
 *  pc-appli-semaine  dernière liste « Cette semaine » consultée (pour la pastille de l'onglet)
 */
(function () {
  if (window.__pcAppli) return;
  window.__pcAppli = true;

  var racine = document.documentElement;
  // iPhone ou Android : le code natif de chaque appli se présente (window.__pcPlateforme)
  var ANDROID = window.__pcPlateforme === 'android';
  var TELEPHONE = ANDROID ? 'du téléphone' : 'de l’iPhone';
  racine.classList.add('pc-appli', ANDROID ? 'pc-appli-android' : 'pc-appli-ios');
  if (window.__pcHautNatif) racine.style.setProperty('--pc-haut-natif', window.__pcHautNatif + 'px');
  if (window.__pcBasNatif) racine.style.setProperty('--pc-bas-natif', window.__pcBasNatif + 'px');

  var ONGLETS = 54;   // hauteur de la barre d'onglets, en pixels

  var css = [
    'html.pc-appli { --pc-mix: #000; }',
    '@media (prefers-color-scheme: dark) { html.pc-appli { --pc-mix: #fff; } }',
    'html.pc-appli {',
    '  --pc-haut: max(env(safe-area-inset-top, 0px), var(--pc-haut-natif, 0px));',
    '  --pc-bas: max(env(safe-area-inset-bottom, 0px), var(--pc-bas-natif, 0px));',
    '  -webkit-tap-highlight-color: transparent; touch-action: manipulation; -webkit-text-size-adjust: 100%; }',
    'html.pc-appli body { padding-top: var(--pc-haut); padding-bottom: calc(' + ONGLETS + 'px + var(--pc-bas)); }',
    /* un titre sans espace (AHA/ACC/AMSSM/HRS/PACES/SCMR) se coupe au lieu d'élargir la page */
    'html.pc-appli body { overflow-wrap: anywhere; }',
    /* bandeau opaque sous l'heure et la batterie */
    'html.pc-appli body::before { content: ""; position: fixed; top: 0; left: 0; right: 0;',
    '  height: var(--pc-haut); background: var(--page, #f9f9f7); z-index: 150; pointer-events: none; }',
    'html.pc-appli .spec-h { top: var(--pc-haut) !important; }',
    'html.pc-appli #toast { bottom: calc(' + (ONGLETS + 16) + 'px + var(--pc-bas)) !important; }',
    /* ce qui fait doublon avec l'appli */
    'html.pc-appli section.instal, html.pc-appli .pc-masque { display: none !important; }',
    /* haut de page allégé : la semaine passe dans son onglet, les années dans Réglages,
       l'inscription ne reste qu'en bas de page (version dépliée) */
    'html.pc-appli .recent, html.pc-appli #filters, html.pc-appli .abo:not(.plein) { display: none !important; }',
    /* surspécialités masquées par le lecteur : seulement à l'accueil, pas pendant une
       recherche ni dans les listes Favoris et Lus */
    'html.pc-appli body:not(.searching):not(.vue-part) section.spec.pc-masquee:not(.pc-montree):not(.pc-courante) { display: none !important; }',

    /* ---- accueil « Le fil » : pastilles, semaine, dernières parutions ---- */
    /* à l'accueil, les tiroirs du site laissent la place au fil ; ils reviennent pour une
       recherche et pour les listes Favoris et Lus */
    'html.pc-appli body.pc-accueil-fil section.spec, html.pc-appli body.pc-accueil-fil .site-head .sub { display: none !important; }',
    '.pc-fil { display: none; }',
    'html.pc-appli body.pc-accueil-fil .pc-fil { display: block; }',
    '.pc-pastilles { display: flex; gap: 14px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none;',
    '  margin: 14px -20px 16px; padding: 4px 20px; }',
    '.pc-pastilles::-webkit-scrollbar { display: none; }',
    '.pc-pastille-spec { flex: none; width: 66px; display: flex; flex-direction: column; align-items: center; gap: 6px;',
    '  border: 0; background: none; padding: 0; font: inherit; color: var(--text-primary, #0b0b0b); }',
    '.pc-pastille-spec .pc-anneau { width: 60px; height: 60px; box-sizing: border-box; border-radius: 50%; padding: 3px;',
    '  border: 3px solid var(--grid, #e1e0d9); display: flex; }',
    '.pc-pastille-spec.pc-vive .pc-anneau { border-color: var(--pc-c); }',
    '.pc-pastille-spec .pc-coeur { flex: 1; border-radius: 50%; display: flex; align-items: center; justify-content: center;',
    '  background: color-mix(in srgb, var(--pc-c) 15%, transparent); font-size: 17px; font-weight: 800;',
    '  color: color-mix(in srgb, var(--pc-c) 72%, var(--pc-mix, #000)); }',
    '.pc-pastille-spec .pc-nom { font-size: 11.5px; font-weight: 600; white-space: nowrap; }',
    /* pastille cochée : la liste dessous ne montre plus que cette surspécialité */
    '.pc-pastille-spec.pc-choisie .pc-anneau { border-color: var(--pc-c); }',
    '.pc-pastille-spec.pc-choisie .pc-coeur { background: var(--pc-c); color: #fff; }',
    '.pc-pastille-spec.pc-choisie .pc-nom { font-weight: 800; color: color-mix(in srgb, var(--pc-c) 72%, var(--pc-mix, #000)); }',
    '.pc-fil-tete { display: flex; align-items: center; gap: 6px; min-height: 36px; margin: 0 2px 8px; }',
    '.pc-fil-tete .pc-fil-titre { margin: 0; flex: 1; min-width: 0; }',
    '.pc-fil-tete .pc-suivre { margin: 0; }',
    '.pc-fil-tete .pc-tout { flex: none; border: 0; background: none; font: inherit; font-size: 14px; font-weight: 600;',
    '  color: var(--brand, #d03b3b); padding: 8px 0 8px 8px; }',
    '.pc-fil-vide { margin: 8px 2px; font-size: 14.5px; line-height: 1.45; color: var(--text-secondary, #5f5e58); }',
    '.pc-fil-titre { margin: 0 2px 10px; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--text-muted, #898781); }',
    '.pc-fil-liste { display: flex; flex-direction: column; gap: 10px; }',
    '.pc-carte-fil { display: block; width: 100%; text-align: left; font: inherit; color: var(--text-primary, #0b0b0b);',
    '  background: var(--surface-1, #fcfcfb); border: 1px solid var(--grid, #e1e0d9); border-radius: 18px; padding: 14px 16px; }',
    '.pc-carte-fil.pc-lu { opacity: .55; }',
    '.pc-cf-haut { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 6px; }',
    '.pc-cf-spec { font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;',
    '  color: color-mix(in srgb, var(--pc-c) 72%, var(--pc-mix, #000)); }',
    '.pc-cf-date { font-size: 12px; color: var(--text-muted, #898781); white-space: nowrap; }',
    '.pc-cf-titre { display: block; font-size: 16px; font-weight: 700; line-height: 1.3; margin-bottom: 5px; }',
    '.pc-cf-fr { display: block; font-size: 14px; font-weight: 400; line-height: 1.4; color: var(--text-secondary, #52514e); margin-bottom: 6px; }',
    '.pc-cf-meta { display: block; font-size: 13px; line-height: 1.35; color: var(--text-muted, #898781); }',
    '.pc-plus { display: block; width: 100%; margin: 14px 0 8px; height: 46px; border: 1px solid var(--grid, #e1e0d9);',
    '  border-radius: 14px; background: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--text-primary, #0b0b0b); }',
    /* « Cette semaine » : la surspécialité de chaque sortie, dans sa couleur */
    '.pc-sem-item { border-left: 4px solid var(--pc-coul, transparent) !important; }',
    '.pc-sem-spec { display: block; font-size: 11.5px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;',
    '  color: var(--pc-coul, var(--text-muted)); margin-bottom: 3px; }',
    /* feuille « Cette semaine » */
    '.pc-sem-item { display: flex; gap: 10px; align-items: flex-start; width: 100%; text-align: left; border: 0;',
    '  background: none; font: inherit; color: inherit; padding: 12px 14px; box-sizing: border-box; }',
    '.pc-sem-item + .pc-sem-item { border-top: 1px solid var(--border, rgba(0,0,0,.08)); }',
    '.pc-sem-item .pc-point { margin-top: 6px; }',
    '.pc-sem-item .pc-sem-t { flex: 1; min-width: 0; font-size: 14.5px; font-weight: 600; line-height: 1.35; }',
    '.pc-sem-item .pc-sem-fr { display: block; font-size: 13px; font-weight: 400; color: var(--text-secondary, #5f5e58); margin-top: 3px; }',
    '.pc-sem-item .pc-chev { color: var(--text-muted, #8a897f); margin-top: 2px; }',
    /* bouton « J'ai compris » de l'avertissement */
    '.pc-compris { display: block; width: 100%; border: 0; border-radius: 12px; padding: 14px; font: inherit;',
    '  font-size: 16px; font-weight: 600; background: var(--brand, #d03b3b); color: #fff; }',
    /* retour depuis les pages secondaires du site */
    '.pc-retour { position: fixed; left: 12px; top: calc(var(--pc-haut) + 8px); z-index: 160; border: 0;',
    '  border-radius: 999px; padding: 8px 14px; font: inherit; font-size: 14px; font-weight: 600;',
    '  background: var(--text-primary, #141412); color: var(--page, #fff); box-shadow: 0 2px 8px rgba(0,0,0,.18); }',
    'html.pc-appli body.pc-page-annexe { padding-bottom: calc(24px + var(--pc-bas)); padding-top: calc(var(--pc-haut) + 52px); }',
    /* lecture sans réseau : bandeau en tête de la copie gardée sur le téléphone */
    '.pc-hors-ligne { display: flex; align-items: center; gap: 10px; margin: 4px 0 22px; padding: 10px 14px;',
    '  border-radius: 12px; background: var(--wash, #efeee8); color: var(--text-secondary, #5f5e58);',
    '  font-size: 13px; line-height: 1.35; }',
    '.pc-hors-ligne b { color: var(--text-primary, #141412); }',
    '.pc-hors-ligne span { flex: 1; }',
    '.pc-hors-ligne button { flex: none; border: 0; border-radius: 999px; padding: 7px 12px; font: inherit;',
    '  font-size: 13px; font-weight: 600; background: var(--text-primary, #141412); color: var(--page, #fff); }',
    '.pc-feuille-h .pc-sous { display: block; font-size: 13px; font-weight: 400; color: var(--text-secondary, #5f5e58); margin-top: 2px; }',

    /* barre d'onglets */
    '.pc-onglets { position: fixed; left: 0; right: 0; bottom: 0; z-index: 170; display: flex;',
    '  padding: 4px 4px var(--pc-bas); height: calc(' + ONGLETS + 'px + var(--pc-bas)); box-sizing: border-box;',
    '  background: color-mix(in srgb, var(--surface-1, #fff) 92%, transparent);',
    '  -webkit-backdrop-filter: saturate(180%) blur(18px); backdrop-filter: saturate(180%) blur(18px);',
    '  border-top: 1px solid var(--border, rgba(0,0,0,.12)); }',
    '.pc-onglets button { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;',
    '  gap: 2px; border: 0; background: none; color: var(--text-muted, #8a897f); font: inherit; font-size: 10.5px;',
    '  font-weight: 600; letter-spacing: .01em; padding: 2px 0; min-height: 44px; }',
    '.pc-onglets button svg { width: 24px; height: 24px; }',
    '.pc-onglets button[aria-current="true"] { color: var(--brand, #d03b3b); }',
    '.pc-onglets .pc-pastille { position: absolute; margin-left: 22px; margin-top: -2px; min-width: 16px; height: 16px;',
    '  padding: 0 4px; border-radius: 8px; background: var(--brand, #d03b3b); color: #fff; font-size: 10px;',
    '  line-height: 16px; text-align: center; box-sizing: border-box; }',
    '.pc-onglets .pc-icone { position: relative; display: flex; }',

    /* étoile « suivre » dans la tête de surspécialité */
    '.pc-suivre { flex: none; width: 36px; height: 36px; margin: -6px -4px -6px 2px; border: 0; background: none;',
    '  color: var(--text-muted, #8a897f); padding: 0; display: flex; align-items: center; justify-content: center; }',
    '.pc-suivre svg { width: 19px; height: 19px; }',
    /* la punaise prend la marge automatique du compteur, qui la suit à droite */
    'html.pc-appli .spec-h .pc-suivre { margin-left: auto; margin-right: 6px; }',
    'html.pc-appli .spec-h .pc-suivre + .count { margin-left: 0 !important; }',
    '.pc-suivre[aria-pressed="true"] svg { fill: currentColor; }',
    '.pc-suivre[aria-pressed="true"] { color: var(--brand, #d03b3b); }',

    /* feuille Réglages */
    '.pc-reglages { position: fixed; inset: 0; z-index: 190; background: rgba(0,0,0,.32); display: flex; align-items: flex-end;',
    '  opacity: 0; transition: opacity .2s ease; }',
    '.pc-reglages[hidden] { display: none; }',
    '.pc-reglages.ouvert { opacity: 1; }',
    '.pc-feuille { width: 100%; max-height: calc(100% - var(--pc-haut) - 10px); overflow-y: auto; -webkit-overflow-scrolling: touch;',
    '  background: var(--page, #f9f9f7); color: var(--text-primary, #141412); border-radius: 16px 16px 0 0;',
    '  padding: 0 18px calc(24px + var(--pc-bas)); box-sizing: border-box; transform: translateY(24px);',
    '  transition: transform .25s cubic-bezier(.2,.8,.2,1); }',
    '.pc-reglages.ouvert .pc-feuille { transform: none; }',
    '.pc-feuille-h { position: sticky; top: 0; display: flex; align-items: center; padding: 16px 0 10px;',
    '  background: var(--page, #f9f9f7); z-index: 1; }',
    '.pc-feuille-h h2 { font-size: 20px; margin: 0; flex: 1; }',
    '.pc-feuille-h button { border: 0; background: none; color: var(--brand, #d03b3b); font: inherit;',
    '  font-size: 16px; font-weight: 600; padding: 8px 0 8px 12px; }',
    '.pc-bloc { margin-top: 18px; }',
    '.pc-bloc h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: var(--text-muted, #8a897f);',
    '  margin: 0 0 8px 2px; }',
    '.pc-carte { background: var(--surface-1, #fff); border: 1px solid var(--border, rgba(0,0,0,.1));',
    '  border-radius: 12px; overflow: hidden; }',
    '.pc-ligne { display: flex; align-items: center; gap: 12px; padding: 12px 14px; min-height: 48px; box-sizing: border-box; }',
    '.pc-ligne + .pc-ligne { border-top: 1px solid var(--border, rgba(0,0,0,.08)); }',
    '.pc-ligne .pc-txt { flex: 1; font-size: 15.5px; line-height: 1.3; }',
    '.pc-ligne .pc-txt small { display: block; font-size: 12.5px; color: var(--text-secondary, #5f5e58); margin-top: 2px; }',
    '.pc-ligne .pc-point { width: 10px; height: 10px; border-radius: 50%; flex: none; }',
    '.pc-ligne a { color: inherit; text-decoration: none; flex: 1; font-size: 15.5px; }',
    '.pc-note { font-size: 12.5px; color: var(--text-secondary, #5f5e58); margin: 8px 4px 0; line-height: 1.4; }',
    '.pc-etat { font-size: 12.5px; color: var(--text-secondary, #5f5e58); margin: 8px 4px 0; min-height: 1em; }',
    /* interrupteur */
    '.pc-inter { position: relative; flex: none; width: 51px; height: 31px; }',
    '.pc-inter input { position: absolute; inset: 0; opacity: 0; margin: 0; z-index: 1; }',
    '.pc-inter span { position: absolute; inset: 0; border-radius: 16px; background: var(--border, #d6d5ce); transition: background .2s; }',
    '.pc-inter span::after { content: ""; position: absolute; top: 2px; left: 2px; width: 27px; height: 27px; border-radius: 50%;',
    '  background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,.25); transition: transform .2s; }',
    '.pc-inter input:checked + span { background: #34c759; }',
    '.pc-inter input:checked + span::after { transform: translateX(20px); }',
    '.pc-inter input:disabled + span { opacity: .45; }',

    /* volet de lecture */
    'html.pc-volet-ouvert, html.pc-volet-ouvert body { overflow: hidden; }',
    '.pc-volet { position: fixed; inset: 0; z-index: 186; }',
    '.pc-volet[hidden] { display: none; }',
    '.pc-volet-fond { position: absolute; inset: 0; background: rgba(11,11,11,.38); opacity: 0; transition: opacity .25s ease; }',
    '.pc-volet.ouvert .pc-volet-fond { opacity: 1; }',
    '.pc-volet-feuille { position: absolute; left: 0; right: 0; top: calc(var(--pc-haut) + 6px); bottom: 0;',
    '  background: var(--page, #f9f9f7); border-radius: 22px 22px 0 0; box-shadow: 0 -6px 24px rgba(0,0,0,.16);',
    '  transform: translateY(100%); transition: transform .3s cubic-bezier(.2,.8,.2,1); overflow: hidden; }',
    '.pc-volet.ouvert .pc-volet-feuille { transform: translateY(0); }',
    '.pc-volet-feuille.pc-reco { background: color-mix(in srgb, var(--brand, #d03b3b) 5%, var(--page, #f9f9f7)); }',
    /* choix du thème (Réglages › Apparence) */
    '.pc-segments { display: flex; gap: 4px; padding: 4px; border-radius: 12px; background: var(--wash, #efeee8); }',
    '.pc-segments button { flex: 1; height: 36px; border: 0; border-radius: 9px; background: none; font: inherit;',
    '  font-size: 14px; font-weight: 600; color: var(--text-secondary, #52514e); }',
    '.pc-segments button[aria-pressed="true"] { background: var(--surface-1, #fff); color: var(--text-primary, #0b0b0b);',
    '  box-shadow: 0 1px 3px rgba(0,0,0,.14); }',
    '.pc-v-auteurs { font-size: 15px !important; line-height: 1.5 !important; }',
    '.pc-v-auteurs-n { display: block; font-size: 12.5px; color: var(--text-muted, #898781); margin-bottom: 4px; }',
    '.pc-volet-defile { position: absolute; inset: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;',
    '  padding-bottom: calc(76px + var(--pc-bas)); }',
    '.pc-v-tete { position: relative; padding: 8px 22px 12px; }',
    '.pc-v-poignee { width: 40px; height: 5px; border-radius: 3px; background: var(--baseline, #c3c2b7); margin: 0 auto 12px; }',
    '.pc-v-fermer { position: absolute; right: 10px; top: 6px; width: 44px; height: 44px; border: 0; background: none;',
    '  font-size: 28px; line-height: 1; color: var(--text-muted, #898781); }',
    '.pc-v-sur { margin: 0 44px 10px 0; font-size: 12px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; line-height: 1.4; }',
    '.pc-v-cle { margin: 14px 0 4px; padding: 10px 12px; border-radius: 12px; background: var(--surface-1, #fcfcfb);',
    '  border: 1px solid var(--grid, #e1e0d9); font-size: 14.5px; line-height: 1.45; color: var(--text-primary, #1f1e1b); }',
    '.pc-v-cle span { display: block; font-size: 11px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase;',
    '  color: var(--text-muted, #898781); margin-bottom: 3px; }',
    '.pc-v-titre { margin: 0 0 8px; font-size: 21px; font-weight: 700; line-height: 1.28; }',
    '.pc-v-orig-titre { margin: 0 0 6px; font-size: 14px; line-height: 1.4; font-style: italic; color: var(--text-secondary, #52514e); }',
    '.pc-v-meta { margin: 0; font-size: 13px; line-height: 1.4; color: var(--text-muted, #6f6e68); }',
    '.pc-v-corps { padding: 4px 22px 0; max-width: 68ch; }',
    '.pc-v-partie h3 { margin: 16px 0 6px; font-size: 12px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase;',
    '  color: var(--text-muted, #898781); }',
    '.pc-v-partie p, .pc-v-partie li { font-size: 16px; line-height: 1.55; color: var(--text-primary, #1f1e1b); margin: 0 0 10px; }',
    '.pc-v-partie ul { padding-left: 20px; margin: 0 0 10px; }',
    '.pc-v-partie a { color: var(--brand, #b42f2f); }',
    '.pc-v-plis { margin-top: 14px; border-top: 1px solid var(--grid, #e1e0d9); }',
    '.pc-v-pli { border-bottom: 1px solid var(--grid, #e1e0d9); }',
    '.pc-v-pli summary { list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 10px;',
    '  min-height: 50px; font-size: 15.5px; font-weight: 600; color: var(--text-primary, #0b0b0b); cursor: pointer; }',
    '.pc-v-pli summary::-webkit-details-marker { display: none; }',
    '.pc-v-pli summary svg { flex: none; color: var(--text-muted, #898781); transition: transform .2s ease; }',
    '.pc-v-pli[open] summary svg { transform: rotate(180deg); }',
    '.pc-v-pli .pc-v-partie { padding: 0 0 6px; }',
    '.pc-v-sig { margin: 18px 0 8px; font-size: 12.5px; line-height: 1.45; color: var(--text-muted, #898781); }',
    '.pc-v-actions { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; align-items: center; gap: 4px;',
    '  padding: 10px 16px calc(10px + var(--pc-bas)); background: var(--page, #f9f9f7);',
    '  border-top: 1px solid var(--grid, #e1e0d9); transform: translateY(100%); transition: transform .3s cubic-bezier(.2,.8,.2,1); }',
    '.pc-volet.ouvert .pc-v-actions { transform: none; }',
    '.pc-v-actions button { width: 48px; height: 48px; border: 0; background: none; color: var(--text-primary, #0b0b0b); }',
    '.pc-v-actions button[aria-pressed="true"] { color: var(--brand, #d03b3b); }',
    '.pc-v-actions button[aria-pressed="true"] svg { fill: currentColor; }',
    '.pc-v-actions button.pc-v-lu[aria-pressed="true"] svg { fill: none; stroke-width: 2.4; }',
    '.pc-v-source p { font-size: 14.5px; line-height: 1.45; margin-bottom: 8px; }',
    '.pc-v-partie a.pc-v-lien { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 48px;',
    '  box-sizing: border-box; padding: 8px 14px; margin-bottom: 8px; border: 1px solid var(--grid, #e1e0d9); border-radius: 12px;',
    '  background: var(--surface-1, #fcfcfb); text-decoration: none; font-size: 15px; font-weight: 600; }',
    '.pc-v-lien small { display: block; font-size: 12.5px; font-weight: 400; color: var(--text-muted, #898781); }',
    '.pc-v-orig { margin-left: auto; height: 44px; padding: 0 18px; border-radius: 22px; background: var(--text-primary, #141412);',
    '  color: var(--page, #f2f1ea) !important; text-decoration: none; font-size: 14.5px; font-weight: 700; display: flex; align-items: center; gap: 6px; }',
    '.pc-v-orig[hidden] { display: none; }',
    /* petit message */
    '.pc-toast { position: fixed; left: 50%; bottom: calc(' + (ONGLETS + 16) + 'px + var(--pc-bas)); z-index: 195;',
    '  transform: translate(-50%, 8px); opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s;',
    '  background: var(--text-primary, #141412); color: var(--page, #fff); padding: 9px 16px; border-radius: 999px;',
    '  font-size: 13px; font-weight: 600; max-width: 86vw; text-align: center; }',
    '.pc-toast.on { opacity: 1; transform: translate(-50%, 0); }'
  ].join('\n');

  function poserStyle() {
    if (document.getElementById('pc-appli-style')) return;
    var s = document.createElement('style');
    s.id = 'pc-appli-style';
    s.textContent = css;
    (document.head || racine).appendChild(s);
  }

  // Le site déclare son viewport sans « viewport-fit=cover » : on le complète dans l'appli
  // (la hauteur exacte de l'encoche est de toute façon fournie par iOS, --pc-haut-natif).
  function completerViewport() {
    var m = document.querySelector('meta[name="viewport"]');
    if (!m) return false;
    if (!/viewport-fit/.test(m.content)) m.content = m.content + ', viewport-fit=cover';
    return true;
  }

  poserStyle();
  if (!completerViewport()) {
    var guet = new MutationObserver(function () {
      if (document.head) poserStyle();
      if (completerViewport()) guet.disconnect();
    });
    guet.observe(racine, { childList: true, subtree: true });
  }

  // ---------- petits outils ----------
  function lireListe(cle) {
    try { var v = JSON.parse(localStorage.getItem(cle) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function garderListe(cle, liste) { try { localStorage.setItem(cle, JSON.stringify(liste)); } catch (e) {} }
  function lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }
  function garder(cle, v) { try { if (v == null) localStorage.removeItem(cle); else localStorage.setItem(cle, v); } catch (e) {} }

  var minuterie = null;
  function annoncer(texte) {
    var t = document.querySelector('.pc-toast');
    if (!t) { t = document.createElement('div'); t.className = 'pc-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = texte;
    t.classList.add('on');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function haut() {
    var v = parseFloat(getComputedStyle(racine).getPropertyValue('--pc-haut-natif')) || 0;
    return v;
  }

  // ---------- double sauvegarde des choix du lecteur ----------
  // Les choix restent dans le stockage de la page, sur le téléphone. Une copie en est
  // confiée au code natif (réglages de l'application), qui la remet en place au lancement
  // si iOS avait vidé le stockage de la page. Rien ne quitte le téléphone.
  var CLES_GARDEES = ['pc-favoris', 'pc-lus', 'pc-ouverts', 'pc-appli-suivies', 'pc-appli-masquees',
    'pc-appli-annees', 'pc-appli-notif', 'pc-appli-avertissement', 'pc-appli-semaine'];
  var derniereCopie = null;
  function canalNatif(nom) {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[nom]) return true;
    return !!(window.PcNatif && window.PcNatif.postMessage);
  }
  function natif(nom, valeur) {
    try {
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[nom]) { window.webkit.messageHandlers[nom].postMessage(valeur); return; }
      if (window.PcNatif && window.PcNatif.postMessage) window.PcNatif.postMessage(JSON.stringify({ type: nom, valeur: valeur }));
    } catch (e) {}
  }
  function sauvegarder() {
    if (location.hostname !== 'pausecardio.fr') return;
    if (!canalNatif('pcSauvegarde')) return;
    var copie = {};
    CLES_GARDEES.forEach(function (k) { var v = lire(k); if (v !== null) copie[k] = v; });
    var texte = JSON.stringify(copie);
    if (texte === derniereCopie) return;
    derniereCopie = texte;
    natif('pcSauvegarde', copie);
  }
  setInterval(sauvegarder, 4000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') sauvegarder(); });
  window.addEventListener('pagehide', sauvegarder);
  function allerA(el) {
    if (!el) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var y = el.getBoundingClientRect().top + window.pageYOffset - haut() - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  // ---------- surspécialités favorites (épinglées en tête) ----------
  // une punaise, pour ne pas confondre avec l'étoile « favori » des articles
  var EPINGLE = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" '
    + 'stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'
    + '<path d="M9 3.5h6l-1 6.2 3.6 3.6v1.2H6.4v-1.2L10 9.7z"/><path d="M12 14.5v6"/></svg>';
  var suivies = new Set(lireListe('pc-appli-suivies'));
  // surspécialités masquées de l'accueil (Réglages › Surspécialités affichées)
  var masquees = new Set(lireListe('pc-appli-masquees'));
  function peindreMasquees() {
    sections().forEach(function (sec) { sec.classList.toggle('pc-masquee', masquees.has(sec.dataset.spec)); });
    document.querySelectorAll('.pc-reglages input[data-affiche]').forEach(function (i) { i.checked = !masquees.has(i.dataset.affiche); });
  }
  function basculerAffichee(code, affichee) {
    if (affichee) masquees.delete(code); else masquees.add(code);
    garderListe('pc-appli-masquees', Array.from(masquees));
    peindreMasquees();
    rendreFilPlusTard();
  }

  function sections() { return Array.prototype.slice.call(document.querySelectorAll('section.spec')); }
  function nomSpec(sec) { var h = sec.querySelector('.spec-h h2'); return h ? h.textContent.trim() : sec.dataset.spec; }
  function couleurSpec(sec) { var d = sec.querySelector('.spec-h .dot'); return d ? d.style.background : ''; }

  var rangement = null;
  // Le site range les surspécialités de la plus fournie à la moins fournie, à chaque filtrage :
  // on remonte ensuite les suivies en tête, sans changer l'ordre du site entre elles.
  function ranger() {
    var secs = sections();
    if (secs.length < 2) return;
    var voulu = secs.filter(function (s) { return suivies.has(s.dataset.spec); })
      .concat(secs.filter(function (s) { return !suivies.has(s.dataset.spec); }));
    var pareil = voulu.every(function (s, i) { return s === secs[i]; });
    if (pareil) return;
    var parent = secs[0].parentNode, suite = secs[secs.length - 1].nextSibling;
    if (rangement) rangement.disconnect();
    voulu.forEach(function (s) { parent.insertBefore(s, suite); });
    if (rangement) rangement.observe(parent, { childList: true });
  }

  function peindreSuivies() {
    sections().forEach(function (sec) {
      var oui = suivies.has(sec.dataset.spec);
      sec.classList.toggle('pc-suivie', oui);
      var b = sec.querySelector('.pc-suivre');
      if (b) {
        b.setAttribute('aria-pressed', oui ? 'true' : 'false');
        if (!b.firstChild) b.innerHTML = EPINGLE;
        b.setAttribute('aria-label', (oui ? 'Retirer des favorites : ' : 'Épingler en tête : ') + nomSpec(sec));
      }
    });
    document.querySelectorAll('.pc-reglages input[data-spec]').forEach(function (i) { i.checked = suivies.has(i.dataset.spec); });
  }

  function basculerSuivie(code, oui) {
    if (oui) suivies.add(code); else suivies.delete(code);
    garderListe('pc-appli-suivies', Array.from(suivies));
    peindreSuivies();
    ranger();
    rendreFilPlusTard();
    if (lire('pc-appli-notif') === 'oui') abonnerSpec(code, oui);
  }

  function poserEtoiles() {
    sections().forEach(function (sec) {
      var tete = sec.querySelector('.spec-h');
      if (!tete || tete.querySelector('.pc-suivre')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pc-suivre';
      b.addEventListener('click', function (e) {
        e.stopPropagation();   // l'étoile ne doit pas ouvrir ou fermer le tiroir
        var oui = !suivies.has(sec.dataset.spec);
        basculerSuivie(sec.dataset.spec, oui);
        annoncer(oui ? nomSpec(sec) + ' : épinglée en tête de liste' : nomSpec(sec) + ' : retirée des favorites');
      });
      // à gauche du nombre de sorties : loin du chevron, pour ne pas ouvrir le tiroir par mégarde
      var compte = tete.querySelector('.count');
      tete.insertBefore(b, compte || tete.querySelector('.spec-chev') || null);
    });
    peindreSuivies();
    var secs = sections();
    if (secs.length) {
      rangement = new MutationObserver(ranger);
      rangement.observe(secs[0].parentNode, { childList: true });
      ranger();
    }
  }

  // ---------- notifications (module Firebase) ----------
  function moduleNotif() {
    var C = window.Capacitor;
    return C && C.Plugins && C.Plugins.FirebaseMessaging ? C.Plugins.FirebaseMessaging : null;
  }
  function notifDisponibles() { return !!(moduleNotif() && window.__pcPushConfig === true); }

  function abonner(sujet, oui) {
    var M = moduleNotif();
    if (!M) return Promise.resolve();
    var p = oui ? M.subscribeToTopic({ topic: sujet }) : M.unsubscribeFromTopic({ topic: sujet });
    return p.catch(function () {});
  }
  function abonnerSpec(code, oui) { return abonner('spec-' + code, oui); }

  function activerNotif() {
    var M = moduleNotif();
    if (!notifDisponibles()) return Promise.resolve('indisponible');
    return M.requestPermissions().then(function (r) {
      if (!r || r.receive !== 'granted') return 'refus';
      return M.getToken().then(function () {
        var travaux = [abonner('hebdo', true)];
        suivies.forEach(function (code) { travaux.push(abonnerSpec(code, true)); });
        return Promise.all(travaux).then(function () { garder('pc-appli-notif', 'oui'); return 'ok'; });
      });
    }).catch(function () { return 'erreur'; });
  }
  function couperNotif() {
    var travaux = [abonner('hebdo', false)];
    sections().forEach(function (sec) { travaux.push(abonnerSpec(sec.dataset.spec, false)); });
    garder('pc-appli-notif', null);
    return Promise.all(travaux);
  }

  // au lancement : si le lecteur les a demandées, on vérifie que l'abonnement tient toujours
  function entretenirNotif() {
    var M = moduleNotif();
    if (!M) return;
    try {
      M.addListener('notificationActionPerformed', function (ev) {
        var d = (ev && ev.notification && ev.notification.data) || {};
        if (d.lien && /^https:\/\/pausecardio\.fr\//.test(d.lien)) location.href = d.lien;
      });
    } catch (e) {}
    if (lire('pc-appli-notif') !== 'oui' || !notifDisponibles()) return;
    M.checkPermissions().then(function (r) {
      if (r && r.receive === 'granted') return M.getToken().then(function () {
        abonner('hebdo', true);
        suivies.forEach(function (code) { abonnerSpec(code, true); });
      });
    }).catch(function () {});
  }

  // ---------- avertissement (Réglages › Avertissement, et première ouverture) ----------
  var AVERTISSEMENT = 'Pause Cardio s’adresse aux professionnels de santé. Ses fiches, rédigées à l’aide de l’IA '
    + 'puis relues, résument des publications scientifiques. Elles ne remplacent ni la lecture de l’article '
    + 'original ni le jugement clinique, et ne constituent pas un avis médical.';

  function avertirUneFois() {
    if (lire('pc-appli-avertissement') === 'vu' || document.querySelector('.pc-accueil')) return;
    var voile = document.createElement('div');
    voile.className = 'pc-reglages pc-accueil';
    voile.innerHTML = '<div class="pc-feuille" role="dialog" aria-modal="true" aria-label="Avant de commencer">'
      + '<div class="pc-feuille-h"><h2>Avant de commencer</h2></div>'
      + '<div class="pc-bloc"><div class="pc-carte"><div class="pc-ligne"><span class="pc-txt">' + AVERTISSEMENT + '</span></div></div>'
      + '<p class="pc-note">Ce rappel reste disponible dans Réglages › Avertissement.</p></div>'
      + '<div class="pc-bloc"><button type="button" class="pc-compris">J’ai compris</button></div></div>';
    voile.querySelector('.pc-compris').addEventListener('click', function () {
      garder('pc-appli-avertissement', 'vu');
      voile.classList.remove('ouvert');
      setTimeout(function () { voile.remove(); }, 220);
    });
    document.body.appendChild(voile);
    requestAnimationFrame(function () { voile.classList.add('ouvert'); });
  }
  // attendre la fin de l'écran d'ouverture du site (5 s au plus) avant d'afficher l'avertissement
  function apresOuverture(faire) {
    var debut = Date.now();
    (function guetter() {
      var s = document.getElementById('splash');
      var visible = s && getComputedStyle(s).display !== 'none' && parseFloat(getComputedStyle(s).opacity) > 0.05;
      if (visible && Date.now() - debut < 6000) { setTimeout(guetter, 250); return; }
      faire();
    })();
  }

  // ---------- pages secondaires du site (méthode, confidentialité, fiche…) ----------
  // Elles n'ont ni surspécialités ni barre d'onglets : sans ce bouton, on y resterait bloqué.
  function poserRetour() {
    if (document.querySelector('.pc-retour')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pc-retour';
    b.textContent = '‹ Pause Cardio';
    b.addEventListener('click', function () {
      if (history.length > 1) history.back(); else location.href = 'https://pausecardio.fr/';
    });
    document.body.appendChild(b);
  }

  // ---------- feuille Réglages ----------
  var feuille = null;
  function batirReglages() {
    var voile = document.createElement('div');
    voile.className = 'pc-reglages';
    voile.hidden = true;
    var lignesSpecs = sections().map(function (sec) {
      return '<label class="pc-ligne"><span class="pc-point" style="background:' + couleurSpec(sec) + '"></span>'
        + '<span class="pc-txt">' + nomSpec(sec) + '</span>'
        + '<span class="pc-inter"><input type="checkbox" role="switch" data-spec="' + sec.dataset.spec + '"><span></span></span></label>';
    }).join('');
    var lignesAffichees = sections().map(function (sec) {
      return '<label class="pc-ligne"><span class="pc-point" style="background:' + couleurSpec(sec) + '"></span>'
        + '<span class="pc-txt">' + nomSpec(sec) + '</span>'
        + '<span class="pc-inter"><input type="checkbox" role="switch" data-affiche="' + sec.dataset.spec + '"><span></span></span></label>';
    }).join('');
    voile.innerHTML =
      '<div class="pc-feuille" role="dialog" aria-modal="true" aria-label="Réglages">'
      + '<div class="pc-feuille-h"><h2>Réglages</h2><button type="button" class="pc-fermer">Terminé</button></div>'
      + '<div class="pc-bloc"><h3>Apparence</h3><div class="pc-segments" role="group" aria-label="Thème">'
      + '<button type="button" data-theme="auto">Automatique</button><button type="button" data-theme="clair">Clair</button>'
      + '<button type="button" data-theme="sombre">Sombre</button></div>'
      + '<p class="pc-note">« Automatique » suit le réglage ' + TELEPHONE + ' (clair le jour, sombre le soir si vous l’avez choisi).'
      + (ANDROID ? ' Changer de thème recharge la page.' : '') + '</p></div>'
      + '<div class="pc-bloc"><h3>Notifications</h3><div class="pc-carte">'
      + '<label class="pc-ligne"><span class="pc-txt">Nouvelles sorties<small>Une notification le samedi matin, quand paraissent les sorties de la semaine.</small></span>'
      + '<span class="pc-inter"><input type="checkbox" role="switch" class="pc-notif"><span></span></span></label>'
      + '</div><p class="pc-etat pc-notif-etat"></p></div>'
      + '<div class="pc-bloc"><h3>Années affichées</h3><div class="pc-carte">' + lignesAnnees() + '</div>'
      + '<p class="pc-note">Par défaut, seule l’année en cours est affichée. Cochez l’an dernier pour retrouver ses sorties.</p></div>'
      + '<div class="pc-bloc"><h3>Surspécialités affichées à l’accueil</h3><div class="pc-carte">' + lignesAffichees + '</div>'
      + '<p class="pc-note">Une surspécialité décochée disparaît de l’accueil. Elle reste dans les résultats de recherche, dans vos favoris et dans « Cette semaine ».</p></div>'
      + '<div class="pc-bloc"><h3>Surspécialités favorites</h3><div class="pc-carte">' + lignesSpecs + '</div>'
      + '<p class="pc-note">Les surspécialités favorites s’affichent en tête de liste. On peut aussi les épingler en touchant la punaise à droite de leur titre.</p></div>'
      + '<div class="pc-bloc"><h3>Avertissement</h3><div class="pc-carte"><div class="pc-ligne"><span class="pc-txt">'
      + AVERTISSEMENT + '</span></div></div></div>'
      + '<div class="pc-bloc"><h3>Sources des informations</h3><div class="pc-carte"><div class="pc-ligne"><span class="pc-txt">'
      + 'Chaque fiche résume une publication scientifique ou une recommandation de société savante. Sa référence et le lien vers '
      + 'l’article d’origine figurent dans la fiche, rubrique « Source ».</span></div></div></div>'
      + '<div class="pc-bloc"><h3>À propos</h3><div class="pc-carte">'
      + '<div class="pc-ligne"><a href="https://pausecardio.fr/methode/">Comment Pause Cardio est fabriqué</a><span aria-hidden="true">›</span></div>'
      + '<div class="pc-ligne"><a href="https://pausecardio.fr/confidentialite/">Politique de confidentialité</a><span aria-hidden="true">›</span></div>'
      + '<div class="pc-ligne"><a href="mailto:contact@pausecardio.fr?subject=Pause%20Cardio%20(application)">Signaler une erreur ou nous écrire</a><span aria-hidden="true">›</span></div>'
      + '<div class="pc-ligne"><span class="pc-txt">Version ' + echapper(window.__pcVersion || '') + '</span></div>'
      + '</div></div>'
      + '</div>';
    document.body.appendChild(voile);

    voile.addEventListener('click', function (e) { if (e.target === voile) fermerReglages(); });
    voile.querySelector('.pc-fermer').addEventListener('click', fermerReglages);
    voile.querySelectorAll('input[data-spec]').forEach(function (i) {
      i.addEventListener('change', function () { basculerSuivie(i.dataset.spec, i.checked); });
    });
    voile.querySelectorAll('input[data-affiche]').forEach(function (i) {
      i.addEventListener('change', function () {
        if (!i.checked && masquees.size >= sections().length - 1) {
          i.checked = true; annoncer('Gardez au moins une surspécialité à l’accueil'); return;
        }
        basculerAffichee(i.dataset.affiche, i.checked);
      });
    });
    voile.querySelectorAll('input[data-annee]').forEach(function (i) {
      i.addEventListener('change', function () {
        var voulues = Array.prototype.slice.call(voile.querySelectorAll('input[data-annee]'))
          .filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.annee; });
        if (!voulues.length) { i.checked = true; annoncer('Gardez au moins une année affichée'); return; }
        garderListe('pc-appli-annees', voulues);
        appliquerAnnees(voulues);
      });
    });

    voile.querySelectorAll('.pc-segments button').forEach(function (b) {
      b.addEventListener('click', function () { choisirTheme(b.dataset.theme); peindreTheme(); });
    });
    peindreTheme();

    var inter = voile.querySelector('.pc-notif'), etat = voile.querySelector('.pc-notif-etat');
    function dire(t) { etat.textContent = t; }
    function peindreNotif() {
      if (!notifDisponibles()) {
        inter.checked = false; inter.disabled = true;
        dire('Les notifications arrivent dans une prochaine version de l’application.');
        return;
      }
      inter.disabled = false;
      inter.checked = lire('pc-appli-notif') === 'oui';
      dire(inter.checked ? 'Activées sur ce téléphone.' : '');
    }
    inter.addEventListener('change', function () {
      if (inter.checked) {
        inter.disabled = true; dire('Activation…');
        activerNotif().then(function (r) {
          inter.disabled = false;
          if (r === 'ok') { inter.checked = true; dire('Activées sur ce téléphone.'); }
          else if (r === 'refus') { inter.checked = false; dire(ANDROID ? 'Le téléphone refuse les notifications pour Pause Cardio : ouvrez Paramètres › Applications › Pause Cardio › Notifications pour les autoriser.'
            : 'L’iPhone refuse les notifications pour Pause Cardio : ouvrez Réglages › Notifications › Pause Cardio pour les autoriser.'); }
          else { inter.checked = false; dire('L’activation n’a pas abouti. Réessayez dans un instant.'); }
        });
      } else {
        couperNotif().then(function () { dire('Désactivées.'); });
      }
    });
    voile.pcPeindre = peindreNotif;
    return voile;
  }
  // Thème : c'est l'application (code natif) qui impose clair ou sombre à toute la page,
  // ce qui bascule le thème du site sans le modifier. Le choix est gardé par l'application.
  var themeChoisi = window.__pcTheme || 'auto';
  function choisirTheme(t) {
    themeChoisi = t;
    natif('pcTheme', t);
  }
  function peindreTheme() {
    document.querySelectorAll('.pc-segments button[data-theme]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.theme === themeChoisi ? 'true' : 'false');
    });
  }

  function ouvrirReglages() {
    fermerSemaine();
    if (!feuille) feuille = batirReglages();
    peindreSuivies();
    peindreMasquees();
    feuille.querySelectorAll('input[data-annee]').forEach(function (i) {
      var p = document.querySelector('.chip.yr[data-v="' + i.dataset.annee + '"]');
      i.checked = !!(p && p.getAttribute('aria-pressed') === 'true');
    });
    feuille.pcPeindre();
    feuille.hidden = false;
    requestAnimationFrame(function () { feuille.classList.add('ouvert'); });
    peindreOnglets();
  }
  function fermerReglages() {
    if (!feuille || feuille.hidden) return;
    feuille.classList.remove('ouvert');
    setTimeout(function () { feuille.hidden = true; peindreOnglets(); }, 220);
  }
  function reglagesOuverts() { return feuille && !feuille.hidden; }

  // ---------- années affichées (les puces du site sont masquées dans l'appli) ----------
  function pucesAnnees() { return Array.prototype.slice.call(document.querySelectorAll('.chip.yr[data-v]')); }
  function lignesAnnees() {
    return pucesAnnees().map(function (p) {
      return '<label class="pc-ligne"><span class="pc-txt">' + p.dataset.v + '</span>'
        + '<span class="pc-inter"><input type="checkbox" role="switch" data-annee="' + p.dataset.v + '"><span></span></span></label>';
    }).join('');
  }
  // on passe par les puces du site : c'est lui qui filtre et recompte
  function appliquerAnnees(voulues) {
    pucesAnnees().forEach(function (p) {
      var veut = voulues.indexOf(p.dataset.v) !== -1;
      var est = p.getAttribute('aria-pressed') === 'true';
      if (veut !== est) p.click();
    });
    rendreFilPlusTard();
  }
  function reprendreAnnees() {
    var connues = pucesAnnees().map(function (p) { return p.dataset.v; });
    var gardees = lireListe('pc-appli-annees').filter(function (v) { return connues.indexOf(v) !== -1; });
    if (gardees.length) appliquerAnnees(gardees);   // sinon : réglage du site, l'année en cours seule
  }

  // ---------- feuille « Cette semaine » (reprend le bandeau du site, masqué dans l'appli) ----------
  var feuilleSem = null;
  function itemsSemaine() { return Array.prototype.slice.call(document.querySelectorAll('.recent .r-item')); }
  function signatureSemaine() { var h = document.querySelector('.recent-h'); return h ? h.textContent.trim() : ''; }
  function titreItem(item) {
    var t = item.querySelector('.r-txt');
    return t && t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.nodeValue.trim() : '';
  }
  function carteDe(item) {
    var titre = titreItem(item);
    var cartes = document.querySelectorAll('article.card');
    for (var i = 0; i < cartes.length; i++) {
      var t = cartes[i].querySelector('.art-title');
      if (t && t.textContent.trim() === titre) return cartes[i];
    }
    return null;
  }
  function echapper(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function remplirSemaine() {
    var h = document.querySelector('.recent-h');
    var titre = h && h.querySelector('b') ? h.querySelector('b').textContent : 'Cette semaine';
    var sous = h && h.querySelector('.d') ? h.querySelector('.d').textContent : '';
    var items = itemsSemaine();
    var lignes = items.map(function (it, i) {
      var point = it.querySelector('.r-dot');
      var fr = it.querySelector('.r-fr');
      var coul = point ? point.style.background : '';
      var carte = carteDe(it);
      var sec = carte && document.querySelector('section.spec[data-spec="' + carte.dataset.spec + '"]');
      return '<button type="button" class="pc-sem-item" data-i="' + i + '" style="--pc-coul:' + coul + '">'
        + '<span class="pc-point" style="background:' + coul + '"></span>'
        + '<span class="pc-sem-t">' + (sec ? '<span class="pc-sem-spec">' + echapper(nomSpec(sec)) + '</span>' : '')
        + echapper(titreItem(it))
        + (fr ? '<span class="pc-sem-fr">' + echapper(fr.textContent) + '</span>' : '') + '</span>'
        + '<span class="pc-chev" aria-hidden="true">›</span></button>';
    }).join('');
    feuilleSem.querySelector('.pc-feuille').innerHTML =
      '<div class="pc-feuille-h"><h2>' + echapper(titre) + (sous ? '<span class="pc-sous">' + echapper(sous) + '</span>' : '')
      + '</h2><button type="button" class="pc-fermer">Terminé</button></div>'
      + '<div class="pc-bloc">' + (items.length
        ? '<div class="pc-carte">' + lignes + '</div><p class="pc-note">Les sorties du dernier courriel. Touchez un article pour ouvrir sa fiche.</p>'
        : '<p class="pc-note">Aucune sortie d’ampleur cette semaine.</p>') + '</div>';
    feuilleSem.querySelector('.pc-fermer').addEventListener('click', fermerSemaine);
    feuilleSem.querySelectorAll('.pc-sem-item').forEach(function (b) {
      b.addEventListener('click', function () { ouvrirArticle(items[Number(b.dataset.i)]); });
    });
  }
  function ouvrirArticle(item) {
    if (!item) return;
    fermerSemaine();
    var carte = carteDe(item);
    if (carte) ouvrirVolet(carte);   // la fiche s'ouvre dans le volet, sans quitter l'écran
    else item.click();
  }
  function ouvrirSemaine() {
    fermerReglages();
    if (!feuilleSem) {
      feuilleSem = document.createElement('div');
      feuilleSem.className = 'pc-reglages';
      feuilleSem.hidden = true;
      feuilleSem.innerHTML = '<div class="pc-feuille" role="dialog" aria-modal="true" aria-label="Cette semaine"></div>';
      feuilleSem.addEventListener('click', function (e) { if (e.target === feuilleSem) fermerSemaine(); });
      document.body.appendChild(feuilleSem);
    }
    remplirSemaine();
    garder('pc-appli-semaine', signatureSemaine());
    feuilleSem.hidden = false;
    requestAnimationFrame(function () { feuilleSem.classList.add('ouvert'); });
    peindreOnglets();
  }
  function fermerSemaine() {
    if (!feuilleSem || feuilleSem.hidden) return;
    feuilleSem.classList.remove('ouvert');
    setTimeout(function () { feuilleSem.hidden = true; peindreOnglets(); }, 220);
  }
  function semaineOuverte() { return feuilleSem && !feuilleSem.hidden; }

  // ---------- barre d'onglets ----------
  var ICONES = {
    accueil: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
    favoris: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/>',
    lus: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.4l2.6 2.6 5-5.2"/>',
    semaine: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3.5v3M15.5 3.5v3M8 13.2h3M8 16.6h7"/>',
    reglages: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
  };
  var LIBELLES = { accueil: 'Accueil', favoris: 'Favoris', lus: 'Lus', semaine: 'Cette semaine', reglages: 'Réglages' };

  function puce(f) { return document.querySelector('.chip[data-f="' + f + '"]'); }
  function puceActive(f) { var p = puce(f); return !!(p && p.getAttribute('aria-pressed') === 'true'); }
  function champ() { return document.getElementById('q'); }
  function effacerRecherche() {
    var q = champ();
    if (q && q.value) { var b = document.getElementById('qclear'); if (b) b.click(); else { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); } }
  }
  function vueTout() {
    if (puceActive('fav')) puce('fav').click();
    if (puceActive('lus')) puce('lus').click();
  }

  function ongletCourant() {
    if (reglagesOuverts()) return 'reglages';
    if (semaineOuverte()) return 'semaine';
    if (puceActive('fav')) return 'favoris';
    if (puceActive('lus')) return 'lus';
    return 'accueil';
  }
  function peindreOnglets() {
    var courant = ongletCourant();
    document.querySelectorAll('.pc-onglets button').forEach(function (b) {
      b.setAttribute('aria-current', b.dataset.onglet === courant ? 'true' : 'false');
    });
    var nf = document.getElementById('nfav');
    pastille('favoris', nf ? parseInt(nf.textContent, 10) || 0 : 0);
    // pas de pastille sur « Lus » : le nombre d'articles lus n'appelle aucune action
    // la pastille de « Cette semaine » s'éteint dès que la liste du jour a été consultée
    var sig = signatureSemaine();
    pastille('semaine', sig && sig !== lire('pc-appli-semaine') ? itemsSemaine().length : 0);
  }
  function pastille(onglet, n) {
    var b = document.querySelector('.pc-onglets button[data-onglet="' + onglet + '"] .pc-icone');
    if (!b) return;
    var p = b.querySelector('.pc-pastille');
    if (!n) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('span'); p.className = 'pc-pastille'; b.appendChild(p); }
    p.textContent = n > 99 ? '99+' : String(n);
  }

  function choisir(onglet) {
    if (onglet === 'reglages') { if (reglagesOuverts()) fermerReglages(); else ouvrirReglages(); return; }
    if (onglet === 'semaine') { if (semaineOuverte()) fermerSemaine(); else ouvrirSemaine(); return; }
    var deja = ongletCourant() === onglet;
    fermerReglages();
    fermerSemaine();
    if (onglet === 'accueil') {
      effacerRecherche(); vueTout();
      document.querySelectorAll('section.spec.pc-montree').forEach(function (s) { s.classList.remove('pc-montree'); });
      if (deja) { specChoisie = null; filMax = 20; }
      rendreFil();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (onglet === 'favoris' || onglet === 'lus') {
      effacerRecherche();
      var f = onglet === 'favoris' ? 'fav' : 'lus';
      if (!puceActive(f)) puce(f).click();
      allerA(document.getElementById('resbar') || document.getElementById('filters'));
    }
    peindreOnglets();
  }

  function poserOnglets() {
    if (document.querySelector('.pc-onglets')) return;
    var nav = document.createElement('nav');
    nav.className = 'pc-onglets';
    nav.setAttribute('aria-label', 'Navigation');
    nav.innerHTML = ['accueil', 'favoris', 'semaine', 'lus', 'reglages'].map(function (o) {
      return '<button type="button" data-onglet="' + o + '"><span class="pc-icone"><svg viewBox="0 0 24 24" fill="none" '
        + 'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        + ICONES[o] + '</svg></span>' + LIBELLES[o] + '</button>';
    }).join('');
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-onglet]');
      if (b) choisir(b.dataset.onglet);
    });
    document.body.appendChild(nav);

    // la rangée « Lecture » du site (Mes favoris, Lus) fait doublon avec les onglets
    var f = puce('fav');
    if (f && f.closest('.row')) f.closest('.row').classList.add('pc-masque');

    // l'onglet suit l'état du site : puces, recherche, compteurs
    var veille = new MutationObserver(function () { peindreOnglets(); appliquerMode(); rendreFilPlusTard(); });
    ['fav', 'lus'].forEach(function (k) { var p = puce(k); if (p) veille.observe(p, { attributes: true, attributeFilter: ['aria-pressed'] }); });
    ['nfav', 'nlus'].forEach(function (id) { var n = document.getElementById(id); if (n) veille.observe(n, { childList: true, characterData: true, subtree: true }); });
    // la liste de la semaine arrive après coup (semaine.json) : on repeint la pastille
    var recent = document.querySelector('.recent');
    if (recent) veille.observe(recent, { childList: true, subtree: true, characterData: true });
    peindreOnglets();
  }

  // ---------- lecture sans réseau ----------
  // Quand le téléphone n'a pas de réseau, le code natif affiche la dernière copie du site
  // gardée sur le téléphone, marquée par window.__pcHorsLigne (date de la copie).
  function poserBandeauHorsLigne() {
    if (window.__pcHorsLigne === undefined || document.querySelector('.pc-hors-ligne')) return;
    var b = document.createElement('div');
    b.className = 'pc-hors-ligne';
    b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>Hors connexion.</b> Vous lisez les fiches enregistrées sur ce téléphone'
      + (window.__pcHorsLigne ? ' le ' + echapper(window.__pcHorsLigne) : '') + '. Les liens vers les revues demandent le réseau.</span>'
      + '<button type="button">Réessayer</button>';
    b.querySelector('button').addEventListener('click', function () { location.href = 'https://pausecardio.fr/'; });
    var tete = document.querySelector('header.site-head');
    if (tete && tete.parentNode) tete.parentNode.insertBefore(b, tete);
    else document.body.insertBefore(b, document.body.firstChild);
  }

  // ---------- accueil « Le fil » (proposition 2, retenue le 29/11/2026 ; revue le 30/11) ----------
  // En haut, une pastille par surspécialité (épinglées d'abord, anneau coloré s'il y a du
  // nouveau cette semaine), puis les dernières parutions, toutes surspécialités mêlées, de la
  // plus récente à la plus ancienne. Toucher une pastille la coche : la liste dessous ne montre
  // plus que ses articles, sans changer de page ; la toucher à nouveau (ou « Tout ») revient à
  // l'ensemble. Le bloc « Cette semaine » n'est plus à l'accueil : il a son onglet.
  // Toucher un article ouvre sa fiche dans le volet. Les tiroirs du site restent la vue des
  // recherches, Favoris et Lus.
  var COURTS = { rythmo: 'Rythmo.', interv: 'Interv.', imagerie: 'Imagerie', ic: 'Insuff. card.', usic: 'USIC',
    cmh: 'Cardiomyo.', prev: 'Prévention', sport: 'Sport', onco: 'Onco.' };
  var MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var specChoisie = null;
  var filMax = 20;

  function anneesChoisies() {
    var a = pucesAnnees().filter(function (p) { return p.getAttribute('aria-pressed') === 'true'; }).map(function (p) { return p.dataset.v; });
    return a.length ? a : pucesAnnees().slice(0, 1).map(function (p) { return p.dataset.v; });
  }
  function couleurDe(code) {
    var s = document.querySelector('section.spec[data-spec="' + code + '"]');
    return s ? couleurSpec(s) : 'var(--text-muted)';
  }
  function texte(html) { var d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent.trim(); }
  function dateCourte(iso) {
    if (!iso) return '';
    var p = iso.split('-').map(Number);
    return (p[2] === 1 ? '1er' : p[2]) + ' ' + MOIS_COURTS[p[1] - 1];
  }

  function appliquerMode() {
    var corps = document.body;
    var fil = !corps.classList.contains('searching') && !corps.classList.contains('vue-part');
    if (corps.classList.contains('pc-accueil-fil') !== fil) corps.classList.toggle('pc-accueil-fil', fil);
  }
  function choisirSpec(code) {
    specChoisie = specChoisie === code ? null : code;
    filMax = 20;
    rendreFil();
  }
  function ouvrirCarte(carte) { ouvrirVolet(carte); }

  // ---------- volet de lecture (volet A, retenu le 30/11/2026 après essai du volet B) ----------
  // Toucher un article, où qu'il soit (fil, « Cette semaine », recherche, Favoris, Lus), ouvre
  // sa fiche dans un volet qui monte du bas, sans quitter l'écran. Ordre de lecture (décision
  // du 30/11/2026) : l'accroche, le titre d'origine, la ligne revue · date · type, le résultat
  // principal, « En pratique », le résumé, puis les parties de la fiche repliées (Question clinique, Méthode,
  // Résultats clés, Limites, Auteurs), qu'un appui déplie. La source reste toujours visible. Le contenu est repris tel quel de
  // la carte du site.
  var PLIE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" '
    + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var volet = null, carteVolet = null;

  function compter(chemin, titre) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: chemin, title: titre, event: true }); } catch (e) {}
  }

  function batirVolet() {
    var v = document.createElement('div');
    v.className = 'pc-volet';
    v.hidden = true;
    v.innerHTML = '<div class="pc-volet-fond"></div>'
      + '<div class="pc-volet-feuille" role="dialog" aria-modal="true" aria-label="Fiche de l’article"><div class="pc-volet-defile"></div></div>'
      + '<div class="pc-v-actions">'
      + '<button type="button" class="pc-v-lu" aria-label="Marquer comme lu"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"></circle><path d="M8.2 12.4l2.6 2.6 5-5.2"></path></svg></button>'
      + '<button type="button" class="pc-v-fav" aria-label="Ajouter aux favoris"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"></path></svg></button>'
      + '<button type="button" class="pc-v-part" aria-label="Partager"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"></path><path d="M6 11.5H5v9h14v-9h-1"></path></svg></button>'
      + '<a class="pc-v-orig" target="_blank" rel="noopener">Article original <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7"></path></svg></a>'
      + '</div>';
    document.body.appendChild(v);
    v.querySelector('.pc-volet-fond').addEventListener('click', fermerVolet);
    v.querySelector('.pc-v-lu').addEventListener('click', function () {
      var b = carteVolet && carteVolet.querySelector('.lu-chk'); if (b) b.click(); peindreActionsVolet();
    });
    v.querySelector('.pc-v-fav').addEventListener('click', function () {
      var b = carteVolet && carteVolet.querySelector('.fav-btn'); if (b) b.click(); peindreActionsVolet();
    });
    v.querySelector('.pc-v-part').addEventListener('click', function () {
      var b = carteVolet && carteVolet.querySelector('.btn.partage'); if (b) b.click();
    });
    // glisser la tête du volet vers le bas le referme
    var feuille = v.querySelector('.pc-volet-feuille'), defile = v.querySelector('.pc-volet-defile');
    var depart = null, ecart = 0;
    feuille.addEventListener('touchstart', function (e) {
      depart = defile.scrollTop <= 0 ? e.touches[0].clientY : null; ecart = 0;
    }, { passive: true });
    feuille.addEventListener('touchmove', function (e) {
      if (depart === null) return;
      ecart = Math.max(0, e.touches[0].clientY - depart);
      if (ecart > 0) feuille.style.transform = 'translateY(' + ecart + 'px)';
    }, { passive: true });
    feuille.addEventListener('touchend', function () {
      if (depart === null) return;
      feuille.style.transform = '';
      if (ecart > 110) fermerVolet();
      depart = null;
    });
    return v;
  }

  function peindreActionsVolet() {
    if (!volet || !carteVolet) return;
    var lu = carteVolet.classList.contains('lu'), fav = carteVolet.classList.contains('fav');
    var bl = volet.querySelector('.pc-v-lu'), bf = volet.querySelector('.pc-v-fav');
    bl.setAttribute('aria-pressed', lu ? 'true' : 'false');
    bl.setAttribute('aria-label', lu ? 'Remettre en non lu' : 'Marquer comme lu');
    bf.setAttribute('aria-pressed', fav ? 'true' : 'false');
    bf.setAttribute('aria-label', fav ? 'Retirer des favoris' : 'Ajouter aux favoris');
  }

  function ouvrirVolet(carte) {
    if (!carte) return;
    if (!volet) volet = batirVolet();
    carteVolet = carte;
    var sec = carte.closest('section.spec');
    var coul = sec ? couleurSpec(sec) : 'var(--text-muted)';
    var sub = carte.querySelector('.art-sub'), titre = carte.querySelector('.art-title');
    var fr = carte.querySelector('.art-fr');
    var cle = carte.querySelector('.cle'), verdict = carte.querySelector('.verdict'), sum = carte.querySelector('.sum');
    var fiche = carte.querySelector('.fiche');
    var reco = carte.classList.contains('reco');

    var resume = sum ? '<section class="pc-v-partie"><h3>Résumé</h3><p>' + sum.innerHTML + '</p></section>' : '';
    var pratique = '';
    if (verdict) {
      var v = verdict.cloneNode(true); var b = v.querySelector('b'); if (b) b.remove();
      pratique = '<section class="pc-v-partie"><h3 style="color: color-mix(in srgb, ' + coul + ' 72%, var(--pc-mix, #000))">En pratique</h3><p>'
        + v.innerHTML.replace(/^\s*:?\s*/, '') + '</p></section>';
    }
    var plis = [];   // [titre, html]
    if (fiche) {
      var courant = null;
      Array.prototype.forEach.call(fiche.children, function (el) {
        if (el.tagName === 'H4') { courant = [el.textContent.trim(), '']; plis.push(courant); }
        else if (courant && !el.classList.contains('sig') && !el.classList.contains('verdict')) courant[1] += el.outerHTML;
      });
    }
    plis = plis.filter(function (p) { return texte(p[1]); });
    var signature = fiche && fiche.querySelector('.sig');
    var liens = Array.prototype.slice.call(carte.querySelectorAll('.actions a[href^="http"]'));
    // La source, toujours visible (règle 1.4.1 d'Apple : les informations médicales doivent
    // citer leurs sources, faciles à trouver) : titre d'origine, revue et date, liens.
    var repere = sub ? sub.textContent.split(' · ') : [];
    var source = liens.length ? '<section class="pc-v-partie pc-v-source"><h3>Source</h3><p>'
      + echapper(titre ? titre.textContent.trim().replace(/[.\s]+$/, '') + '. ' : '')
      + '<i>' + echapper(repere[0] || '') + '</i>' + (repere[1] ? ', ' + echapper(repere[1]) : '') + '.</p>'
      + liens.map(function (a) {
          var site = a.hostname.replace(/^www\./, '');
          return '<a class="pc-v-lien" href="' + echapper(a.href) + '" target="_blank" rel="noopener"><span>'
            + echapper(a.textContent.replace(/\s*↗\s*$/, '').trim()) + '<small>' + echapper(site) + '</small></span><span aria-hidden="true">↗</span></a>';
        }).join('') + '</section>' : '';
    plis.push(['Auteurs', '<p class="pc-v-auteurs" data-carte="' + echapper(carte.id) + '">Chargement de la liste…</p>']);

    var avecFr = fr && fr.textContent.trim();
    var html = '<div class="pc-v-tete">'
      + '<div class="pc-v-poignee" aria-hidden="true"></div>'
      + '<button type="button" class="pc-v-fermer" aria-label="Fermer la fiche">×</button>'
      + '<p class="pc-v-sur" style="color: color-mix(in srgb, ' + coul + ' 72%, var(--pc-mix, #000))">' + echapper(sec ? nomSpec(sec) : '') + '</p>'
      + '<h2 class="pc-v-titre">' + echapper(avecFr ? fr.textContent : (titre ? titre.textContent : '')) + '</h2>'
      + (titre && avecFr ? '<p class="pc-v-orig-titre">' + echapper(titre.textContent) + '</p>' : '')
      + (sub ? '<p class="pc-v-meta">' + echapper(sub.textContent) + '</p>' : '')
      + '</div>'
      + '<div class="pc-v-corps">'
      + (cle && cle.textContent.trim() ? '<div class="pc-v-cle"><span>Résultat principal</span>' + cle.innerHTML + '</div>' : '')
      + pratique + source + resume
      + (plis.length ? '<div class="pc-v-plis">' + plis.map(function (p) {
          return '<details class="pc-v-pli"><summary>' + echapper(p[0]) + PLIE + '</summary><div class="pc-v-partie">' + p[1] + '</div></details>';
        }).join('') + '</div>' : '')
      + (signature ? '<p class="pc-v-sig">' + echapper(signature.textContent) + '</p>' : '')
      + '</div>';

    var defile = volet.querySelector('.pc-volet-defile');
    defile.innerHTML = html;
    try { defile.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { defile.scrollTop = 0; }
    defile.onscroll = null;
    defile.querySelectorAll('.pc-v-pli').forEach(function (d) {
      d.addEventListener('toggle', function () { var p = d.querySelector('.pc-v-auteurs'); if (d.open && p) remplirAuteurs(p, carte); });
    });
    volet.querySelector('.pc-volet-feuille').classList.toggle('pc-reco', reco);
    defile.querySelector('.pc-v-fermer').addEventListener('click', fermerVolet);
    var orig = volet.querySelector('.pc-v-orig');
    if (liens.length) { orig.href = liens[0].href; orig.hidden = false; } else orig.hidden = true;
    peindreActionsVolet();
    volet.hidden = false;
    // un élément masqué garde sa position de défilement : on remonte une fois le volet visible
    try { defile.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { defile.scrollTop = 0; }
    racine.classList.add('pc-volet-ouvert');
    requestAnimationFrame(function () { volet.classList.add('ouvert'); });
    compter('fiche/' + carte.id, titre ? titre.textContent : carte.id);
  }

  // ---------- auteurs de l'article (PubMed) ----------
  // Les cartes du site ne portent pas les auteurs : l'appli va les chercher dans PubMed
  // (service public de la bibliothèque de médecine américaine), seulement quand le lecteur
  // déplie « Auteurs », puis les garde sur le téléphone. L'article est retrouvé par son
  // numéro PubMed, sinon par son DOI, sinon par son titre exact.
  var EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
  function memoireAuteurs() { try { return JSON.parse(lire('pc-appli-auteurs') || '{}'); } catch (e) { return {}; } }
  function pubmed(chemin) {
    return fetch(EUTILS + chemin + '&retmode=json&tool=pausecardio').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function trouverPmid(carte) {
    var hrefs = Array.prototype.map.call(carte.querySelectorAll('a[href]'), function (a) { try { return decodeURIComponent(a.href); } catch (e) { return a.href; } });
    for (var i = 0; i < hrefs.length; i++) { var m = hrefs[i].match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/); if (m) return Promise.resolve(m[1]); }
    var doi = null;
    for (var j = 0; j < hrefs.length && !doi; j++) { var d = hrefs[j].match(/\b(10\.\d{4,9}\/[^\s?#&]+)/); if (d) doi = d[1].replace(/[.)]+$/, ''); }
    var titre = carte.querySelector('.art-title');
    var tout = hrefs.join(' ');
    var essais = [];
    if (doi) essais.push(encodeURIComponent(doi) + '%5Bdoi%5D');
    // The Lancet : identifiant « PII » dans l'adresse
    var pii = tout.match(/PII(S[0-9X]{4}-[0-9X]{4}\(\d{2}\)[0-9X-]+)/i);
    if (pii) essais.push(encodeURIComponent(pii[1]) + '%5Baid%5D');
    // revues d'Oxford (EHJ, Europace…) : volume et première page
    var oup = tout.match(/academic\.oup\.com\/(eurheartj|europace|eurjpc|ejcts|ehjcvp|ehjqcco|ehjci)\/article\/(\d+)\/[^/]+\/(\w+)/);
    var REVUES = { eurheartj: 'Eur Heart J', europace: 'Europace', eurjpc: 'Eur J Prev Cardiol', ejcts: 'Eur J Cardiothorac Surg',
      ehjcvp: 'Eur Heart J Cardiovasc Pharmacother', ehjqcco: 'Eur Heart J Qual Care Clin Outcomes', ehjci: 'Eur Heart J Cardiovasc Imaging' };
    if (oup) essais.push(encodeURIComponent('"' + REVUES[oup[1]] + '"[ta] AND ' + oup[2] + '[vi] AND ' + oup[3] + '[pg]'));
    // en dernier recours, les mots du titre (accepté seulement si un seul article répond)
    if (titre) essais.push(encodeURIComponent(titre.textContent.replace(/[()[\]{}:;"“”«»\/,.?!]+/g, ' ').replace(/\s+/g, ' ').trim()) + '%5Bti%5D');
    return essais.reduce(function (p, terme) {
      return p.then(function (trouve) {
        if (trouve) return trouve;
        return pubmed('esearch.fcgi?db=pubmed&term=' + terme).then(function (j) {
          var ids = (j.esearchresult && j.esearchresult.idlist) || [];
          return ids.length === 1 ? ids[0] : null;
        });
      });
    }, Promise.resolve(null));
  }
  function ecrireAuteurs(p, liste) {
    if (!liste || !liste.length) { p.textContent = 'Auteurs introuvables dans PubMed : voir l’article original.'; return; }
    var personnes = liste.filter(function (a) { return a.t !== 'C'; }).length;
    p.innerHTML = (personnes > 1 ? '<span class="pc-v-auteurs-n">' + personnes + ' auteurs</span>' : '')
      + echapper(liste.map(function (a) { return a.n; }).join(', ')) + '.';
  }
  function remplirAuteurs(p, carte) {
    if (p.dataset.fait) return;
    p.dataset.fait = '1';
    var memo = memoireAuteurs();
    if (memo[carte.id]) { ecrireAuteurs(p, memo[carte.id]); return; }
    trouverPmid(carte).then(function (pmid) {
      if (!pmid) return null;
      return pubmed('esummary.fcgi?db=pubmed&id=' + pmid).then(function (j) {
        var r = j.result && j.result[pmid];
        return ((r && r.authors) || []).map(function (a) { return { n: a.name, t: a.authtype === 'CollectiveName' ? 'C' : 'A' }; });
      });
    }).then(function (liste) {
      ecrireAuteurs(p, liste);
      if (liste && liste.length) { var m = memoireAuteurs(); m[carte.id] = liste; garder('pc-appli-auteurs', JSON.stringify(m)); }
    }).catch(function () {
      delete p.dataset.fait;
      p.textContent = 'Liste des auteurs indisponible pour le moment (réseau ?). Repliez puis dépliez pour réessayer.';
    });
  }

  function fermerVolet() {
    if (!volet || volet.hidden) return;
    volet.classList.remove('ouvert');
    racine.classList.remove('pc-volet-ouvert');
    setTimeout(function () { volet.hidden = true; rendreFilPlusTard(); }, 260);
  }

  // Dans l'appli, toucher la ligne d'un article (listes du site : recherche, Favoris, Lus,
  // page d'une surspécialité) ouvre aussi le volet, au lieu de déplier la fiche sur place.
  document.addEventListener('click', function (e) {
    var ligne = e.target.closest && e.target.closest('.artrow');
    if (!ligne || !racine.classList.contains('pc-appli') || !document.querySelector('.pc-onglets')) return;
    var carte = ligne.closest('article.card');
    if (!carte) return;
    e.preventDefault();
    e.stopPropagation();
    ouvrirVolet(carte);
  }, true);

  var minuterieFil = null;
  function rendreFilPlusTard() { clearTimeout(minuterieFil); minuterieFil = setTimeout(rendreFil, 120); }

  function rendreFil() {
    var fil = document.querySelector('.pc-fil');
    if (!fil) return;
    var annees = anneesChoisies();
    // les articles lus quittent l'accueil (décision du 30/11/2026) : ils restent dans l'onglet Lus
    var toutes = Array.prototype.slice.call(document.querySelectorAll('article.card[data-spec]')).filter(function (c) {
      return annees.indexOf(c.dataset.year) !== -1 && !masquees.has(c.dataset.spec);
    });
    var cartes = toutes.filter(function (c) { return !c.classList.contains('lu'); });
    var nouveautes = new Set(itemsSemaine().map(function (it) { var c = carteDe(it); return c && c.dataset.spec; }).filter(Boolean));
    if (specChoisie && (masquees.has(specChoisie) || !document.querySelector('section.spec[data-spec="' + specChoisie + '"]'))) specChoisie = null;

    // pastilles : surspécialités affichées, épinglées d'abord, puis de la plus fournie à la
    // moins fournie (la règle du site), pour qu'une pastille désépinglée reprenne sa place
    var nombre = {};
    cartes.forEach(function (c) { nombre[c.dataset.spec] = (nombre[c.dataset.spec] || 0) + 1; });
    var rangees = sections().filter(function (s) { return !masquees.has(s.dataset.spec); }).map(function (s, i) { return [s, i]; });
    rangees.sort(function (a, b) {
      var pa = suivies.has(a[0].dataset.spec) ? 0 : 1, pb = suivies.has(b[0].dataset.spec) ? 0 : 1;
      return pa - pb || (nombre[b[0].dataset.spec] || 0) - (nombre[a[0].dataset.spec] || 0) || a[1] - b[1];
    });
    var pastilles = rangees.map(function (r) { return r[0]; }).map(function (s) {
      var code = s.dataset.spec;
      var n = nombre[code] || 0;
      var choisie = code === specChoisie;
      return '<button type="button" class="pc-pastille-spec' + (nouveautes.has(code) || suivies.has(code) ? ' pc-vive' : '')
        + (choisie ? ' pc-choisie' : '') + '" aria-pressed="' + choisie + '"'
        + ' data-spec="' + code + '" style="--pc-c:' + couleurSpec(s) + '" aria-label="' + echapper(nomSpec(s) + ', ' + n + ' sorties') + '">'
        + '<span class="pc-anneau"><span class="pc-coeur">' + n + '</span></span>'
        + '<span class="pc-nom">' + echapper(COURTS[code] || nomSpec(s)) + '</span></button>';
    }).join('');

    // dernières parutions, toutes surspécialités ou seulement la pastille cochée
    var secChoisie = specChoisie && document.querySelector('section.spec[data-spec="' + specChoisie + '"]');
    var gardees = specChoisie ? cartes.filter(function (c) { return c.dataset.spec === specChoisie; }) : cartes;
    var triees = gardees.slice().sort(function (a, b) { return (b.dataset.paru || '').localeCompare(a.dataset.paru || ''); });
    var liste = triees.slice(0, filMax).map(function (c) {
      var sec = c.closest('section.spec');
      var fr = c.querySelector('.art-fr'), sub = c.querySelector('.art-sub'), titre = c.querySelector('.art-title');
      var meta = sub ? sub.textContent.split(' · ').filter(function (x, i) { return i !== 1; }).join(' · ') : '';
      return '<button type="button" class="pc-carte-fil' + (c.classList.contains('lu') ? ' pc-lu' : '') + '" data-id="' + echapper(c.id)
        + '" style="--pc-c:' + (sec ? couleurSpec(sec) : '') + '">'
        + '<span class="pc-cf-haut"><span class="pc-cf-spec">' + echapper(sec && !specChoisie ? nomSpec(sec) : '')
        + (c.classList.contains('fav') ? ' ★' : '') + '</span><span class="pc-cf-date">' + dateCourte(c.dataset.paru) + '</span></span>'
        + '<span class="pc-cf-titre">' + echapper(titre ? titre.textContent : (fr ? fr.textContent : '')) + '</span>'
        + (titre && fr && fr.textContent.trim() ? '<span class="pc-cf-fr">' + echapper(fr.textContent) + '</span>' : '')
        + '<span class="pc-cf-meta">' + echapper(meta) + '</span></button>';
    }).join('');

    var tete = secChoisie
      ? '<div class="pc-fil-tete"><h2 class="pc-fil-titre" style="color: color-mix(in srgb, ' + couleurSpec(secChoisie) + ' 72%, var(--pc-mix, #000))">'
        + echapper(nomSpec(secChoisie)) + '</h2>'
        + '<button type="button" class="pc-suivre" aria-pressed="' + suivies.has(specChoisie) + '" aria-label="'
        + echapper((suivies.has(specChoisie) ? 'Retirer des favorites : ' : 'Épingler en tête : ') + nomSpec(secChoisie)) + '">' + EPINGLE + '</button>'
        + '<button type="button" class="pc-tout">Tout</button></div>'
      : '<div class="pc-fil-tete"><h2 class="pc-fil-titre">Dernières parutions</h2></div>';

    var rang = fil.querySelector('.pc-pastilles');
    var gauche = rang ? rang.scrollLeft : 0;
    fil.innerHTML = '<div class="pc-pastilles" role="group" aria-label="Surspécialités">' + pastilles + '</div>' + tete
      + (liste ? '<div class="pc-fil-liste">' + liste + '</div>'
        : '<p class="pc-fil-vide">' + (toutes.some(function (c) { return !specChoisie || c.dataset.spec === specChoisie; })
          ? 'Tout est lu ici. Les articles lus sont dans l’onglet Lus.'
          : 'Aucune sortie dans cette surspécialité pour l’année affichée. Les années se choisissent dans Réglages.') + '</p>')
      + (triees.length > filMax ? '<button type="button" class="pc-plus">Afficher plus</button>' : '');
    fil.querySelector('.pc-pastilles').scrollLeft = gauche;

    fil.querySelectorAll('.pc-pastille-spec').forEach(function (b) {
      b.addEventListener('click', function () { choisirSpec(b.dataset.spec); });
    });
    var tout = fil.querySelector('.pc-tout');
    if (tout) tout.addEventListener('click', function () { choisirSpec(specChoisie); });
    var epingle = fil.querySelector('.pc-fil-tete .pc-suivre');
    if (epingle) epingle.addEventListener('click', function () {
      var code = specChoisie, oui = !suivies.has(code);
      basculerSuivie(code, oui);
      annoncer(oui ? nomSpec(secChoisie) + ' : épinglée en tête' : nomSpec(secChoisie) + ' : retirée des favorites');
      rendreFil();
    });
    fil.querySelectorAll('.pc-carte-fil').forEach(function (b) {
      b.addEventListener('click', function () { var c = document.getElementById(b.dataset.id); if (c) ouvrirCarte(c); });
    });
    var plus = fil.querySelector('.pc-plus');
    if (plus) plus.addEventListener('click', function () { filMax += 20; rendreFil(); });
  }

  function poserFil() {
    if (document.querySelector('.pc-fil')) return;
    var fil = document.createElement('div');
    fil.className = 'pc-fil';
    var recherche = document.querySelector('.searchbar');
    if (recherche && recherche.parentNode) recherche.parentNode.insertBefore(fil, recherche.nextSibling);
    else { var s = sections()[0]; if (s) s.parentNode.insertBefore(fil, s); }
    // la recherche et les listes du site changent la classe du corps de page : on suit
    new MutationObserver(appliquerMode).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    rendreFil();
    appliquerMode();
    // arrivée sur un article précis (lien d'un courriel, partage) : sa fiche s'ouvre dans le volet
    var cible = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cible && cible.classList.contains('card')) setTimeout(function () { ouvrirVolet(cible); }, 400);
  }

  // ---------- mise en place, une fois la page du site construite ----------
  var fait = false;
  function demarrer() {
    if (fait || !document.body) return;
    fait = true;
    poserStyle();
    completerViewport();
    if (!document.querySelector('section.spec')) {
      // page « pas de connexion » de l'appli : elle a son propre bouton
      if (location.protocol !== 'https:') return;
      // page secondaire du site : juste un bouton de retour
      document.body.classList.add('pc-page-annexe');
      poserRetour();
      return;
    }
    apresOuverture(avertirUneFois);
    poserBandeauHorsLigne();
    poserEtoiles();
    peindreMasquees();
    reprendreAnnees();
    poserOnglets();
    poserFil();
    // barre de recherche : libellé court, sans la liste d'exemples du site (demande du 04/12/2026)
    var q = champ(); if (q) q.placeholder = 'Rechercher en français ou en anglais';
    entretenirNotif();
    // Bouton retour d'Android (appelé par le code natif) : referme d'abord la fiche, une
    // feuille, la recherche, la liste Favoris ou Lus, la surspécialité cochée. Renvoie vrai
    // si quelque chose a été refermé ; sinon Android revient en arrière ou quitte l'appli.
    window.__pcRetour = function () {
      // l'avertissement de première ouverture se ferme seulement par « J'ai compris »
      if (document.querySelector('.pc-accueil')) return true;
      if (volet && !volet.hidden) { fermerVolet(); return true; }
      if (reglagesOuverts()) { fermerReglages(); return true; }
      if (semaineOuverte()) { fermerSemaine(); return true; }
      var q = champ();
      if (q && q.value) { effacerRecherche(); return true; }
      if (puceActive('fav') || puceActive('lus')) { choisir('accueil'); return true; }
      if (specChoisie) { choisirSpec(specChoisie); return true; }
      return false;
    };
    // arrivée par une notification : on ouvre directement la liste de la semaine,
    // une fois semaine.json lu par le site
    if (location.hash === '#cette-semaine') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      setTimeout(ouvrirSemaine, 1200);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(demarrer, 0); });
  } else {
    setTimeout(demarrer, 0);
  }
})();

# Fiche App Store — Pause Cardio, version 1.0

Textes et réponses saisis dans App Store Connect pour la version 1.0 (démarches lancées le
04/12/2026 à la demande de Robin, à partir du contenu de la bêta 0.13). Décisions de Robin :
statut UE **non-commerçant**, disponibilité **tous les pays**.

## Identité

| Champ | Valeur proposée | Limite |
|---|---|---|
| Nom | Pause Cardio | 30 |
| Sous-titre | La veille cardio de la semaine | 30 (30) |
| Catégorie principale | Médecine | |
| Catégorie secondaire | Éducation | |
| Prix | Gratuit | |
| Disponibilité | Tous les pays (contenu en français) | |
| Copyright | 2026 Robin Bouchau | |
| URL du site (marketing) | https://pausecardio.fr/ | |
| URL d'assistance | https://pausecardio.fr/methode/ (section « Signaler une erreur », contact@pausecardio.fr) | |
| URL de confidentialité | https://pausecardio.fr/confidentialite/ (en ligne depuis le 29/11/2026) | |

## Texte promotionnel (170 caractères, modifiable sans nouvelle version)

> Chaque samedi, les publications qui comptent en cardiologie : essais pivots, recommandations et grandes méta-analyses, résumés en français.

## Description (4 000 caractères)

> Pause Cardio rassemble chaque semaine les publications qui peuvent changer la pratique en cardiologie : essais randomisés pivots, recommandations des sociétés savantes et grandes méta-analyses. Pas de cohortes anecdotiques : mieux vaut cinq sorties qui comptent que vingt sans intérêt.
>
> CHAQUE ARTICLE, EN DEUX MINUTES
> Chaque carte donne le titre d'origine et une accroche en français. Un appui ouvre la fiche : le résultat principal chiffré (rapports de risque, intervalles de confiance, nombre de sujets à traiter), la rubrique « En pratique » qui dit ce que l'étude change au quotidien, le résumé, puis la question clinique, la méthode, les résultats, les limites, les sources et la liste des auteurs. Le lien vers l'article original figure sur chaque fiche.
>
> NEUF SURSPÉCIALITÉS
> Rythmologie, interventionnel et structurel, imagerie cardiaque, insuffisance cardiaque, USIC et réanimation cardiologique, cardiomyopathies et myocardites, prévention, cardiologie du sport, onco-cardiologie. Touchez une surspécialité pour n'afficher que ses articles ; épinglez celles qui vous concernent pour les garder en tête.
>
> PENSÉ POUR LE TÉLÉPHONE
> • L'onglet « Cette semaine » reprend les sorties du dernier bulletin.
> • Une notification le samedi matin quand les nouvelles fiches paraissent, si vous la demandez.
> • Favoris et articles lus, gardés sur votre téléphone : un article coché « lu » quitte l'accueil et se range dans l'onglet « Lus ».
> • Thème clair ou sombre, au choix ou selon le réglage de l'iPhone.
> • Recherche en français ou en anglais, sigles compris (FA/AF, TAVI, CMH/HCM…).
> • Lecture sans réseau : les fiches restent consultables au bloc, en sous-sol ou en avion.
> • Pendant les grands congrès de cardiologie, mise à jour quotidienne.
>
> UNE MÉTHODE PUBLIQUE
> La sélection part d'une récolte systématique dans PubMed et les grandes revues, jamais de la mémoire. Chaque fiche est rédigée à l'aide de l'IA à partir du résumé de l'article, puis passe une relecture de fidélité, une relecture de langue et un contrôle automatique des chiffres. La méthode complète est publiée sur pausecardio.fr/methode.
>
> SANS COMPTE, SANS PUBLICITÉ
> Gratuit, sans publicité, sans partenariat industriel. Aucun compte à créer.
>
> Pause Cardio s'adresse aux professionnels de santé. Les fiches résument des publications : elles ne remplacent ni la lecture de l'article original ni le jugement clinique, et ne constituent pas un avis médical.

## Mots-clés (100 caractères, séparés par des virgules, sans marques d'autrui)

> cardiologie,veille,essai randomisé,recommandations,méta-analyse,rythmologie,insuffisance cardiaque

(98 caractères. Pas de noms de revues ni de congrès : la règle 2.3.7 d'Apple interdit les marques d'autrui dans les mots-clés.)

## Étiquette « Confidentialité » (Confidentialité de l'app)

Cohérente avec `ios/App/App/PrivacyInfo.xcprivacy` et la page de confidentialité.

| Donnée (catégorie Apple) | Finalité | Associée à l'identité ? | Suivi ? |
|---|---|---|---|
| Identifiants › ID d'appareil (jeton de notification Firebase) | Fonctionnalités de l'app | Non | Non |
| Utilisation › Interactions avec le produit (GoatCounter, sans cookie) | Analyses | Non | Non |
| Coordonnées › Adresse e-mail (seulement si inscription au bulletin) | Fonctionnalités de l'app | Oui | Non |
| Historique de recherche (termes tapés, comptés par GoatCounter) | Analyses | Non | Non |

Aucune donnée de santé, de localisation, de contact, de navigation hors de l'app, aucun identifiant publicitaire. Pas de suivi : pas de fenêtre « Autoriser le suivi ».

## Classification par âge

Répondre « Aucun » partout, sauf : **Informations médicales ou sur les traitements : fréquentes** (l'app est faite de résumés d'études cliniques) et **Sujets de santé ou de bien-être : oui**. Classification obtenue : **16+** (15+ au Brésil). Pas de contenu généré par les utilisateurs, pas d'accès web non filtré (seuls les sites des revues s'ouvrent, dans Safari).

## Union européenne (règlement sur les services numériques)

Statut : **non-commerçant** (appli gratuite, sans publicité ni vente). À confirmer par Robin : en « commerçant », adresse et téléphone seraient affichés publiquement.

## Note pour l'examinateur Apple (en anglais)

> Pause Cardio is a free weekly digest of the most important cardiology publications (pivotal randomized trials, society guidelines, major meta-analyses), written in French for healthcare professionals. Content is updated every Saturday, daily during major cardiology congresses.
>
> The app is more than its website: native tab bar (Home, Favorites, This week, Read, Settings), a reading sheet for each article, subspecialty filters and pinning, light/dark theme setting, author lists retrieved from PubMed, offline reading (the latest content is stored on the device and shown with a "Hors connexion" banner when there is no network), and opt-in push notifications for the weekly release.
>
> No account, no login, no in-app purchase, no advertising, no tracking. No health data is collected: the app publishes literature summaries and provides no medical service.
>
> To test: open Settings (Réglages) › Notifications to enable the weekly notification; turn on Airplane mode after a first launch to see offline reading; on the home screen, tap a subspecialty bubble to filter the list, then the pin next to its title to move it first; tap any article to open its reading sheet; open "Cette semaine" to see the latest weekly list. A medical disclaimer is shown on first launch and stays available in Settings › Avertissement.
>
> Contact: contact@pausecardio.fr

## Captures d'écran (format iPhone 6,9 pouces, 1320 × 2868)

Fabriquées par `node appli/outils/captures.mjs` (navigateur sans fenêtre sur le banc d'essai qui
glisse appli.js dans pausecardio.fr), rangées dans `appli/captures/` :

1. Accueil : pastilles des surspécialités (une épinglée en tête) et dernières parutions.
2. Une surspécialité cochée : seulement ses articles.
3. Une fiche : résultat principal, « En pratique », résumé.
4. L'onglet « Cette semaine ».
5. Réglages : apparence, notifications, années, surspécialités.
6. Thème sombre.

## État de la saisie (04/12/2026)

Fait dans App Store Connect, à la demande de Robin (« coche ce que tu peux à ma place ») :
fiche de la version 1.0.0 (textes, liens, contact, note, publication manuelle, 6 captures,
build 25), sous-titre, catégories Médecine / Éducation, droits sur le contenu (oui, droits
détenus), classification par âge, étiquette de confidentialité publiée (4 données ci-dessus),
statut UE non-commerçant, prix gratuit, disponibilité 174 pays (sans la Chine continentale).

Reste à Robin : la déclaration « Dispositif médical réglementé » (Conformité de l'app) —
réponse proposée **Non** (résumés de publications, ni diagnostic ni traitement) — puis l'envoi
(« Ajouter pour vérification »), seulement sur son feu vert.

## Refus du 12/12/2026 et réponse à Apple

Motif unique : règle 1.4.1, l'examinateur (iPad Air 11 pouces, build 25) n'a pas trouvé les
citations des informations médicales. « Sources » était replié en bas de la fiche. Corrigé le
23/12/2026 : rubrique « Source » toujours visible après « En pratique », et explication dans
Réglages. Réponse envoyée et build 28 renvoyé le 23/12/2026 à 22 h 30, avec l'accord de Robin :

> Hello,
>
> Thank you for your review. We have made the citations much easier to find in the new build.
>
> Every article summary in the app is based on one published study or society guideline. Each summary now shows an always-visible "Source" section with the original title, the journal, the publication date and direct links (publisher page, PubMed, or the society's document). Previously this section was collapsed at the bottom of the page.
>
> Steps to locate the sources:
> 1. Open the app and tap "J'ai compris" on the first-launch notice.
> 2. On the home screen, tap any article.
> 3. Scroll to the "Source" section, right after "En pratique" (In practice).
> 4. Tap a link to open the cited publication. The black "Article original" button at the bottom of the screen, visible at all times, also opens it.
>
> The Settings tab (Réglages) also explains where the information comes from, under "Sources des informations".
>
> Best regards,
> Robin Bouchau

# Fiche App Store — Pause Cardio (projet, à valider par Robin)

Textes et réponses à saisir dans App Store Connect pour la version 1.0. Rien n'est encore
saisi : chaque bloc est à relire, puis je le reporte dans la fiche.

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
> Une ligne repliée donne le titre d'origine et une accroche en français. Un geste la déplie : question clinique, méthode, résultats chiffrés (rapports de risque, intervalles de confiance, nombre de sujets à traiter), limites, et une rubrique « En pratique » qui dit ce que l'étude change au quotidien. Le lien vers l'article original figure sur chaque fiche.
>
> NEUF SURSPÉCIALITÉS
> Rythmologie, interventionnel et structurel, imagerie cardiaque, insuffisance cardiaque, USIC et réanimation cardiologique, cardiomyopathies et myocardites, prévention, cardiologie du sport, onco-cardiologie. Épinglez celles qui vous concernent : elles passent en tête de liste.
>
> PENSÉ POUR LE TÉLÉPHONE
> • L'onglet « Cette semaine » reprend les sorties du dernier bulletin.
> • Une notification le samedi matin quand les nouvelles fiches paraissent, si vous la demandez.
> • Favoris et articles lus, gardés sur votre téléphone.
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

Aucune donnée de santé, de localisation, de contact, de navigation hors de l'app, aucun identifiant publicitaire. Pas de suivi : pas de fenêtre « Autoriser le suivi ».

## Classification par âge

Répondre « Aucun » partout, sauf : **Informations médicales ou sur les traitements : fréquentes** (l'app est faite de résumés d'études cliniques). Pas de contenu généré par les utilisateurs, pas d'accès web non filtré (seuls les sites des revues s'ouvrent, dans Safari).

## Union européenne (règlement sur les services numériques)

Statut : **non-commerçant** (appli gratuite, sans publicité ni vente). À confirmer par Robin : en « commerçant », adresse et téléphone seraient affichés publiquement.

## Note pour l'examinateur Apple (en anglais)

> Pause Cardio is a free weekly digest of the most important cardiology publications (pivotal randomized trials, society guidelines, major meta-analyses), written in French for healthcare professionals. Content is updated every Saturday, daily during major cardiology congresses.
>
> The app is more than its website: native tab bar (Home, Favorites, Read, This week, Settings), pinned subspecialties, offline reading (the latest content is stored on the device and shown with a "Hors connexion" banner when there is no network), and opt-in push notifications for the weekly release.
>
> No account, no login, no in-app purchase, no advertising, no tracking. No health data is collected: the app publishes literature summaries and provides no medical service.
>
> To test: open Settings (Réglages) › Notifications to enable the weekly notification; turn on Airplane mode after a first launch to see offline reading; tap a pin next to a subspecialty title to move it to the top; open "Cette semaine" to see the latest weekly list. A medical disclaimer is shown on first launch and stays available in Settings › Avertissement.
>
> Contact: contact@pausecardio.fr

## Captures d'écran (format iPhone 6,9 pouces, 1320 × 2868)

1. Accueil : les surspécialités, une épinglée en tête.
2. Une fiche dépliée : résumé, résultat principal, « En pratique ».
3. L'onglet « Cette semaine ».
4. Réglages : notifications, années, surspécialités favorites.
5. Lecture sans réseau, avec le bandeau « Hors connexion ».

Je peux les produire automatiquement à partir de la vraie appli, sur un iPhone simulé dans la fabrication GitHub.

# Fluide TIIN

Simulateurs de circuits pneumatiques et hydrauliques pour les apprentis du **Bac Pro TIIN** — Lycée Alexis de Tocqueville, Cherbourg-en-Cotentin.

Application statique, installable sur tablette et utilisable hors connexion : HTML, CSS et JavaScript natifs, sans framework, sans compte, sans serveur, sans aucune note ni historique. Issue d'Élec TIIN 1.15, dont elle reprend la partie fluidique.

## Contenu de la version 1.0

**Circuits** — quatre simulateurs en symboles ISO 1219-1 (repérage des orifices ISO 5599) : vérin simple effet et distributeur 3/2 ; vérin double effet, distributeur 5/2 monostable et réducteurs de débit unidirectionnels (vitesse réglée à l'échappement) ; distributeur 5/2 bistable et effet mémoire ; centrale hydraulique avec limiteur de pression réglable, distributeur 4/3 à centre fermé et clapet anti-retour piloté qui maintient une charge (pression piégée, dérive sans clapet, chute de la charge). Vanne de sectionnement avec mise à l'échappement sur les circuits pneumatiques.

**Symboles de fluidique** — 113 symboles ISO 1219-1 (base, production et conditionnement de l'air et de l'huile, mesure, distributeurs et centres, commandes, clapets, valves de pression et de débit, actionneurs, capteurs sur vérin, vannes de consignation) avec leur fonction, filtres par énergie (pneumatique, hydraulique) et par catégorie, et quatre planches de repérage (orifices ISO 5599, orifices hydrauliques, composants ISO 1219-2, correspondance pneumatique-hydraulique). Chaque symbole s'exporte en SVG ou PNG (option noir et blanc) pour les cours ; « Imprimer l'aide-mémoire affiché » sort la sélection en planche compacte. Jeu de reconnaissance par séries de dix. Le « n° » de chaque fiche renvoie à la liste de production des supports du cours.

**Sécurité** — consignation des fluides selon l'INRS ED 6109 :
- *presse hydraulique* (procédure guidée et mode erreurs) : intervention sous l'outil en position haute ; béquille de sécurité, séparation électrique (sectionneur du moteur de pompe) et hydraulique (vanne d'isolement), purge de l'accumulateur et de la chambre du vérin, condamnation des purges ouvertes, vérification (manomètres, essai de démarrage, essai du levier), déconsignation avec reprise de la charge avant le retrait de la béquille ;
- *fluides* : les quatre opérations et les niveaux d'isolement de l'INRS ED 6109 (3e éd., 2020), avec une conduite interactive (fuite de vanne, purge, joint plein, tronçon démonté).

**Téléchargements** — chaque schéma et chaque symbole s'exporte en SVG ou PNG 300 ppp, en couleur ou en noir et blanc, à l'unité ou en archive ZIP.

## Organisation du dossier

```
Fluide-TIIN/
├── index.html, style.css, icon.svg, manifest.webmanifest, sw.js
├── js/
│   ├── fluidique-dessin.js  symboles des circuits (ISO 1219-1)
│   ├── fluidique-data.js    description des circuits
│   ├── fluidique.js         liste des circuits et simulateur
│   ├── symboles-fluides.js  imagier, planches de repérage et jeu
│   ├── consignation.js      accueil Sécurité, opérations et niveaux d'isolement
│   ├── consignation-fluides.js consignation de la presse hydraulique
│   ├── export.js            export SVG / PNG / ZIP
│   └── app.js               navigation, thème, mises à jour
├── assets/, icons/          police Lexend (licence OFL), logos, icônes
├── tools/version.py         met à jour le numéro de cache avant publication
└── tests/test_app.py        38 vérifications dans un vrai navigateur
```

`style.css` et `js/export.js` sont communs avec Élec TIIN : reporter toute modification dans les deux dépôts.

## Publier sur GitHub Pages

**Settings › Pages** : *Deploy from a branch*, branche **main**, dossier **/ (root)**. Adresse : **https://xavierlepallabre-cmyk.github.io/Fluide-TIIN/**

## Mettre à jour

1. Modifier ou ajouter les fichiers.
2. Lancer `python tools/version.py` : le numéro de cache de `sw.js` change, les tablettes proposeront « Mettre à jour ».
3. Tester (ci-dessous), puis publier.

Tout nouveau fichier doit être ajouté à la liste `ASSETS` de `sw.js` et à `index.html`.

## Tester

Le service worker ne fonctionne pas en `file://` : il faut un petit serveur local.

```
python -m http.server 8000
python tests/test_app.py            (dans un second terminal ; --captures pour enregistrer des images)
```

Prérequis des tests : `pip install playwright` puis `python -m playwright install chromium`.

## Auteur et droits

Conception originale : Xavier Le Pallabre  
Ressource pédagogique développée à titre personnel, avec l’assistance d’outils d’intelligence artificielle.  
© 2026 Xavier Le Pallabre — Attribution de l’auteur original à conserver lors des réutilisations et adaptations, conformément à la licence applicable : [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr).

## Licence

Sauf mention contraire, le contenu de ce dépôt (code, textes, schémas, illustrations) est mis à disposition selon les termes de la licence **Creative Commons Attribution – Pas d'utilisation commerciale – Partage dans les mêmes conditions 4.0 International** ([CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr)). Texte complet : fichier `LICENSE`.

Tu peux le réutiliser, le copier et l'adapter, à trois conditions :
- **Attribution** : citer l'auteur original (Xavier Le Pallabre), indiquer la licence et signaler les modifications ;
- **Pas d'utilisation commerciale** : pas de vente ni d'usage dans un service payant ;
- **Partage dans les mêmes conditions** : diffuser les adaptations sous la même licence.

Le logo du Bac Pro TIIN est une création de Xavier Le Pallabre : il est couvert par cette licence, comme le reste de ses contenus.

Ne sont pas couverts par cette licence :
- la police Lexend (`assets/fonts/`), sous licence SIL Open Font License 1.1 (voir `assets/fonts/OFL.txt`) ;
- le logo du lycée Alexis de Tocqueville, propriété de l'établissement ;
- les normes citées (IEC, NF, INRS), qui restent la propriété de leurs éditeurs : l'application les résume sans les reproduire.

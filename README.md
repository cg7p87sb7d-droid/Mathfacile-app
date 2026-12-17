# MathFacile Collège

Application d'exercices de mathématiques pour collégiens (6e → 3e, programme du Bénin). Chaque exercice est généré aléatoirement et accompagné d'une démarche expliquée étape par étape. Protégée par licence nominative : fonctionne uniquement avec la clé remise à l'élève.

## Installation

1. Copiez tout le dossier **sauf `license-gen.html`** sur l'appareil de l'élève.
2. Ouvrez `index.html` (PC : double-clic ; Android : Chrome ; iPhone : Safari → « Sur l'écran d'accueil »).
3. L'élève entre son nom et sa clé d'activation → l'application est déverrouillée.

Voir `GUIDE-INSTALLATION.md` pour le guide complet d'installation et de vente.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Interface principale (activation + exercices) |
| `styles.css` | Design (bleu royal / ciel, mobile-first) |
| `app.js` | Navigation, exercices, vérification, progression |
| `math-engine.js` | 17 générateurs d'exercices + démarches détaillées |
| `solver.js` | Résolution des exercices pris en photo (onglet Scanner) |
| `license.js` | Vérification de licence hors-ligne (clé liée au nom) |
| `manifest.json`, `sw.js`, `img/icon.svg` | Installation PWA + mode hors-ligne |
| `license-gen.html` | **Outil privé** : génération des clés (ne jamais installer chez un client) |

## Contenu pédagogique

- **6e** : Opérations · Géométrie · Proportionnalité · Fractions
- **5e** : Nombres décimaux · Pourcentages · Angles · Fractions
- **4e** : Nombres relatifs · Équations · Pythagore · Puissances
- **3e** : Thalès · Systèmes · Trigonométrie · Arithmétique
- **2nde** : Puissances · Développement · Factorisation · Équations-inéquations · Systèmes · Fonctions · Statistiques
- **1ère** : Second degré · Suites (arithmétiques, géométriques) · Dérivation · Probabilités · Évolutions
- **Terminale A·B** : Évolutions et indices · Suites · Statistiques · Probabilités · Équations
- **Terminale C·D** : Limites · Dérivées · Exponentielle · Logarithme · Intégrales · Complexes · Suites
- **Terminale E·F** : Suites · Dérivées · Probabilités · Intérêts · Équations
- **Électricité** : Loi d'Ohm · Puissance et énergie · Résistances (série, parallèle)
- **Mécanique** : Vitesse · Couple et puissance · Engrenages · Masse-volume
- **Bâtiment (BTP)** : Surfaces · Volumes et dosage du béton · Pentes
- **Froid & Climatisation** : Puissance BTU ↔ watts · Coût électrique · Températures °C/°F
- **Soudure** : Découpe et chutes · Masse du métal · Coût d'une commande
- **Couture** : Métrage de tissu · Prix de revient et vente · Devis client
- **Comptabilité** : TVA 18 % (HT ↔ TTC) · Marge et remises

Chaque chapitre contient plusieurs générateurs : les valeurs changent à chaque exercice, l'élève ne peut pas mémoriser les réponses. La progression (réussites/échecs par chapitre) est enregistrée localement.

## Protection

- Clé `MATH-XXXX-XXXX` calculée à partir du nom de l'élève + sel interne.
- Refusée avec un autre nom ou si un seul caractère est modifié.
- Sans clé, une copie copiée reste bloquée sur l'écran d'activation.

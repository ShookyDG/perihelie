# Périhélie

Escape game coopératif pour 2 joueurs : une heure, quinze énigmes, une station qui tombe vers une étoile. Le décor et le chronomètre s'affichent sur la télé, et chaque téléphone montre des informations différentes.

**Pour jouer sans rien gâcher, n'ouvre ni `src/enigmes.js`, ni `src/enigmes-tel.js`, ni `test/enigmes.js` : ils contiennent les solutions.**

## Mettre en ligne

1. **GitHub** : crée un dépôt `perihelie` et mets-y le contenu de ce dossier (sans `node_modules`).
2. **Cloudflare** : dans « Workers & Pages », crée une application et importe le dépôt.
3. Garde le nom `perihelie` (identique à `name` dans `wrangler.jsonc`), laisse la commande de build vide, vérifie que la commande de déploiement est `npx wrangler deploy`, puis valide.

Ouvre ensuite l'adresse sur la télé, clique sur « Ouvrir la partie sur cet écran » et scannez le code avec les deux téléphones. Prévoyez du papier et un crayon.

## Règles

- Le temps s'arrête pendant les récits et les pauses.
- Une mauvaise réponse coûte 1 minute, un retour au départ 15 secondes, un choc de la sonde 5 secondes, un bruit entendu par MIRA 20 secondes.
- Chaque énigme a deux aides (1 puis 2 minutes). On peut aussi la passer (6 minutes).
- Avant de commencer, choisissez 60, 75 ou 90 minutes.
- Si le temps est écoulé, on peut continuer 15 minutes de plus.
- Si un téléphone lâche, un autre peut prendre sa place avec le même code.

## Capteurs des téléphones

Sept énigmes utilisent le micro, la caméra, l'inclinaison, plusieurs doigts ou le son. Le bouton « Vérifier mon téléphone », avant la partie, demande toutes les autorisations d'un coup. Rien n'est enregistré ni envoyé : le micro donne un niveau, la caméra une couleur. Si un capteur est refusé, « Continuer sans » propose une autre façon de jouer. Micro et caméra n'ont accès qu'en `https` (c'est le cas en `workers.dev`) ou sur `localhost`.

Coupez le mode silencieux de l'iPhone et verrouillez la rotation de l'écran.

## Tester sur son ordinateur

Il faut Node.js 22 ou plus récent : `npm install`, puis `npm run dev`, et ouvre http://localhost:8787. Pour jouer les deux postes seul, ouvre le deuxième dans une fenêtre de navigation privée. `npm test` vérifie les énigmes et joue une partie complète.

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `src/jeu.js` | Le déroulement. `REGLAGES`, en haut, règle la durée, les pénalités et le prix des aides |
| `src/enigmes.js` | Les énigmes, les textes, les aides et les fins (solutions !) |
| `src/enigmes-tel.js` | Les énigmes à capteurs (solutions !) |
| `src/index.js` | Le serveur : salles, connexions, sauvegarde |
| `public/ecran.js`, `public/ecran.css` | La télé |
| `public/jouer.js`, `public/jouer.css` | Les téléphones |
| `public/postes-tel.js`, `public/capteurs.js` | Les énigmes à capteurs côté téléphone |
| `public/sonde.js` | Le terrain et la physique de la sonde |
| `public/soleil.js` | L'étoile qui grossit avec le temps |
| `public/son.js` | L'ambiance, les bruitages et la voix de MIRA |

Si tu changes la structure d'une partie sauvegardée, augmente `VERSION` dans `src/jeu.js`.

Crédits : polices Big Shoulders Display et Atkinson Hyperlegible (SIL Open Font License) ; QR code par `qrcode-generator` de Kazuhiko Arase (licence MIT).

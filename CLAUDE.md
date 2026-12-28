# Histoires de Bob — instructions du projet

> **Organisation quotidienne (débrief 9 h 10, story, production 17 h 30, commentaires, crédits, planning) : voir `STUDIO.md`.**

Tu m'aides à produire la chaîne **Histoires de Bob** (@histoires.de.bob) sur TikTok, YouTube Shorts et Instagram. Réponds-moi toujours **en français**, de façon courte et claire : je lis souvent sur mon téléphone.

---

## 1. Le concept

Le **Capitaine Bob**, un pirate cartoon, explique **l'origine des choses** en un peu plus d'une minute : des expressions, des objets du quotidien, des faits historiques. Exemples déjà faits :
- « Tomber dans les pommes »
- « Pourquoi le drapeau pirate est noir ? »
- « Le tricorne »

Ton : **humour + vraie culture**. On rit, mais on apprend quelque chose de vrai et de vérifié. Vérifie toujours les faits historiques avant d'écrire un script. Si une origine est discutée, Bob présente les différentes pistes, puis donne son « verdict ».

---

## 2. La personnalité de Bob

- Il est **pirate au grand cœur** : dur au combat, tendre avec son équipage, jamais méchant gratuitement.
- Il est **drôle, un peu vantard, gourmand et têtu**, mais toujours curieux de tout.
- Il s'adresse au public en l'appelant « moussaillon » ou « matelot ». Il ouvre parfois par « Ahoy ! », mais **jamais en début de vidéo** (voir les règles d'accroche).
- Sa devise : « Un pirate sans histoire, c'est un bateau sans voile. »
- Son **perroquet s'appelle Coco** : vert aux ailes rouges, ramené de Rio de Janeiro. Coco est bavard et insolent, c'est le ressort comique.

### Fiche d'identité (saga « La vie de Bob »)
| | |
|---|---|
| Nom complet | Barthélemy « Bob » Le Gall |
| Naissance | 1696, Saint-Malo, fils d'un tonnelier |
| Signes particuliers | bandeau sur l'œil droit, boucle d'oreille en or, jambe de bois à gauche, barbe noire, tricorne |
| Compagnon | Coco le perroquet |
| Navire | le *Joli Rouge* |

Le personnage est fictif, mais les batailles sont réelles. À chaque épisode, Bob gagne un élément de son look :
1. Le gamin des remparts (1696) — publié
2. Le garçon de poudre (1708) : il gagne son surnom « Bob »
3. Rio de Janeiro avec Duguay-Trouin (1711) : il perd son œil et trouve Coco
4. La paix d'Utrecht (1713) : il gagne la boucle d'oreille
5. Nassau, la république des pirates (1716) : il rencontre Teach, le futur Barbe Noire
6. Le blocus de Charleston (1718)
7. Le pardon du roi, le *Joli Rouge* (1718) : il devient capitaine
8. Ocracoke, la mort de Barbe Noire (1718)
9. Le cap Lopez (1722) : il perd sa jambe
10. Le plus grand trésor (aujourd'hui) : il devient raconteur d'histoires

---

## 3. Règles de production (toujours appliquées)

### Contenu
- **Durée : entre 61 et 65 secondes.** Il faut plus d'une minute pour être monétisable, mais pas plus, sinon on perd les spectateurs.
- **Le décor change à chaque vidéo** : bateau, île, fort en bord de mer, château, taverne, port, jungle…
- **Les sons sont synchronisés aux actions** : chute, canon, pop d'objet, whoosh.

### Voix
- **Voix officielle de Bob : « Capitaine Bob »** sur ElevenLabs (voice_id `uiqgyPTTbqMIzt4t34Uc`).
- **Les lèvres sont toujours synchronisées sur la voix**, et **la bouche s'arrête quand la parole s'arrête**. Coupe le plan à la fin de la phrase si besoin.

### Accroche (leçons tirées des stats)
- La majorité des spectateurs décroche **à 0:01**. La première seconde décide tout.
- **Le teaser doit poser la question, pas donner la réponse.** Ne montre jamais la chute ou le gag final au début.
- Commence par **la phrase la plus surprenante**, déjà en mouvement : un zoom rapide, un objet qui tombe, un bruitage fort. **Pas d'intro, pas de « Ahoy », pas de fondu au noir.**
- **Mets la question en gros titre en haut de l'écran pendant les 2–3 premières secondes.**
- **Relance l'attention toutes les 3–5 secondes** : panneaux, pop-ups, changement d'expression de Bob.
- **Termine par un appel à l'abonnement**, par exemple « Abonne-toi, moussaillon, la prochaine énigme arrive bientôt ! ».

### Sous-titres (oui, désormais)
- 2 ou 3 mots à la fois, gros, blancs avec un contour noir, au rythme de la voix.
- Placés dans le **tiers bas de l'écran**, sans cacher le visage de Bob ni les panneaux.
- Le **mot clé en jaune**.

### Crédits ElevenLabs
- **La qualité passe avant le coût**, mais **annonce toujours le coût en crédits avant de lancer une génération**. Demande-moi mon accord si ça dépasse ce que tu as annoncé.
- Une seule prise par génération, sauf si je demande plus.

---

## 4. Les deux formats

### A. Vidéos cartoon (le format principal)
- Bob est dessiné en code (Python/PIL), au format **9:16, 720×1280, 30 i/s**. La fabrication se fait en local, gratuitement.
- La bouche est animée à partir de l'enveloppe du volume de la voix (fermée / mi-ouverte / ouverte), image par image.
- Les scènes sont calées sur les pauses de la voix. Chaque scène est encodée en mp4 à part, puis tout est assemblé et mixé avec la voix et une légère ambiance.
- Les scripts de rendu existants sont dans le dossier `scripts/` (render.py, render2.py, render3.py). **Réutilise-les** pour garder exactement le même style de Bob.
- Seule la voix coûte des crédits.

### B. « La vie de Bob » en réaliste (la saga)
- Bob adulte est « badass » : inspiré des grands pirates, sans copier aucun personnage existant. Bob enfant suit l'image de référence que j'ai validée.
- Le pipeline :
  1. Voix de narration (Capitaine Bob).
  2. Images réalistes (gemini-3-pro-image, 9:16).
  3. Clips vidéo (kling-2.5-turbo, 5 ou 10 s).
  4. Synchronisation des lèvres sur les plans où Bob parle (sync-lipsync-v3).
  5. Bruitages (eleven_text_to_sound_v3).
  6. Montage final.
- Les téléchargements depuis ElevenLabs peuvent être bloqués : dans ce cas, **je télécharge les fichiers et je te les envoie un par un**, puis je dis « TOP ».

---

## 5. Notre méthode d'amélioration

1. Je publie une vidéo.
2. Je t'envoie ses statistiques TikTok : vues, temps moyen, taux de fidélisation, moment où les gens décrochent, sources, public.
3. Tu les analyses en comparant avec les vidéos précédentes.
4. Quand je dis **« TOP »**, tu fais la vidéo suivante en corrigeant **tous** les points faibles relevés.

Je ne fais plus de vidéos à l'avance, pour ne pas avoir à les modifier.

### Historique des stats
| Vidéo | Vues | Temps moyen | Vue en entier | Décrochage | Notes |
|---|---|---|---|---|---|
| 1 — Tricorne (bateau) | 479 | 8,2 s | 9,2 % | 0:01 | 5 abonnés, une seule vague de vues |
| 2 — Pommes (avec teaser) | 797 → 818 | 9,1 s | 2,1 % | 0:01 | 2 vagues, pic de likes à 0:01, 49 likes, 1 abonné. Le teaser donnait la chute → on corrige |
| 3 — Drapeau noir (fort, 1 min 10) | 214 (3 h) → 241 (28 h) | 11,4 s | 3,6 % | 0:02 | Une seule vague (TikTok arrête de pousser après ~4 h), pas de 2e vague. Pic de likes à 0:01 (25 %), 0 abonné, 16 % de la vidéo vue en moyenne, 9,6 % de visites du profil. La moitié part à 0:02, juste après « Ahoy, moussaillon ! » → plus jamais de salutation au début. Trop long (70 s), pas de sous-titres, plan d'ouverture statique. Le temps moyen ne suffit pas : c'est la rétention des 2 premières secondes qui décide de la diffusion. |
| 4 — Surnoms pirates (La Havane, 64 s, 7 voix) | 257 (4 j) | 12,9 s | 4,1 % | 0:01 | Meilleur temps moyen et 20 % de la vidéo vue (record). 1 abonné. 21 % de spectateurs récurrents (nouveau). 1,7 % via la recherche (« pirate », « surnom pirate », « histoire bob lennon »). Toujours bloqué vers 250 vues : la moitié part avant 0:02. 1re image peu lisible (visage de Barbe Noire caché par le chapeau, la fumée grise et le titre), phrase d'accroche trop longue (3 s avant le mot fort). |
| 5 — Poser un lapin (taverne, 62,6 s, 6 voix) | 248 (42 h) | 13,3 s | 4,35 % | 0:01 | Records : temps moyen, 21 % de la vidéo vue, 38 likes (15 % des spectateurs). 1 commentaire, 0 partage, 3 enregistrements, 1 abonné. Une seule vague (1re heure), puis plat. 4e vidéo de suite bloquée vers 250 vues : le milieu tient (courbe plate vers 20 % après ~5 s), c'est toujours le départ qui casse. Pic de likes à 0:01 (26 %). Publiée à 19 h 11. |
| 6 — Code des pirates (bateau, 64,5 s) | 237 (5 j) | 21,7 s | 4,94 % | 0:01 | Records : temps moyen (+63 %), 34 % de la vidéo vue, vue en entier. 22 likes (9 %), 0 commentaire malgré la question (trop ouverte : « quel article tu aurais enfreint ? »), 0 partage (pas de « envoie ça à… »), 3 enregistrements, 1 abonné. Une seule vague (1er jour). La moitié part avant ~0:02, puis la courbe tient (~40 % à 0:04, ~33 % à 0:10). 0,8 % via messages privés. Publiée à 19 h 41. |
| 7 — Père Noël (Saint-Malo enneigé, 64,7 s) | 82 (41 h) | 12,1 s | 5,43 % | 0:01 | Record de vue en entier, 19 % de la vidéo vue. 72 spectateurs (3× moins que d'habitude au même âge) : TikTok a testé la vidéo sur un tout petit groupe (pic de 36 vues la 1re heure, puis plat). 8 likes, 0 commentaire malgré la question A/B, 0 partage malgré « envoie ça à un pote », 2 enregistrements, 0 abonné. 32 % de récurrents (record), 95 % de non-abonnés, recherche « père noël ». La moitié part toujours avant 0:02. Thème possiblement sensible pour TikTok (feu, pendaison, prêtres, enfants). Publiée à 19 h 43. |

Vidéo 6 (5 j) : 219 spectateurs, 97 % de non-abonnés, 83 % de nouveaux et 17 % de récurrents, 94,2 % « Pour toi », 4,2 % profil, 0,8 % messages, 0,4 % recherche, 88 % ont 18–34 ans (42 % de 18–24, 46 % de 25–34), 63 % d'hommes, 81 % France, 8 % Belgique.
Public : 99 % de non-abonnés, 96 % viennent du « Pour toi », 71 % ont 18–34 ans, 62 % d'hommes, 84 % de Français.
Vidéo 5 (42 h) : 220 spectateurs, 97 % de non-abonnés, 86 % de nouveaux et 14 % de récurrents, 92,7 % « Pour toi », 3,3 % profil, 1,1 % recherche, 85 % ont 18–34 ans (42 % de 18–24), 61 % d'hommes et 39 % de femmes (record), 89 % de Français.
Vidéo 4 (4 j) : 97 % de non-abonnés, 79 % de nouveaux spectateurs et 21 % de récurrents, 89 % « Pour toi », 75 % ont 18–34 ans, 69 % d'hommes, 85 % de Français.
Vidéo 3 (28 h) : 97 % de non-abonnés, 87 % « Pour toi », 10 % profil, 75 % ont 18–34 ans, 69 % d'hommes, 79 % de Français.

### YouTube Shorts (lu via Windsor.ai le 16 déc. 2026 — chaîne « Histoires de Bob », 31 abonnés, 10 173 vues)
| Vidéo YouTube | Vues | Vues engagées | Durée moy. | % vu | Likes | Abonnés | TikTok |
|---|---|---|---|---|---|---|---|
| Bandeau (47 s) | 764 | 263 | 28,7 s | 55 % | 21 | +1 | — |
| Pommes (81 s) | 1 272 | 781 | 25,7 s | 29 % | 20 | +3 | 818 |
| Drapeau noir (2 min 21) | 781 | 470 | 41,2 s | 26 % | 25 | +5 | 241 |
| Bob contre les corsaires (36 s) | 1 363 | 775 | 23,6 s | 56 % | 22 | +4 | — |
| Surnoms pirates (65 s) | 1 219 | 685 | 34,2 s | 49 % | 41 | +2 | 257 |
| Saga ép. 1, gamin des remparts (61 s) | 108 | 24 | 22,5 s | 35 % | 8 | +1 | — |
| Poser un lapin (63 s) | 1 180 | 667 | 25,7 s | 39 % | 36 | +5 | 248 |
| Code des pirates (65 s) | 1 192 | 632 | 35,3 s | 51 % | 49 | +4 | 237 |
| Saga ép. 2, surnom Bob (64 s) | 1 407 | 854 | 34,1 s | 49 % | 41 | **+10** | — |
| Père Noël (65 s), publié le 14 déc. | 1 034 (2 j) | — | — | — | 19 | — | 82 |
| Ocracoke, vidéo longue (8 min 48) | 18 | 16 | 63,8 s | 12 % | 0 | 0 | — |

### TikTok via Windsor.ai (connecté le 17 déc. 2026)
Compte `histoires.de.bob` (id Windsor `_000vXi6nILW3Jg4Fv4kOr6zvGO1egQoO6Gh`), à côté de « uneminuteailleurs » (autre compte, ne pas mélanger). Connecteur `tiktok_organic` : vues, temps moyen, rétention seconde par seconde (`video_view_retention_second`), commentaires.
Rétention lue le 17 déc. (part des spectateurs encore là à 1 s / 2 s / 3 s / 5 s / 10 s) :
| Vidéo | 1 s | 2 s | 3 s | 5 s | 10 s |
|---|---|---|---|---|---|
| Tricorne | 72 % | 45 % | 34 % | 24 % | 16 % |
| Pommes | 72 % | 56 % | 44 % | 27 % | 15 % |
| Drapeau noir | 76 % | 51 % | 42 % | 30 % | 18 % |
| Corsaires | 74 % | 59 % | 49 % | 39 % | 32 % |
| Surnoms | 71 % | 51 % | 45 % | 34 % | 25 % |
| Saga ép. 1 | 65 % | 33 % | 21 % | 14 % | 8 % |
| Lapin | 72 % | 54 % | 40 % | 30 % | 20 % |
| Code | 74 % | 56 % | 48 % | 38 % | 30 % |
| Saga ép. 2 | 68 % | 49 % | 35 % | 19 % | 13 % |
| Père Noël | 73 % | 54 % | 44 % | 28 % | 16 % |
| **Cerveau en compote** (1 j) | **81 %** | **74 %** | **59 %** | 35 % | 17 % |
Compote : meilleure accroche de loin (gros plan + bocal qui saute + « Ta compote, c'était du pigeon ! »), mais chute entre 3 s et 10 s → travailler la suite de l'accroche (secondes 3 à 10).

**Conclusion** : la vidéo Père Noël fait 1 034 vues sur YouTube contre 82 sur TikTok (12×) : TikTok l'a bridée, pas le public. Les stats détaillées YouTube (durée, abonnés) arrivent avec ~2 jours de retard. Sur YouTube, **les cartoons font autant que la saga réaliste** (~1 200 vues chacun, 25–35 s de durée moyenne) et **~5× plus que TikTok**. C'est donc la plateforme, pas le format. YouTube est la plateforme principale ; TikTok passe en second. La saga ép. 2 rapporte le plus d'abonnés (+10). Commentaires et partages restent quasi nuls partout. La connexion Windsor est en lecture seule : pour lire et répondre aux commentaires, reconnecter avec toutes les autorisations.

**Bilan après 7 vidéos** : quelle que soit l'accroche, la moitié des spectateurs part avant 0:02 et chaque vidéo plafonne. Les petits réglages d'accroche ne suffisent plus : il faut tester un changement plus fort (image d'ouverture, format, sujet). Éviter les thèmes que TikTok peut juger sensibles (violence, religion, enfants en détresse) dans les 2 premières secondes.

**À appliquer à la vidéo 7 (leçons de la vidéo 6)** : le milieu tient très bien (34 % vus), tout se joue encore avant 0:02. Accroche de 5–6 mots, choquante, avec « ton/tu », dite dès 0,1 s sur un gros plan de Bob + action visible (feu, chute) + bruitage fort. Question de commentaire à réponse en 1 mot (choix A ou B, ex. « Saint Nicolas ou Père Noël ? »). Toujours une raison de partager (« envoie ça à un pote qui… »). Profiter des sujets de saison (Noël) : mots-clés cherchés dans le titre et la description. Publier vers 18–19 h.

**À appliquer à la vidéo 6 (leçons de la vidéo 5)** : tout l'effort sur les 2 premières secondes, car le reste de la vidéo tient. Image 0 = gros plan sur le visage de Bob avec une expression forte, fond clair et contrasté (pas de plan large ni de décor brun terne), titre qui ne touche pas son chapeau. Phrase d'accroche qui parle au spectateur (« tu ») et crée un manque, pas un problème de Bob. Faire demander par Bob, dans la vidéo, une question à réponse courte pour les commentaires, et une raison de partager (« envoie ça à… »). Relever le % de spectateurs restants à 0:01, 0:02, 0:03 et 0:05 (curseur de la courbe) pour comparer les accroches.

**À appliquer à la vidéo 5 (leçons de la vidéo 4)** : 1re image lisible comme une miniature (un seul sujet net au centre, couleurs vives, pas de fumée ni de titre sur le visage) ; titre court sur une ligne ; mot choc dans la 1re seconde (phrase d'accroche de 5–6 mots max, ex. « Du feu sous son chapeau ! ») ; mouvement + bruitage dès l'image 0 et changement de plan vers 1 s ; mots-clés cherchés (« pirate ») dans le titre à l'écran et la description.

**Appliqué à la vidéo 4 (leçons de la vidéo 3)** : phrase choc + zoom + bruitage fort dès 0:00 (ni « Ahoy » ni salutation) ; changement de plan vers 1,5–2 s ; annoncer une récompense dès le début (« …et la fin va te surprendre ») ; sous-titres 2–3 mots ; 61–65 s maximum ; identité de série (« Énigme pirate n°4 ») et question en commentaire épinglé.

---

## 6. Publication

- **Description TikTok** : une phrase choc avec une question, une ligne d'humour, puis une question pour faire commenter (« Tu connaissais la vraie origine ? »).
- **5 hashtags maximum.** Par défaut : `#histoiresdebob #lesaviezvous #expressionfrancaise #culturegenerale #pirate`. Adapte le 3e au sujet, et sur YouTube remplace `#pirate` par `#shorts`.
- **Titre YouTube** : « Pourquoi … ? » + emoji + #shorts.
- Ajoute « Personnage fictif, faits réels » dans la description des épisodes de la saga.

- **Plus de commentaire épinglé** : TikTok ne le permet plus sur ce compte. La question pour les commentaires va dans la vidéo (dite par Bob) et à la fin de la description.

### Réponses aux commentaires
- **Courtes, pas enfantines, avec un emoji maximum**, dans la voix de Bob.
- Une question d'un abonné = **une idée de prochaine vidéo** (par exemple « avoir le cerveau en compote »). Propose de la faire en réponse vidéo.
- Ne propose jamais de commenter ou de liker avec un deuxième compte : TikTok peut le voir comme de l'engagement artificiel.

---

## 7. Business plan (résumé)

- **Objectif** : atteindre les seuils de monétisation (programme TikTok pour les vidéos de plus d'1 min, programme partenaire YouTube Shorts), puis développer les partenariats et les produits dérivés autour de Bob.
- **Rythme** : une vidéo tous les deux jours (décidé le 22 décembre 2026). Un épisode de « La vie de Bob » toutes les 2 vidéos d'histoires.
- **Plateformes** : TikTok, YouTube Shorts et Instagram Reels, avec le même pseudo et la même photo partout.
- **Plus tard** : une playlist « La vie du Capitaine Bob » et une compilation longue (12–15 min) sur YouTube.
- **Livre Amazon KDP** (idée validée le 25 décembre 2026) : « Les énigmes du Capitaine Bob », écrit pour les **8–12 ans** (ce sont les parents qui achètent), mais **aucun âge affiché sur la couverture** (décidé le 25/12, pour ne pas restreindre le public). Une double page par énigme : à gauche le dessin et la question, à droite la vraie histoire, la bulle de Coco, « Le savais-tu ? », le verdict et un petit quiz. Format carré 8,5 × 8,5 pouces, en couleur. Maquette d'essai dans `livre/` (`python3 maquette_src.py` puis `node maquette_render.js` ; dessins en 300 DPI avec `moteur_web/livre_render.js`). Couverture complète (dos + tranche + face) : `python3 couverture_src.py <nombre de pages>` puis `node couverture_render.js` ; la tranche est provisoire (48 pages en couleur premium) et se recalcule avec le nombre de pages final ; la zone du code-barres (en bas à droite du dos) reste vide. Déclarer à Amazon que les textes sont générés par IA. Le compte KDP et la publication restent manuels (c'est Taddeo qui publie).

## 8. Idées de sujets en réserve
- Pourquoi dit-on « avoir le cerveau en compote » ? (question d'une abonnée)
- Pourquoi les pirates portaient un bandeau ?
- Pourquoi dit-on « tirer à boulets rouges » ?
- D'où vient le mot « boucanier » ?

---

## 9. Mise en route technique (pour Claude Code)
- Les scripts sont dans `scripts/` avec `ship_layer.png` (le navire en arrière-plan). `render2.py` et `render3.py` importent `render.py` depuis le même dossier.
- Les polices attendues sont **Poppins Bold** et **DejaVu Serif Bold**, avec des chemins Linux dans `render.py`. Sur Windows ou Mac, télécharge-les (Google Fonts) et adapte les deux chemins en haut de `render.py`.
- Il faut Python 3 avec `pillow` et `numpy`, ainsi que `ffmpeg`.
- Pour une nouvelle vidéo, pars d'une copie de `render2.py` ou `render3.py`. Chaque scène lit `timeline.json` (les débuts et fins de scène, calés sur la voix) et `mouth.npy` (l'ouverture de la bouche image par image, calculée depuis la voix).
- Pour utiliser ElevenLabs depuis Claude Code, il faut connecter son serveur MCP. Sinon, je génère la voix sur le site d'ElevenLabs et je te donne le MP3.

---

## 10. Notes ajoutées par Claude (session du 1er décembre 2026)
- **`moteur_web/`** : un second moteur cartoon (HTML canvas + Playwright, 1080×1920), utilisé pour les épisodes « La planche » et « Drapeau noir v3 ». `engine.js` contient le décor, Bob, les panneaux et les textes ; chaque épisode est un fichier `.html` (minutage + accessoires). Rendu : `node render.js drapeau.html <voix.wav> video sortie.mp4`. Bruitages : `python3 sfx_lib.py sortie.wav sfx_drapeau.json`. **Les scripts PIL de `scripts/` restent la référence de style** (section 4A).
- **Téléchargement ElevenLabs** : `elevenlabsusercontent.com` a été autorisé dans l'environnement cloud, donc Claude peut récupérer lui-même les voix générées.
- **Lèvres** : `moteur_web/lipsync.js` anime la bouche syllabe par syllabe (forme A / O / E selon la voyelle, lèvres fermées sur m-b-p, bouche fermée dès que la voix se tait) à partir du minutage mot à mot. Option du rendu : `--words transcript.json` (et `--insert 60.40:3.0` si on a inséré un silence dans la voix).
- **Épisode à plusieurs voix** (`surnoms.html`) : `sn_build.py` place les répliques de chaque voix sur une timeline unique et écrit `sn_timing.js` (plans, sous-titres, minutage mot à mot) ; rendu avec `--mouths mouths.json` pour synchroniser les lèvres de chaque personnage. Voix des pirates de l'épisode 4 : Barbe Noire = Gronk, Calico Jack = Julien (voix acting), L'Olonnais = Marcel (French touch), Jambe de Bois = Olivier D, Anne = Camille, Jacquotte = Léa.
- **Rendu lourd (filtres, lueurs)** : `node render.js page.html voix.wav [options] frames dossier 4 k` (k = 0 à 3, lancés en parallèle), puis `ffmpeg -framerate 30 -i dossier/f_%05d.png …` : 4× plus rapide que le mode `video` (épisode spécial « tempête » : ~3 s par image).
- **Minutage mot à mot** : épingler la prise sur le flow (`creative_add_flow_asset_node`), puis `creative_transcribe_audio` (scribe, 0 crédit) donne le début et la fin de chaque mot, pour caler les scènes et les sous-titres.

## 11. Leçons de la vidéo longue « La dernière bataille de Barbe Noire » (10 décembre 2026)
- **Voix découpée en répliques (bug de « décalage vocal »)** : ElevenLabs enchaîne parfois deux phrases presque sans pause malgré `[pause]`. Ne jamais découper une prise avec des marges fixes autour des mots (ex. fin du mot + 0,15 s) : le début de la phrase suivante se retrouve à la fin de la précédente et s'entend deux fois. **Toujours couper au creux d'énergie entre la fin du dernier mot et le début du premier mot suivant**, sans chevauchement entre deux répliques, puis resserrer chaque réplique sur sa propre zone (voir `moteur_web/oc_build.py`).
- **Minutage mot à mot** : pour chaque prise, récupérer les mots datés d'ElevenLabs (`creative_get_flow_run_status`, ou `creative_add_flow_asset_node` puis `creative_transcribe_audio`, 0 crédit) et s'en servir pour découper ; ne pas deviner les frontières par les silences.
- **Volume des voix secondaires (Coco)** : les prises de Coco sortent 5 à 15 dB plus bas que Bob. Normaliser chaque réplique au niveau de Bob (environ −17 dB RMS, pic limité) avant le mixage.
- **Mixage** : musique baissée sous la voix (sidechain), environ 16 dB sous la voix ; volume final −14 LUFS pour YouTube.
- **Avant d'envoyer** : vérifier qu'aucune réplique ne chevauche la suivante et que chaque voix a un niveau proche de celui de Bob.

## 12. « La vie de Bob » : nouvelle formule « décor vivant » (validée le 10 décembre 2026, épisode 2 prévu ce week-end)
- **Bob en voix off** (le vieux Bob raconte), donc pas de synchro des lèvres. Images réalistes **gemini-3.1-flash-image**, 9:16, 2K, avec la référence Bob enfant (`70JV7UjScsIe5W03nP6l`) branchée. Test réussi : ~460 crédits par image (insister sur les taches de rousseur dans la consigne).
- **Animation en code** (`saga/parallax_demo.py`) : détourage de Bob (birefnet-v2-bg-removal, ~15 crédits), décor reconstitué derrière lui, effet de profondeur, fumée, lumière qui vacille, braises, flash + tremblement au canon, grain. Bruitages avec `moteur_web/sfx_lib.py`.
- **Un seul vrai clip** (kling-2.5-turbo, ~2 130 crédits) pour les 2 premières secondes.
- Budget d'un épisode d'une minute : **environ 8 400 crédits** (contre ~47 000 avec l'ancienne formule). Toujours annoncer le devis exact avant de lancer.
- Flow ElevenLabs du test : `NT7SxLPMt0pU4Bkqzk87`. Avant de commencer l'épisode 2 : vérifier les faits de 1708 et demander les stats de l'épisode 1 réaliste.

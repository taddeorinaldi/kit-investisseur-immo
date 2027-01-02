# STUDIO — Histoires de Bob (guide de travail quotidien)

Fichier tenu par Claude. **Mis à jour après chaque débrief** (leçons + planning), sauvegardé sur la branche `claude/ecstatic-bell-afxjzg`.
Les règles de fond (personnage, voix, accroche, sous-titres, formats, moteur) sont dans `CLAUDE.md` : elles s'appliquent toujours.

---

## 1. La journée type (heure de Paris)

| Heure | Qui | Quoi |
|---|---|---|
| 9 h 10 | Claude (tâche programmée) | **Débrief** court envoyé en notification → réponses aux commentaires → script + scènes de la vidéo du jour → **story** livrée avant midi |
| 12 h–13 h | Taddeo | poste la story (+ le sondage proposé) |
| ~17 h 30 | Claude (tâche programmée) | **Production** : voix (estimation puis génération), rendu, planche d'aperçus, contrôle du son → livraison **avant 19 h** : vidéo + description + 5 hashtags |
| 19 h–19 h 30 | Taddeo | poste la vidéo (TikTok, YouTube Shorts, Instagram) |

### Débrief du matin (court : lisible sur téléphone)
Pour chaque vidéo récente (les 3 dernières + toute vidéo qui bouge encore) :
- vues, durée moyenne, % vue en entier, abonnés gagnés, sources de trafic ;
- **rétention à 1 s / 2 s / 3 s / 5 s / 10 s**, et le moment où ça décroche + pourquoi (regarder ce qui se passe à l'écran à cette seconde, dans le `*_shots.js` de l'épisode) ;
- nouveaux commentaires (et les réponses faites) ;
- ✅ ce qui marche / ❌ ce qui ne marche pas / 👉 **la leçon appliquée à la vidéo du jour** ;
- le coût prévu de la voix du soir (estimation ElevenLabs, 0 crédit pour l'estimer).

Sources : Windsor.ai — `tiktok_organic` (compte `histoires.de.bob`, id `_000vXi6nILW3Jg4Fv4kOr6zvGO1egQoO6Gh` ; **ne jamais utiliser « uneminuteailleurs »**, c'est un autre compte) et `youtube` (compte 211917). Les stats YouTube « analytics » arrivent avec ~2 jours de retard ; `video_view_count` est à jour. L'essai Windsor ne couvre que les 30 derniers jours (`date_preset` "last_30dT").

### Story du jour (livrée avant midi)
- 9:16, 1080×1920, **10 à 15 s**, avec le décor et les personnages de la vidéo du soir (même `*_world.js`).
- **Pose la question, ne donne pas la réponse.** Gros texte « **CE SOIR · 19H** ».
- Sans voix (0 crédit) : musique + bruitages (`sfx_lib.py`), Bob et Coco expressifs, bouche fermée.
- Fichiers : `moteur_web/story_<préfixe>.html` (+ `stories/AAAA-MM-JJ.mp4`, non versionné). Toujours **une idée de sondage** (2 choix, liée au sujet).

### Production du soir
1. Voix : `estimate_only` puis génération (1 prise). Mots datés (scribe, 0 crédit), `<préfixe>_build.py` → minutage, 61–65 s.
2. Rendu `render.js`, **planche d'aperçus** (≈20 images) vérifiée à l'œil : rien de coupé, titre qui ne touche pas Bob, sous-titres lisibles, panneaux au bon moment.
3. Son : bruitages + mixage, **−14 LUFS** (mesurer avec `ebur128` sur le mp4 final), chaque voix à un niveau proche de Bob, aucune réplique qui chevauche.
4. Livraison : `<épisode>_final.mp4` + `videos/NN_sujet/publication.txt` (TikTok / YouTube / Instagram, 5 hashtags max) + commit et push.
- **Format des descriptions (demandé par Taddeo le 27/12)** : toujours donner dans la discussion un seul bloc à copier, exactement comme `videos/13_reveillon/publication.txt` (=== TIKTOK (publier vers 19 h) ===, === YOUTUBE SHORTS ===, === INSTAGRAM REELS ===), 4 lignes courtes + hashtags, sans section en plus.

---

## 2. Crédits ElevenLabs (règle pour les tâches automatiques)
- Le débrief du matin **annonce** le coût de la voix du soir.
- À 17 h 30, la voix est générée **seulement si le coût ≤ 1 000 crédits et ≤ l'annonce du matin + 10 %**. Sinon : on n'y touche pas, et on prévient Taddeo.
- Un épisode réaliste de la saga (~8 400 crédits) ou toute image/vidéo IA : **jamais sans son accord écrit**, donné dans la conversation du débrief et noté ici dans le planning (« accord saga : oui, le JJ/MM »).
- Une seule prise par génération.
- **Prix doublé (constaté le 02/01)** : la même réplique de Coco est estimée à 198 crédits, contre 99 le 30/12 (eleven_v4 et eleven_v3 : même prix, ~1 crédit par caractère, espaces et balises compris). Un épisode complet passe de ~640 à ~1 300 crédits. Pour rester sous 1 000 : **~1 000 caractères au total**, une ligne vide à la place de `[pause]`, 5 ou 6 balises d'émotion au maximum, Bob à vitesse normale.

## 3. Commentaires (au nom de Taddeo, voix de Bob)
- Réponses **courtes, chaleureuses, pas enfantines, 1 emoji max**, qui finissent par **une question** qui relance.
- **Jamais** de réponse aux insultes ni aux sujets sensibles (politique, religion, violence, santé…) : on laisse. **Spam → masqué** (`hide_comment` TikTok, `moderate_comment` YouTube).
- **Jamais de promesse** (« la vidéo arrive demain »…), **jamais d'information personnelle**.
- Une idée proposée par un abonné → ajoutée aux idées (§ 6), programmée dans le planning ; quand la vidéo sort, on lui répond sous son commentaire pour la lui signaler.
- Ne jamais commenter ou liker avec un second compte.
- Chaque réponse publiée est listée dans le débrief.
- YouTube : lecture **et** réponse aux commentaires fonctionnent via Windsor (constaté le 02/01 : champs `comment_id`, `comment_video_id`, `comment_text`, puis `youtube_reply_to_comment`). À relire à chaque débrief, mêmes règles que TikTok.

## 4. Sécurité
- Jamais de mot de passe ni de secret dans la discussion : TikTok et YouTube passent par Windsor.ai, la voix par ElevenLabs.
- **La publication reste manuelle** : Claude ne poste jamais de vidéo ni de story (pas de `create_video_post`, pas de `upload_video`).
- Pas d'adresse e-mail ni de donnée personnelle dans les fichiers, les commits ou les réponses.

---

## 5. Leçons tirées des stats (avec les chiffres)

### Rétention TikTok (part des spectateurs encore là)
| Vidéo | Vues | 1 s | 2 s | 3 s | 5 s | 10 s | Temps moyen |
|---|---|---|---|---|---|---|---|
| Tricorne | 557 | 72 % | 45 % | 34 % | 24 % | 16 % | 7,2 s |
| Pommes | 843 | 72 % | 56 % | 44 % | 27 % | 15 % | 8,2 s |
| Drapeau noir | 251 | 76 % | 51 % | 42 % | 30 % | 18 % | 9,5 s |
| Corsaires (35 s) | 303 | 74 % | 59 % | 49 % | 39 % | 32 % | 10,7 s |
| Surnoms | 266 | 71 % | 51 % | 45 % | 34 % | 25 % | 10,9 s |
| Saga ép. 1 | 198 | 65 % | 33 % | 21 % | 14 % | 8 % | 3,8 s |
| Lapin | 262 | 72 % | 54 % | 40 % | 30 % | 20 % | 11,4 s |
| Code | 240 | 74 % | 56 % | 48 % | 38 % | 30 % | 21,8 s |
| Saga ép. 2 | 88 | 68 % | 49 % | 35 % | 19 % | 13 % | 6,4 s |
| Père Noël | 90 | 73 % | 54 % | 44 % | 28 % | 16 % | 11,3 s |
| **Cerveau en compote** (3 j) | 76 | **81 %** | **74 %** | **59 %** | 35 % | 17 % | 7,8 s |
| Boulets rouges (3 j) | 85 | 70 % | 56 % | 47 % | 33 % | **21 %** | 8,9 s |
| Sapin (60 h) | 223 | 75 % | 54 % | 41 % | 25 % | **9 %** | 5,2 s |
| **Bûche** (60 h) | **222** | 77 % | 57 % | 47 % | **37 %** | **25 %** | **13,7 s** |
| Réveillon (3 j) | 221 | 74 % | 52 % | 41 % | 31 % | 18 % | 8,9 s |
| Saga ép. 3 « Rio » (38 h ; 62 h pour les vues) | 230 | 61 % | **28 %** | **18 %** | **11 %** | **4 %** | **3,4 s** |
| **Bâbord et tribord** (62 h) | 241 | 73 % | 55 % | 46 % | 31 % | 23 % | **13,6 s** |
| 1er janvier (12 h) | 221 vues | 67 % | 50 % | 40 % | 31 % | 24 % | 10,4 s |

### Ce qui marche
- **L'accroche « compote »** : gros plan de Bob + objet qui saute dès 0,2 s (POP) + phrase choc de 5 mots qui parle au spectateur (« Ta compote, c'était du pigeon ! ») → **74 % à 2 s** (record, contre ~52 % en moyenne).
- Le milieu des vidéos « Code » et « Corsaires » tient (30–32 % à 10 s) : enjeu clair, action continue.
- YouTube Shorts fait ~5× TikTok (~1 200 vues par vidéo) : **YouTube = plateforme principale**.
- La saga ép. 2 rapporte le plus d'abonnés sur YouTube (+10).
- **2 rebondissements avant 6 s** (Boulets : Coco grillé à 2,5 s, BOUM à 4,5 s) → **21 % à 10 s** contre 17 % pour Compote : le milieu tient mieux.

### Ce qui ne marche pas
- **Entre 3 s et 10 s** (compote : 59 % → 17 %) : après l'accroche, la question de l'abonnée et l'explication arrivent trop tôt et trop lentement. → Enchaîner une 2e surprise avant 5 s, retarder le « cours ».
- Les sagas réalistes décrochent vite sur TikTok (33 % et 49 % à 2 s).
- Les thèmes sensibles (Père Noël : feu, prêtres, enfants) semblent bridés par TikTok dès le test.
- Commentaires et partages ≈ 0 sur les dernières vidéos malgré les questions A/B.
- **Accroche Boulets plus faible que Compote** (57 % à 2 s contre 74 %) : phrase de 7 mots sur un problème de Bob (« ce boulet… ton bateau ») et objet déjà visible avant le POP. Compote : 5 mots, l'objet surgit.
- TikTok bloqué vers 75–90 vues par vidéo depuis le 11/12 (petits lots de test, 100 % « Pour toi »).
- **Sapin : chute entre 3 s et 7 s** (41 % → 14 %, puis **9 % à 10 s**, le pire score depuis la saga). Les 2 rebondissements étaient des gags **hors sujet** (pomme sur Coco, neige sur Bob) et la question n'arrive qu'à **7,7 s**. Pour le spectateur, rien n'avance pendant 5 s.

### Leçon du 22/12 (Sapin)
- ✅ TikTok a poussé Sapin plus large : **213 vues en 12 h** (2,3× la moyenne récente, 98,6 % « Pour toi »). YouTube : **1 165 vues en 12 h**.
- ❌ Rétention à 10 s : 9 % (contre 21 % pour Boulets).
- 👉 **Les rebondissements doivent servir la question** (un gag lié au mystère, repris plus tard dans l'explication), et **la question doit être posée avant 6 s**.
→ Appliqué à « Bûche » : la bûche flambe à 0,15 s, Bob verse du vin à ~4 s (= la vraie tradition provençale, rappelée à 16 s), question à ~5 s.

### Leçon du 02/01 (1er janvier à 12 h)
- ✅ YouTube : **1 184 vues en 12 h**, retour au niveau habituel (Bâbord : 252 le 1er jour). Chaîne : 50 abonnés (+2). Un commentaire (« Le 10 avril, c'est ma fête »). TikTok : 221 vues, **21 likes** (Bâbord : 5 à 14 h).
- ❌ TikTok, départ plus faible : 67 % à 1 s, 50 % à 2 s, 40 % à 3 s (Bâbord 73 / 55 / 46). L'accroche « Bonne année ? Reviens à Pâques ! » est une **idée abstraite** ; Compote (81 / 74 / 59) montrait un **objet** qui sort d'un bocal.
- ❌ Chute **entre 10 s et 20 s** : 24 % → 14 % (Bâbord : 23 % → 20 %). C'est le passage « Pâques bouge… deux fois le 10 avril… ou jamais » : un raisonnement à suivre, pas une action.
- Publiée à 20 h 52 (d'habitude vers 19 h 15). Effet inconnu.
- 👉 Accroche = un objet concret qui surgit et que la phrase nomme. Entre 10 et 20 s : des objets, un personnage, une action ; pas de calcul. Appliqué à « Les trésors » (fioles qui jaillissent du coffre ; voile, corde et sucre qui tombent ; Barbe Noire à 16 s).

### Leçon du 01/01 (Bâbord et tribord à 62 h, premières analyses YouTube)
- ✅ Sur YouTube, ceux qui restent regardent **plus longtemps que pour Réveillon et Bûche** le 1er jour ou au total : 30,5 s et 44 % vus (Réveillon 27,6 s et 35 %, Bûche 29,7 s et 41 %). À la moitié de la vidéo : 40 % encore là (Bûche 38 %, Réveillon 27 %). Le contenu n'est donc pas en cause dans la faible diffusion.
- ❌ **Part de vues engagées le 1er jour** (vues engagées ÷ vues : ceux qui ne balayent pas tout de suite) : Bâbord **49 %**, le plus bas des cartoons. Les autres : Père Noël 52 %, Code 53 %, Surnoms 53 %, Lapin 55 %, Compote et Réveillon 56 %, Sapin 57 %, Bûche 59 %, Boulets 66 %. Plus cette part est haute, plus la vidéo est montrée le 1er jour (corrélation 0,7 sur 13 vidéos). **Indice, pas une preuve** : la marge d'erreur de Bâbord est de ±6 points, et la capture YouTube Studio (« ont regardé / ont balayé ») manque toujours.
- ❌ Départs YouTube de Bâbord : 104 % → 60 % entre 4,5 s et 13 s (début de l'explication : « les Hollandais », puis « Autrefois… la grande rame »), et 29 % → 10 % entre 50 s et 58 s (après « Mon verdict ? », comme sur TikTok).
- 👉 **Nouvel indicateur à suivre à chaque débrief : la part de vues engagées du 1er jour. Objectif : 56 % ou plus.** Elle se joue sur l'image 0 et la 1re seconde.

### Leçon du 31/12 (Bâbord et tribord à 38 h)
- Une seule vague, comme toujours : TikTok 245 → 248 vues en 24 h (235 spectateurs), courbe inchangée. YouTube : 230 → 341 (+111 en 24 h), donc **pas de 2e vague** pour l'instant.
- ✅ La rétention (23 % à 10 s, 17 % à 30 s, 9 % à 50 s) et le temps moyen restent parmi les meilleurs. ❌ 5 likes (2 %), 0 commentaire TikTok, 0 partage, 0 abonné ; un seul commentaire, sur Instagram (une astuce).
- 👉 Appliqué à « 1er janvier » : le titre pose la question et personne ne la redit ; nouveau décor à ~2,3 s ; surprise après le verdict (« décembre » = dix) ; question en 1 mot que tout le monde peut remplir (son mois de naissance).

### Leçon du 30/12 (Bâbord et tribord à 14 h)
- ✅ TikTok : **245 vues en 14 h**, 13,7 s de moyenne (au niveau de Bûche), 3,1 % vue en entier. Le milieu tient très bien : 23 % à 10 s, 20 % à 20 s, 17 % à 30 s, 13 % à 40 s, **9 % à 50 s** (Bûche 7 %, Réveillon 5 %).
- ❌ Chute **entre 3 s et 5 s** (46 % → 31 %) : c'est la réplique de Coco « Pourquoi bâbord et tribord, d'abord ? ». Elle répète la question déjà écrite dans le titre depuis l'image 0, sur un plan où rien ne change.
- ❌ Chute **entre 48 s et 53 s** (12 % → 6 %) : elle commence pile sur « Mon verdict ? », qui annonce la fin.
- ❌ Seulement 5 likes (2 %), contre 21 à 25 pour Bûche et Réveillon à 12 h. 0 commentaire malgré « gaucher ou droitier ? ».
- ❌ YouTube : **230 vues en 14 h**, contre 1 370 (Bûche, 12 h) et 1 363 (Réveillon, 1er jour). Publiée à la même heure que d'habitude (19 h 15). Cause inconnue : à relire le 31/12.
- 👉 **Quand le titre pose déjà la question, ne pas la faire redire** : commencer la réponse dès 2,5 s, avec un changement de décor.
- 👉 **Garder une surprise après le verdict** (ou l'annoncer avant : « et la fin va te surprendre »), pour que « Mon verdict » ne serve plus de signal de sortie.
- Correction : Rio est passée de 96 à **230 spectateurs** sur TikTok entre 38 h et 62 h (2e vague, ou compteur en retard). Sa rétention reste la pire ; sa diffusion TikTok, elle, est normale.

### Leçon du 29/12 (Rio à 38 h, Réveillon à 3 j)
- ❌ Rio est confirmée comme la vidéo la plus faible : 42 vues YouTube, 96 spectateurs TikTok, 5 likes, 0,8 % vue en entier (Bûche et Réveillon : 2 %).
- ✅ Réveillon : 9 s de moyenne sur TikTok, mais **+6 abonnés sur YouTube** (deuxième meilleur score, à égalité avec Boulets). Les cartoons courts sur une expression ou une tradition restent la valeur sûre.
- ❌ Défaut trouvé dans le moteur : Bob clignait des yeux **exactement à l'image 0** (`engine.js`, cycle de 3,7 s), donc l'œil fermé sur la miniature quand il est à l'écran au départ. Corrigé le 29/12.
- 👉 « Bâbord et tribord » : vérifier l'image 0 en grand (œil ouvert, seau visible au-dessus de Coco dès le départ, titre qui ne touche pas le chapeau).

### Leçon du 28/12 (Saga ép. 3 « Rio » à 12 h)
- ❌ **Pire rétention de la chaîne sur TikTok** : 60 % à 1 s, 28 % à 2 s, 16 % à 3 s, 10 % à 5 s, 3 % à 10 s, 2,8 s de moyenne, 4 likes. La diffusion est normale (97 % « Pour toi ») : c'est l'image et le rythme qui font partir.
- ❌ Ce qu'on voit à l'écran : un seul plan sombre du vieux Bob pendant 4,5 s, sans action, avec une phrase lente (le mot « bandeau » n'arrive qu'à 1,8 s). Au changement de plan, l'histoire commence comme un cours (« Celle de Rio… ») : encore 10 % → 3 % entre 5 s et 7 s.
- Les 3 épisodes réalistes sont les plus faibles à 2 s (33 %, 49 %, 28 %) ; les cartoons tiennent entre 45 % et 74 %. L'épisode a coûté 12 453 crédits, contre ~650 pour un cartoon.
- ❌ **YouTube (lu à 9 h 10) : 29 vues en 14 h**, contre 1 165 (Sapin) et 1 370 (Bûche) en 12 h. YouTube ne l'a presque pas montrée. Une vidéo y fait presque toutes ses vues le 1er jour (ép. 2 : 1 207 sur 1 410 ; ép. 1 : 84 sur 111), donc un rattrapage est peu probable. Cause inconnue ; à noter : titre presque identique à celui du 27/11 (« Pourquoi les pirates portaient un bandeau ? »).
- Saga réaliste sur YouTube : 111, 1 410 (+10 abonnés) et 29 vues. Une réussite sur trois ; les cartoons font entre 770 et 1 550 vues à chaque fois.
- 👉 **Plus d'épisode réaliste sans demande de Taddeo.** Proposition faite le 28/12 : continuer la saga en cartoon (~650 crédits). Relire Rio le 29/12 pour confirmer.
- 👉 Ne pas reprendre un titre YouTube déjà utilisé, même à peu près.
- 👉 « Bâbord et tribord » respecte déjà la leçon : décor clair, seau d'eau sur Coco dès l'image 0, question à 2,5 s.

### Leçon du 27/12 (Réveillon à 12 h)
- ✅ L'accroche tient comme d'habitude (74 % à 1 s), et les likes partent vite (25 en 12 h).
- ❌ Entre 3 s et 7 s, on passe de 41 % à 23 % : deux gags d'affilée (Coco à 2,6 s, le BONG de minuit à 5,6 s) avant la question, posée seulement à 7,7 s. À 10 s, il reste 18 %, contre 25 % pour Bûche.
- 👉 La question doit être dite avant 4 s, et le début de la réponse avant 6 s : un seul gag avant la question, pas deux. Appliqué à « bâbord et tribord » (question à 2,5 s, réponse lancée à 5,3 s).

### Leçon du 26/12 (Bûche à 60 h)
- ✅ Le milieu tient : 37 % à 5 s, puis la courbe ne perd que 4 points entre 10 s et 20 s (25 % → 21 %).
- ❌ La plus forte chute après l'accroche a lieu entre 40 s et 50 s (12 % → 7 %) : c'est le passage « Paris, Lyon, Saint-Germain… Antoine Charabot, 1879 ». Cela confirme qu'il ne faut pas faire de listes de noms ni de dates.
- 👉 Pour la suite : un seul nom ou une seule date par vidéo, et un rebondissement visuel (Coco, un objet qui tombe) vers 40 s pour tenir jusqu'au verdict.

### Leçon du 24/12 (Bûche à 12 h)
- ✅ **Meilleure rétention depuis « Code »** : 37 % à 5 s et **24 % à 10 s** (Sapin : 25 % et 9 %), puis une courbe presque plate (22 % à 20 s, 16 % à 30 s). Temps moyen **13,9 s** (×2,6 par rapport à Sapin), 21 likes (9,5 % des vues, contre 5,4 % pour Sapin), 2 enregistrements, 2,1 % vue en entier. YouTube : **1 370 vues en 12 h** (meilleur départ de la chaîne), 25 likes.
- ❌ Toujours **43 % partis avant 2 s**. 0 commentaire malgré « chocolat ou marrons ? », 0 partage, 0 abonné. Petite chute **entre 33 s et 41 s** (16 % → 11 %) : la liste « Paris, Lyon, Saint-Germain… » et la carte, plus lentes.
- 👉 **Ce qui a marché** : le gag d'ouverture **est** l'indice de la réponse (le vin versé sur la bûche = la vraie tradition, rappelée à 16 s), et la question arrive à 5,8 s. **À refaire pour « Réveillon »** : un gag d'accroche qui sert la réponse, la question avant 6 s, **pas de liste de noms ou de lieux**, et une fin plus courte après le verdict. Pour les commentaires, essayer une réponse en **emoji** (« Réponds 🍫 ou 🌰 »), encore plus simple qu'un mot.

### Leçon du 23/12 (Sapin à 36 h)
- ✅ Sapin reste la meilleure portée TikTok depuis le 09/12 (**220 vues**, contre 85–101 pour les 3 précédentes).
- ❌ Une seule vague : **+7 vues en 24 h** sur TikTok (213 → 220) et sur YouTube (1 165 → 1 172). Sur YouTube, **9 likes pour 1 172 vues (0,8 %)**, le plus faible de la chaîne (Code 4,1 %, Surnoms 3,4 %, Boulets 1,5 %). 0 commentaire, 0 partage, 0 abonné TikTok.
- 👉 Le sujet de saison attire la 1re vague, mais **le contenu décide des likes** : la vidéo doit tenir sa promesse vite. Pour « Bûche » : la question à ~5 s, puis la vraie tradition (le vin versé = la tradition provençale) et un verdict clair. Pour « Réveillon » : même structure, un rebondissement lié au sujet avant 6 s.

### Leçon pour la prochaine vidéo (mise à jour le 19/12)
**Combiner les deux réussites** : l'accroche « compote » (gros plan, objet qui surgit ou flambe à 0,15 s, phrase de 5–6 mots avec « ton/tu » qui crée un manque) **et** les 2 rebondissements avant 6 s de « Boulets ». La question à ~6 s, l'explication après.
→ Appliqué à « Boucanier » : « Ton steak a créé les pirates ! » (6 mots), la viande flambe à 0,15 s, Coco pleure dans la fumée à ~2 s, un taureau sauvage charge à ~4 s, la question à ~6,3 s.

---

### Incident du 18/12 (1er débrief automatique)
- La tâche programmée n'avait **pas les connecteurs** (Windsor, ElevenLabs) : à ajouter par Taddeo sur chaque tâche programmée.
- Le **push GitHub a été bloqué** dans la session automatique : le travail du matin a été récupéré et la vidéo faite dans la session principale.
- Une session programmée n'apparaît pas dans « Sessions récentes » de l'appli : ses fichiers envoyés y sont introuvables pour Taddeo.
- **Correction** : depuis le 18/12, les deux tâches programmées (7 h 47 et 17 h 13) tournent **dans la conversation « Capitaine BOB »** (connecteurs présents, push possible, tout visible au même endroit). Les anciennes tâches en sessions séparées sont désactivées.

### YouTube Shorts (relu le 19/12 via Windsor ; l'essai gratuit ne lit que les 30 derniers jours)
| Vidéo | Vues | Vues engagées | Durée moy. | % vu | Likes | Abonnés |
|---|---|---|---|---|---|---|
| Cerveau en compote (5 j) | 1 200 | 670 | **42,2 s** | **54 %** | 25 | +2 |
| Boulets rouges (3 j) | 1 321 | **863** | 29,1 s | 38 % | 20 | **+6** |
| Père Noël (6 j) | 1 259 | 704 | 25,4 s | 34 % | 19 | +1 |
| **Bûche** (5 j, lu le 28/12) | **1 550** | **890** | 29,7 s | 41 % | 26 | +4 |
| Réveillon (4 j, lu le 30/12) | 1 490 | 828 | 27,8 s | 36 % | 25 | **+6** |
| Bâbord et tribord (62 h, lu le 01/01 ; analyses du 1er jour seulement, 252 vues) | **345** | 124 | 30,5 s | 44 % | 4 | 0 |
| 1er janvier (12 h, lu le 02/01 ; analyses pas encore disponibles) | **1 184** | — | — | — | 15 | — |
| Sapin (7 j, lu le 28/12) | 1 305 | 745 | 23,1 s | 31 % | 10 | +2 |
| Saga ép. 3 « Rio » (62 h, lu le 30/12) | **42** | 16 | 30,0 s | 50 % | 4 | +1 |
| Saga ép. 2, surnom Bob | 1 408 | 855 | 34,0 s | 49 % | 42 | **+10** |
| Code des pirates | 1 195 | 633 | 35,3 s | 51 % | 49 | +4 |
- Compote : **15× plus de vues que sur TikTok** (1 135 contre 76), et la meilleure durée moyenne d'un Short de ~1 min.
- Boulets rouges (YouTube, 3 j) : 1 321 vues, **863 vues engagées (record)**, +6 abonnés, contre 85 vues sur TikTok (**15×**).
- 21/12 : « Boucanier » (publiée le 20/12) n'apparaît pas encore dans Windsor (TikTok ni YouTube) : à relire demain.
- 22/12 : Boucanier est **toujours absente** des deux plateformes → sans doute pas publiée (à confirmer avec Taddeo).
- 22/12, vues YouTube totales : Sapin **1 165 (12 h)**, Saga ép. 2 1 409, Corsaires 1 367, Boulets 1 356, Pommes 1 276, Père Noël 1 273, Surnoms 1 222, Compote 1 212. Le quota d'analyses YouTube de Windsor était épuisé : durée moyenne et abonnés seront relus demain.
- Plus loin dans la vidéo (TikTok, part encore là à 20 s / 30 s) : Boulets 13 % / 10 %, Père Noël 11 % / 11 %, Compote 9 % / 6 %. Les rebondissements de Boulets gardent mieux le milieu.
- Débrief du 20/12 : aucun nouveau commentaire TikTok depuis le 07/12 (tous ont une réponse).
- Débrief du 22/12 : toujours aucun nouveau commentaire TikTok, 0 partage sur Sapin.
- 23/12, vues YouTube totales : Saga ép. 2 1 409, Corsaires 1 367, Boulets 1 363, Pommes 1 276, Père Noël 1 273, Surnoms 1 222, Compote 1 213, Code 1 199, Lapin 1 189, **Sapin 1 172 (36 h, 9 likes)**. Quota d'analyses YouTube de Windsor encore épuisé (durée moyenne et abonnés non lus). Boucanier toujours absente des deux plateformes.
- Débrief du 23/12 : aucun nouveau commentaire TikTok (tous ont une réponse).
- 24/12, vues YouTube totales : **Bûche 1 370 (12 h, 25 likes)**, Saga ép. 2 1 409, Corsaires 1 367, Boulets 1 363, Sapin 1 278 (+106 en 24 h, 11 likes), Pommes 1 277, Père Noël 1 273. Quota d'analyses YouTube encore épuisé. Boucanier toujours absente des deux plateformes.
- Débrief du 24/12 : aucun nouveau commentaire TikTok. Bûche : 99,2 % « Pour toi ».
- Débrief du 25/12 : Bûche à 36 h = **225 vues TikTok (+4 en 24 h : une seule vague, comme toujours)**, 13,8 s de moyenne, rétention inchangée (25 % à 10 s, 22 % à 20 s, 17 % à 30 s, 12 % à 40 s), 97,9 % « Pour toi ». Aucun nouveau commentaire. YouTube : quota Windsor épuisé (relu demain).
- Débrief du 26/12 : Bûche à 60 h = 222 spectateurs TikTok, 13,7 s, 22 likes, 2 enregistrements, 0 commentaire, 0 partage, 0 abonné. Courbe : 1 s 77 %, 2 s 57 %, 3 s 47 %, 5 s 37 %, 10 s 25 %, 20 s 21 %, 30 s 17 %, 40 s 12 %, **50 s 7 %**, 60 s 2 %. **Réveillon (25/12) absente de TikTok dans Windsor** → pas encore publiée ? (à confirmer avec Taddeo). Aucun nouveau commentaire. YouTube : quota Windsor épuisé (comme chaque matin avant 9 h).
- Débrief du 27/12 : Réveillon (publiée le 26/12 à 19 h 10, 12 h) = 25 likes (déjà plus que Bûche à 60 h), 2 enregistrements, 0 commentaire, 0 partage, 0 abonné, 98 % « Pour toi », 9,0 s de moyenne. Courbe : 1 s 74 %, 2 s 52 %, 3 s 41 %, 5 s 31 %, 7 s 23 %, 10 s 18 %, 20 s 11 %, 30 s 10 %, 40 s 6 %. Nombre de spectateurs pas encore donné par TikTok. Aucun nouveau commentaire. YouTube : quota Windsor encore épuisé à 8 h.
- Débrief du 28/12 : Réveillon à 36 h = 215 spectateurs TikTok, 25 likes (+0 en 24 h), 2 enregistrements, 0 commentaire, 0 partage, 0 abonné, 8,9 s ; courbe inchangée (20 s 11 %, 30 s 9 %, 40 s 6 %, 50 s 5 %). Bûche : 224 spectateurs, 22 likes (plus rien ne bouge). Saga ép. 3 publiée le 27/12 à 19 h 22 : 4 likes, nombre de spectateurs pas encore donné. Aucun nouveau commentaire. YouTube : quota Windsor épuisé (il se recharge à 9 h, heure de Paris) → **débrief décalé de 7 h 47 à 9 h 10 à la demande de Taddeo (28/12)** ; chiffres YouTube lus à 9 h 10.
- 28/12 à 9 h 10, YouTube : **47 abonnés** (31 le 16/12), 17 595 vues au total. Bûche 1 550 (record de la chaîne, 890 vues engagées, 1 partage = le premier), Réveillon 1 483 (38 h), Saga ép. 2 1 410, Corsaires 1 367, Boulets 1 363, Sapin 1 305, Pommes 1 277, Père Noël 1 274, Surnoms 1 223, Compote 1 213, Code 1 199, Lapin 1 189, Saga ép. 1 111, Ocracoke 48, **Saga ép. 3 29 (14 h)**. Les analyses détaillées ont ~2 jours de retard (rien encore pour Réveillon ni Rio). Quota OK à 9 h 10.
- Courbe YouTube de Bûche : 82 % à 10 % de la vidéo (~6 s), 60 % à 20 % (~12 s), 38 % à la moitié, 10 % à 90 %. Saga ép. 2 : 39 % à la moitié et encore 34 % à 85 %, d'où ses abonnés (hypothèse).
- Débrief du 29/12 (9 h 10) : TikTok, Rio à 38 h = 96 spectateurs, 5 likes, 3,4 s, 96,8 % « Pour toi », 0 commentaire, 0 partage, 0 abonné ; Réveillon 221 spectateurs (+6), 25 likes ; Bûche 224, 22 likes. Aucun nouveau commentaire. YouTube : **48 abonnés** (+1), 17 617 vues ; Bûche 1 550, Réveillon 1 489, Rio 42 (+13 en 24 h).

- Débrief du 30/12 (9 h 10) : TikTok, Bâbord à 14 h = 245 vues, 5 likes, 1 enregistrement, 0 commentaire, 0 partage, 0 abonné, 99,6 % « Pour toi » ; Rio 230 spectateurs, 5 likes ; Réveillon 221, 25 likes. Aucun nouveau commentaire. YouTube : 48 abonnés (+0), 17 786 vues ; Bûche 1 552, Réveillon 1 490, Bâbord 230, Rio 42 (+0 en 24 h). Rio : les 16 vrais spectateurs YouTube en ont vu la moitié (50 %), donc c'est la diffusion qui a manqué (très petit échantillon).
- 30/12 au soir, **Instagram** (compte `les.histoires.de.bob`, pas connecté à Windsor : Taddeo envoie des captures) : 1er commentaire sur « Bâbord », un abonné donne sa propre astuce (2e lettre : dRoite / tRibord, gAuche / bÂbord ; vérifiée, elle est juste). Réponse proposée à Taddeo, à copier. 👉 Une **astuce à retenir** donne envie d'ajouter la sienne : tester comme question finale « Et toi, c'est quoi ton astuce ? ».
- 30/12 à 22 h, **pourquoi Bâbord ne fait que ~325 vues sur YouTube ?** (question de Taddeo ; 321 lues dans Windsor à 26 h, 2 likes). Chaque Short cartoon d'environ 1 min reçoit ~1 200 à 1 550 vues, à ~97 % du fil Shorts et presque toutes en 1 ou 2 jours, puis s'arrête : c'est la vague de test de YouTube, pas un public acquis. Bâbord n'a pas reçu cette vague. Aucun réglage différent (catégorie, HD, durée, heure, tags). **Hypothèse, 2 cas seulement** : la vidéo qui suit un épisode réaliste raté démarre moins fort (ép. 1 à 111 vues → Lapin 594 le 1er jour, puis 512 le lendemain ; Rio à 42 → Bâbord). Une vague en retard reste possible (Lapin, Surnoms, Père Noël ont eu une 2e poussée). Il manque la donnée clé, visible seulement dans YouTube Studio : « ont regardé / ont balayé » et les affichages dans le fil → demandée à Taddeo. Ne pas supprimer ni republier la vidéo.
- Courbe YouTube de Réveillon : personne ne part pendant ~5 s, puis on tombe de 108 % à 49 % entre 5 s et 13 s (gag de minuit à 5,6 s, question seulement à 7,7 s), et 27 % à la moitié. 97 % des vues viennent du fil Shorts, 40 vues de la recherche.
- Débrief du 31/12 (9 h 10) : TikTok, Bâbord 235 spectateurs, 13,5 s, 3 % vue en entier, 5 likes, 1 enregistrement, 99 % « Pour toi » ; Rio 230 ; Réveillon 222, 25 likes. Aucun nouveau commentaire TikTok. YouTube : 48 abonnés (+0), 17 952 vues ; Bûche 1 552, Réveillon 1 490, Bâbord 341, Rio 45. Analyses détaillées de Bâbord pas encore disponibles.
- Débrief du 01/01 (9 h 10) : **« 1er janvier » (prévue le 31/12 à 19 h) absente de TikTok et de YouTube** (YouTube relu à 9 h 11) → sans doute pas publiée, à confirmer avec Taddeo. TikTok : Bâbord 241 spectateurs (+6), 13,6 s, 5 likes, 1 enregistrement, 3 % vue en entier, 98,9 % « Pour toi » ; Rio 233, 5 likes ; Réveillon 223, 25 likes. Aucun nouveau commentaire, donc aucune réponse. YouTube : 48 abonnés (+0), 17 975 vues (+23) ; Bûche 1 552, Réveillon 1 490, Bâbord 345 (+4), Rio 46. Bâbord : 99 % des vues du 1er jour viennent du fil Shorts.
- Débrief du 02/01 (9 h 10) : **« 1er janvier » publiée le 01/01 à 20 h 52** (TikTok et YouTube). TikTok : 221 vues, 10,4 s, 2 % vue en entier, 97 % « Pour toi », 21 likes ; Bâbord 253 vues, 14,2 s, 6 likes ; Rio 236, 6 likes. YouTube : 50 abonnés (+2), 19 025 vues ; 1er janvier 1 184, Bûche 1 553, Réveillon 1 492, Bâbord 352, Rio 48. Crédits ElevenLabs : 86 742. **3 réponses publiées** : gnousgnous sous « Compote » (le pigeon voyageur et le courrier des Romains), gnousgnous sous « Bâbord » (l'astuce d'école de voile), et le 1er commentaire YouTube sous « 1er janvier » (fête le 10 avril). Aucun spam.

## 6. Idées en réserve
- 1er avril : l'édit de Charles IX a-t-il créé le poisson d'avril ? (légende discutée, à vérifier)
- « Tirer à boulets rouges » (fort en bord de mer)
- Noël sans thème sensible : le sapin, la bûche, le réveillon
- Saga ép. 3 : Rio de Janeiro avec Duguay-Trouin (1711), Bob perd son œil et trouve Coco (**accord crédits requis**)
- Idée d'abonné : Beethoven et « le cerveau en compote » (gnousgnous, sous « Pommes ») → sujet traité le 16/12 ; lui répondre.

## 7. Planning de la semaine (mis à jour après chaque débrief)
**Rythme (décidé par Taddeo le 22/12) : une vidéo tous les deux jours.** Les jours « — », le débrief du matin se fait quand même (stats + commentaires), mais **sans story ni script**, et la production du soir ne fait rien.

| Jour | Vidéo (19 h) | Décor | Statut |
|---|---|---|---|
| mer. 16/12 | Le cerveau en compote | cambuse, château, bureau de Voltaire | publiée |
| jeu. 17/12 | — (mise en place du studio) | | |
| ven. 18/12 | Pourquoi dit-on « tirer à boulets rouges » ? | fort en bord de mer | **livrée** (faite à la main, voix 680 crédits) |
| sam. 19/12 | — (vidéo « boucanier » faite, publication reportée par Taddeo) | | |
| dim. 20/12 | D'où vient le mot « boucanier » ? | clairière de Saint-Domingue, boucan | **livrée** le 19/12 à 17 h 25 (64,5 s, −14,0 LUFS), voix **659 crédits** → rien à produire le soir. **Story de midi** : reprendre le teaser `moteur_web/stories/2026-12-19.mp4` (« CE SOIR · 19H », boucanier) et le renvoyer, daté du 20/12 |
| — | Saga ép. 3 — Rio 1711 *(si accord crédits, sinon cartoon)* | baie de Rio | en attente d'accord, à replacer |
| lun. 21/12 | Pourquoi un sapin à Noël ? | cour d'un château enneigé | **livrée** à 17 h 20, **publiée le 21/12 au soir** (64,5 s, −14 LUFS) ; voix **626 crédits** (Bob 559 + Coco 67) |
| — | **Épisode spécial** « Bob contre le Capitaine fantôme » (30,9 s, mode épique, pouvoir de la Tempête) | pont d'un navire sous l'orage | v1 (21/12, 377 crédits) jugée trop statique ; v2 (essai de 10 s image par image) **jugée trop pauvre** par Taddeo le 23/12 → **mis de côté**. Le moteur canvas ne suffit pas pour ce niveau d'animation épique |
| mar. 22/12 | — (« Bûche » reportée : voix bloquée chez ElevenLabs, rien débité) | | |
| mer. 23/12 | D'où vient la bûche de Noël ? | taverne de Noël + grande cheminée, flash-back en Provence | **livrée** le 23/12 vers 10 h 15 (62,1 s, −14,0 LUFS, pic −2,4 dBFS) ; voix **623 crédits** (Bob 539 + Coco 84), générée le matin à la demande de Taddeo (les prises du 22/12 avaient échoué sans rien débiter) → **rien à produire ce soir**. Story `stories/2026-12-23.mp4` envoyée (sondage : « maison ou achetée ? »). Crédits restants : ~2 162 jusqu'au 27/12 |
| jeu. 24/12 | — | | débrief seul (pas de story ni de script) |
| ven. 25/12 | Pourquoi dit-on « réveillon » ? | port de nuit sous la neige (horloge du port), flash-back sépia (village, caravelle), feu d'artifice | **livrée** le 25/12 vers 17 h 20 (64,2 s, −14,0 LUFS, pic −3,4 dBFS ; Bob −16,3 dB RMS, Coco −17,2 dB) ; voix **643 crédits** (Bob 526 + Coco 117, 1 prise chacune, vitesse normale) ; story `stories/2026-12-25.mp4` envoyée. Crédits restants : ~1 220 estimés (**580 relevés le 27/12**) jusqu'au 27/12 à 19 h 41 — **non publiée le 25/12 : Taddeo la publie le 26/12 au soir** |
| sam. 26/12 | **Réveillon** (la vidéo du 25/12, publiée ce soir par Taddeo) | port de nuit sous la neige | **livrée** (rien à produire le soir). Story : reprendre `moteur_web/stories/2026-12-25.mp4` (sans date). Débrief fait ; liste des 20 énigmes du livre prête (`livre/liste_tome1.md`) |
| dim. 27/12 | **Saga ép. 3 « Rio, 1711 »** (Bob perd son œil et trouve Coco), demandé par Taddeo le 27/12 au matin | baie de Rio dans le brouillard, fort portugais, ville coloniale | script et faits faits (`saga/ep3/script.txt`, flow `QRHRpS6kPJm5D4D272e8`). Devis : A ≈ 7 100 crédits (1 clip Kling), B ≈ 11 300 (3 clips), C ≈ 17 500 (6 clips). **Accord saga : oui, le 27/12 (option B, 3 clips)** ; + p11 refaite (bandage sur l'œil) acceptée le 27/12 (906). **livrée** le 27/12 vers 14 h 25, **publiée le 27/12 à 19 h 22** (64,4 s, −14,0 LUFS, pic −2,1 dBFS ; `saga/ep3/out/saga_ep3_rio1711.mp4`, texte `saga/ep3/publication.txt`) → **rien à produire à 17 h 30**. Story `stories/2026-12-27_saga3.mp4` envoyée à 14 h 20 (en retard sur midi). Dépensé : voix 621, 11 images 4 530, retouche p11 906, 3 clips 6 276, 4 détourages 120 → **12 453 crédits** (devis 11 300, dépassement accepté par Taddeo pour p11). Crédits revenus : 121 580. Story bâbord du 27/12 à ne pas poster. |
| — | **Épisode spécial anime** « Bob contre le Commodore Sainte-Croix » (Kling 4.0, 9:16, 720p), demandé par Taddeo le 27/12 | deux navires dans la tempête | **arrêté par Taddeo le 27/12** après le test de la séquence 1 : trop de bugs, pas assez épique, un épisode complet coûterait trop cher (~57 000 crédits pour plus d'une minute en 720p). **Ne pas relancer sans demande.** Faits : planches `saga/anime/`, image du combat, séquence 1 (10 s, sur le flow). Flow `QRHRpS6kPJm5D4D272e8` : Bob corrigé `0rSzk1CimXBfm5vX6702`, Commodore corrigé `CDhyp20oIy856UuR4ntY`, combat `t2ewHpOWfygHWLLbYkfv`, séquence 1 `EZZZsUdoIUzbDGDhdUgS`. Kling 4.0 : ~939 crédits/s en 720p, ~1 405 en 1080p. Dépensé : 1 802 + 1 802 + 2 403 + 9 385 = **15 392 crédits**. Bugs vus : plan 4 presque figé ~1,5 s (Kling recopie l'image de référence), jambe de bois qui devient une botte |
| lun. 28/12 | — | | débrief seul (fait) |
| mar. 29/12 | Pourquoi dit-on « bâbord » et « tribord » ? (énigme n°14, reportée du 27/12) | port d'Amsterdam (`bt_world.js`) | **livrée** le 29/12 vers 17 h 30 (64,5 s, −14,0 LUFS, pic −3,1 dBFS) ; voix **659 crédits** (Bob 546 + Coco 112, comme annoncé ; Bob accéléré de 2,2 %). Textes : `videos/14_babord_tribord/publication.txt`. Page `moteur_web/babord.html`, plans `bt_shots.js` (nouveau : Bob vu de dos, `bobBack`). Story `stories/2026-12-29.mp4` envoyée vers 9 h 15 (sondage : « Bâbord, c'est… » gauche / droite). Crédits restants : 93 502 |
| mer. 30/12 | — | | débrief seul (fait) |
| jeu. 31/12 | **Pourquoi l'année commence le 1er janvier ?** (énigme n°15), validé par Taddeo le 30/12 au soir | place de Paris au matin du 1er janvier, grande roue des 12 mois, salle du roi ado, temple de Janus (`pj_world.js`) | **livrée** le 31/12 vers 17 h 25 (64,6 s, −14,0 LUFS, pic −3,0 dBFS) ; voix **642 crédits** (Bob 543 + Coco 99, comme annoncé ; Bob accéléré de 2,8 %). Textes : `videos/15_premier_janvier/publication.txt`. Page `moteur_web/janvier.html`, plans `pj_shots.js`. Story `stories/2026-12-31.mp4` envoyée vers 9 h 20 (13 s, sondage : « Le jour de l'An a toujours été le 1er janvier ? » vrai / faux). Crédits restants : 87 999. **publiée le 01/01 à 20 h 52** |
| ven. 01/01 | — (proposé à Taddeo : publier aujourd'hui « 1er janvier », déjà livrée) | | débrief seul (fait) ; rien à produire le soir. Si Taddeo publie : la story du 31/12 (« CE SOIR · 19H », sans date) peut resservir |
| sam. 02/01 | **Les pirates enterraient-ils vraiment leurs trésors ?** (énigme n°16 ; validé par Taddeo le 02/01, voix 980 crédits acceptée) | île au trésor : lagon, rocher-crâne, croix rouge (`tr_world.js`) | script et faits : `videos/16_tresors/script.txt`, textes de la voix : `voix_prompts.txt`. Voix estimée : **980 crédits** (Bob 837 + Coco 143 ; plafond du soir 1 000). Story `stories/2027-01-02.mp4` envoyée (sondage : « enterrer ou dépenser ? »). **livrée** le 02/01 vers 10 h 10 (61,9 s, −14,1 LUFS, pic −3,1 dBFS) ; coût réel **980 crédits**, comme annoncé (Bob 837 + Coco 143, voix non accélérée). Textes : `videos/16_tresors/publication.txt`. Page `moteur_web/tresors.html`, plans `tr_shots.js` (nouveau : fioles, îlot, crabe, pièce d'or vivante, tribunal, bureau de l'écrivain). À publier vers 19 h par Taddeo |
| dim. 03/01 | — | | débrief seul |
| lun. 04/01 | à choisir (proposition : Pourquoi les marins mangeaient des citrons ?) | à définir | proposé ; faits à relire dans `livre/liste_tome1.md` |

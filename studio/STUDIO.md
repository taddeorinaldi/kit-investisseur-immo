# Studio « Une Minute Ailleurs »

Moteur de production des vidéos TikTok/Reels de la chaîne **@uneminuteailleurs** (9:16, 1080×1920, 30 i/s).
Tout est procédural (pycairo + numpy + PIL + ffmpeg) : **seules les voix coûtent des crédits** (ElevenLabs).

## Arborescence
- `stick/lib.py` : bibliothèque stickman (draw_char, poses, marche, visages, pluie, voitures, keyframes).
- `stick/film.py` : utilitaires (press_arm = main POV à manche rouge, finger).
- `bouton/render.py` : sous-titres (`R.draw_caption`, balises `*jaune*` et `#rouge#`), police Inter Display Black (repli `fonts/`).
- `bouton/audio/musique.mp3` : musique de fond réutilisée (volume 0.24–0.26, ducking sous les voix).
- `metro/film.py` : « Le dernier métro » partie 1 (référence de mise en scène intérieure).
- `pouvoir/temps.py` : « Imagine… » épisode 1 (référence de la série : cartes de pouvoirs, gel, POV).
- `episodes/` : un dossier par nouvel épisode (script `film.py` + `audio/`). Les MP4 ne sont pas versionnés.

Rendu : `python3 <dossier>/film.py <sortie.mp4>` ; aperçu : `python3 film.py /tmp/x.mp4 t1,t2,...` (planche de contrôle).

## RÈGLES DU 2 JANV. 2027 (créateur) — prioritaires sur tout le reste
- **TOUTES les vidéos en personnages-blocs, comme Noa** (tête, torse, bras et jambes en blocs arrondis, grands yeux brillants, cheveux en mèches, tenue en relief). Jamais de logo ni de nom de jeu, ni de #roblox.
  Moteur : `toon3d/blocs.js`, activé par `construit.py scene.js dossier --blocs` (même interface que `person()` : toutes les scènes existantes fonctionnent). `tenue(P, capuche|bretelles|veste|rayures|tablier|cravate)`, `epis(P, couleur)` pour le héros.
- **Rythme** : créature géante ou gag physique dès l'image 0 ; un plan toutes les 1 à 1,5 s (référence Moussa City : 1,8 s) ; coups de zoom secs dans les plans longs ; voix à 1,24 ; sous-titres de 1 à 3 mots ; plein jour, couleurs vives ;
  dernière phrase adressée au spectateur, en question ; 3 parties maximum par histoire, espacées de 1 à 2 jours.
- **Musique très entraînante** : `musique_energie.py` (150 BPM, originale, 0 crédit). Pour Noa, le créateur veut la musique du début de la vidéo de Moussa City (≈ 92 BPM, mi mineur, accords dramatiques) : ne jamais l'extraire de la vidéo d'un autre, passer par le son officiel TikTok ou composer dans le même esprit.
- Les vidéos de Noa sont faites dans une AUTRE conversation : ne pas y toucher, mais en tenir compte dans le planning (jamais deux vidéos le même soir).

## NOUVELLE FORMULE (créateur, 25 déc., après « Voler ») — prioritaire sur les règles plus anciennes
- **Fini les pouvoirs, « Imagine que tu puisses… » et « Alors… tu le choisirais quand même ? »** (ne plus utiliser f12.mp3).
- **Mini-séries absurdes de 3 ou 4 épisodes**, même genre et même rythme que « Voler » (episodes/imagine07_voler/voler.py) :
  couleurs vives, escalade comique, un plan toutes les 1–2 s, un rebondissement toutes les 2–4 s, musique joyeuse, récit en « tu ».
- Chaque épisode doit se comprendre SEUL dès l'image 0 (« Partie 2 » du métro : 5,7 % vue en entier) : ouvrir sur l'image la
  plus folle de l'épisode, contexte en une demi-phrase drôle, jamais de « Dans l'épisode précédent » ni de « Partie 2 » en gros ;
  numéro en petit dans le titre (ex. « LE CHAT PRÉSIDENT · 2/4 »).
- Fin : une vraie chute PUIS une image de suspense d'1–2 s qui lance l'épisode suivant ; en petit « La suite très bientôt · abonne-toi » (depuis le 30 déc. : on alterne chat et contes, donc plus de « dans 2 jours »)
  (dernier épisode : fin complète, « Nouvelle histoire dans 2 jours · abonne-toi »). Toujours pas de « FIN… ou pas ? ».
- Légende : finir par une question sur l'histoire (« À ton avis, il fait quoi ensuite ? 👇 »), pas sur les pouvoirs.
- Une idée proposée en commentaire peut devenir un gag de l'épisode suivant ou la prochaine série.

## Règles éditoriales (demandées par le créateur)
- Répondre en **français**.
- Style stickman blanc à tête ronde, minimaliste, **jamais enfantin**.
- Voix, mouvement et sous-titres **dès l'image 0**. Pas de carton titre plein écran : petit titre en haut.
- **Les 3 premières secondes décident tout** (stats déc. 2026 : 100 % → 37 % à 2 s → 24 % à 3 s). Image forte et accroche immédiate.
- Pas de « présentation » ni d'inventaire vers 10–12 s (métro v2 : 20 % → 13 % pendant « On était cinq… ») :
  à cet endroit, de l'action ou un retournement.
- Cartes « Imagine » : elles marchent si la phrase « Imagine que tu puisses… » démarre à l'image 0 et que le
  doigt hésite entre les cartes (« Voir le futur » v1, voix Pierre : 64 % à 2 s, 57 % à 3 s, 22,5 % vue en entier,
  meilleur score du compte). Les garder courtes (≤ 5 s avant le premier plan d'action).
- Les suites (« Partie 2 ») perdent les nouveaux venus : métro p2 (17 déc.) 82 % à 1 s → 61 % à 2 s → 34 % à 4 s,
  5,7 % vue en entier, alors que 99 % des vues viennent de « Pour toi » (des gens qui n'ont pas vu la partie 1).
  Chaque vidéo doit se comprendre seule dès la 1re seconde ; préférer la série « Imagine… » (22–29 % vue en entier).
- Écran des cartes après l'accroche = décrochage : « Lire les pensées » (18 déc.) 66 % à 2 s, 48 % à 4 s → 37 % à 6 s
  pendant les cartes (3–5,6 s), puis une deuxième moitié solide (34 % à 10 s, 20 % à la fin, 19,9 % vue en entier).
  À partir de l'épisode 5 : pas d'écran de cartes au début, le pouvoir se voit dès l'image 0 ; les cartes peuvent revenir à la fin.
- Sans écran de cartes, le début tient mieux : « Remonter le temps » (21 déc.) 42 % à 6 s et 39 % à 10 s, contre 37 % et 34 %
  pour « Lire les pensées ». Mais 0–3 s ne bouge pas (≈ 53 % à 3 s sur tous les « Imagine… ») et la 2e moitié perd
  ≈ 1 point par seconde (31 % à 20 s → 19 % à la fin). Prochain levier : l'image 0 = l'image la plus intrigante de
  l'épisode (la menace, pas le quotidien) pendant « Imagine que tu puisses… », et des plans de 2e moitié plus courts.
- Demande du créateur (22 déc.) : plus d'action et de rebondissements, moins mou. Règle : un rebondissement
  toutes les 3–4 s (un plan qui change la situation, pas qui la décrit), 2e moitié en action continue,
  plans de 2–3 s, flash blanc + bruitage sur chaque coup de théâtre.
- « Parler aux animaux » (23 déc.), plus d'action : la 2e moitié perd moins vite (≈ 0,7 point/s au lieu de 1) et le
  temps moyen monte (15,7 s), mais 0–3 s ne bouge toujours pas (51 % à 3 s) : l'action seule ne retient pas au début.
  Prochain test (#7) : ouvrir sur un flash-forward de 2 s du moment le plus choquant (phrase la plus forte d'abord),
  PUIS « Imagine que tu puisses… ». Le « Imagine… » en ouverture est identique à chaque épisode : il ne surprend plus.
- Mixage : reprendre `mix_audio` de imagine07_voler/voler.py (répliques au même niveau, bruitages et musique qui s'effacent sous la voix, ≈ -14 LUFS) ; vérifier que la voix est au moins 6 dB au-dessus du reste.
- Voix avec balise ([excited]…) : l'horodatage du 1er mot peut être faux (balise comptée comme un mot) ; vérifier l'enveloppe sonore avant de couper le début d'un clip.
- Le héros ne doit JAMAIS quitter l'écran dans les 3 premières secondes (pas de décor vide) : 2–3 plans dans les 2 premières secondes (débrief du 25 déc. : ≈ 50 % de départs avant 3 s sur toutes les vidéos).
- « Voler » (26 déc., 75 vues en 12 h, chiffres encore fragiles) : le début tient (90 % à 1 s, 49 % à 3 s) mais on perd tout ensuite,
  49 % à 3 s → 20 % à 8 s (salière, tasse : gros plans d'OBJETS, héros absent) puis 17 % à 21 s → 10 % à 24 s (balance, coffre, liste).
  8,6 s de moyenne, 9,6 % vue en entier (les autres : 14–18 s, 20–28 %). Règle : **le héros (ou le chat) est dans CHAQUE plan**,
  jamais plus de 0,5 s d'objet seul, pas d'énumération de situations sans lui ; entre 3 et 8 s, une action du héros, pas une explication.
- « Mon chat est président » 1/4 (27 déc., 78 vues en 12 h) : l'histoire tient (17 % à 22 s → 15 % à 37 s, meilleur taux de j'aime du compte),
  mais l'image 0 trop calme (un chat qui salue) perd 32 % des gens dès la 1re seconde (« Voler » et son toit qui explose : 10 %).
  Règle : **l'image 0 est un choc physique en cours** (explosion, écrasement, chute), jamais une pose. Appliqué au 2/4 (réveil pulvérisé).
- Comparaison (29 déc.), gens encore là à 3 s / 10 s : « Voir le futur » 60 / 44 % (615 vues), autres « Imagine » 49-56 / 33-39 %,
  « Voler » 48 / 20 %, « Chat président » 1/4 38 / 27 % (≈ 80 vues chacune : petit échantillon). Les nouveaux formats perdent surtout avant 10 s.
  Ce qui tenait : **une promesse comprise dès la 1re phrase** (une règle simple, « et toi tu ferais quoi ? »). À garder dans l'absurde :
  1re phrase = la règle folle de l'épisode, 1re conséquence avant 3 s, nouvelle conséquence toutes les 2-3 s jusqu'à 10 s.
  Bilan de la série à faire après le 2/4 (débrief du 30 déc.) avant d'écrire la suite.
- « Le village des mensonges » (29 déc., 60 s, 93 vues en 12 h) : **record du compte** en temps moyen (22,8 s) et en vidéo complète (28,9 %) ; 86 % à 1 s, 61 % à 3 s,
  41 % à 10 s, 32 % à 30 s, 19 % à la fin ; mais 1 seul j'aime (chat 1/4 : 8 pour 83 vues). « Imagine un village où [règle folle] » = la promesse claire dès la 1re phrase.
  Débrief du 31 déc. (96 vues, 36 h, distribution presque arrêtée) : 22,4 s de moyenne, 28 % vue en entier, 62 % à 3 s, 40 % à 10 s. Décrochages : 3→5 s (62 → 45 %) et 32→35 s (31 → 24 %) ; plateau très solide de 15 à 32 s.
  Il retient mais ne fait pas réagir (1 j'aime, 0 commentaire, 0 abonné) : placer la question du conte dans la dernière réplique ou à l'écran, pas seulement dans la légende. À tester sur le conte n°2 (le conte n°1 est déjà livré).
- « Dans ce monde, ton ombre se bat à ta place… » (Noa, style anime/manga, 1er janv. 15h01, 68 s, 1re mesure à 2 h 20) : **474 vues, 23 j'aime (record), 1 abonné** ; les 4 vidéos précédentes : 79 à 114 vues. 17,4 s de moyenne, 16 % en entier ;
  68 % à 1 s, 42 % à 3 s, 28 % à 10 s, puis presque plat (19 % à 30 s, 12 % à 60 s). Le départ vient du sujet et des réactions, pas de la rétention (le village tenait mieux). Débrief du 2 janv. (17 h après) : **498 vues, donc arrêt net après une première vague de ≈ 500** (comme « Voir le futur » 616, « bouton rouge » 523/542, « Remonter le temps » 506) ; 25 j'aime, 3 favoris, 1 abonné, 0 commentaire. Frein : 33 % partent avant 1 s, 58 % avant 3 s. Si suite : choc physique à l'image 0 et règle du monde dite avant 2 s. Possible effet jour férié / heure (15h).
- **Style préféré du créateur (30 déc. au soir) : celui du « Village des mensonges »** (« J'aime bien la vidéo mais je préfère ce style ») : dessin animé 3D aux contours encrés, maisons à colombages, pavés, personnages variés à gros nez.
  Moteur : `studio/toon3d/` (three.js, `kit.js` tiré de la vidéo d'origine ; `construit.py scene.js dossier`, `apercu.sh`, `rendu.sh` ; il faut `npm i three` dans le dossier de travail). 30 i/s, 1080×1920, **≈ 4 images/s : une vidéo de 45 s en 6 à 10 min**, contre 10 h avec Blender.
  **Essai approuvé par le créateur le 30 déc. au soir (« Super on fait ça ! ») : style et bonhomme (tee-shirt jaune, pantalon bleu, chaussures rouges, gros nez, mèche brune) = référence pour toutes les nouvelles vidéos.** Conte complet refait : `episodes/conte_raleurs/toon/conte.js` (27 plans) + `montage_toon.py` (reprend le son déjà fait). Le héros doit être visible dans chaque plan, même au fond sous son nuage.
  Chat 3/4 et 4/4 : on suppose le nouveau style (`mkChat` est dans `kit.js`), le créateur n'a pas répondu précisément : lui montrer une image du chat avant de produire. Image envoyée le 1er janv. (`episodes/chat_president_3/look.js`, à coller après `conte.js`) : attendre son avis, produire le 3. Le 2/4 (31 déc.) reste dans l'ancien style.
  Piste : garder les gags et la 3D du chat, avec cette ouverture (« Imagine un pays où le président est un chat »).
- Nouveau style à tester (créateur, 24 déc.) : couleurs vives de jour, histoires absurdes mais divertissantes,
  escalade comique (une idée folle poussée jusqu'au bout), un rebondissement toutes les 2–4 s, coupes sèches.
  Personnages colorés (episodes/imagine07_voler/style_test.py : SUN, PINK, MINT, LILA). Si #7 marche mieux que
  la série sombre, on garde ce style pour les épisodes suivants.
- Durée cible 40–55 s, changements de plan fréquents, fin qui boucle sur le début.
- Jamais « FIN… ou pas ? ».
- (ARRÊTÉE le 25 déc.) Série « Imagine… » : 4 cartes de pouvoirs au début (horloge, œil, silhouette pointillée, ondes), récit à la 2e personne, action + suspense, **contrepartie révélée à la fin**, dernière phrase « Alors… tu le choisirais quand même ? ».

## Voix (ElevenLabs, eleven_v4, generations_count 1, estimate_only d'abord)
- Narrateur à partir de l'épisode 2 : **Pierre** `tNzBzSLJ9eF9PpvcnIms` (français de France, documentaire, mystérieux).
- Narrateur épisode 1 / métro : Mathis `dOysIsLdyDqcTPt5yqat` (accent jugé québécois → ne plus utiliser comme narrateur).
- Emilio `FmOMKTYDTzzmpxukR0kC` (voyou/braqueur), Peter `t4fHUMAMZxaaV2inHOnb` (vieil homme), Camille `Z9ZHGvFZ90R0h0x1prsJ` (jeune femme).
- Coût ≈ 0,5 crédit/caractère. Budget validé : ≈ 300 crédits/vidéo pour la semaine du 13 au 19 déc. 2026.

## Planning (à partir du 21 déc. 2026 : **une vidéo tous les 2 jours**, demandé par le créateur)
Les tâches programmées tournent tous les jours et suivent ce tableau : un jour « — » = débrief + commentaires seulement.
Budget : ≈ 300 crédits par vidéo (≈ 270 réels pour un « Imagine… » de 9 répliques) ; au-delà de 400, demander avant.

| Jour | Vidéo du soir (livrée avant 19h, postée par le créateur 19h–19h30) | Story (avant midi) | Statut |
|---|---|---|---|
| lun. 21 déc. | Imagine… #5 Remonter le temps (`episodes/imagine05_remonter/`) | teaser `story_1221_remonter` | postée (37,97 s ✓) : 500 vues en 36 h, 21,6 % vue en entier, 0 abonné |
| mar. 22 déc. | — | — | |
| mer. 23 déc. | Imagine… #6 « Parler aux animaux » : postée (39,27 s ✓, 299 crédits) : 112 vues en 48 h (bloquée depuis 12 h), 15,6 s de moyenne, 22,7 % vue en entier, 50 % à 3 s, version « plus d'action » | story_1223 livrée | |
| jeu. 24 déc. | — | — | |
| ven. 25 déc. | Imagine… #7 « Voler… mais seulement quand tu éternues » : NOUVEAU STYLE couleur + absurde (validé par le créateur le 24/12), **livrée** (episodes/imagine07_voler/voler.py, ≈ 42,4 s, 336 crédits réels), musique joyeuse synthétisée ; le créateur n'a pas pu poster le 25 : il l'a postée le 26 à 19h16 (42,4 s ✓) | story_1225_voler livrée (11,5 s, 0 crédit, musique studio/musique_joyeuse.py) | |
| sam. 26 déc. | — (pas de vidéo) · ESSAI 3D Blender : NOTRE bonhomme en 3D et en couleurs (PAS de style manga, choix du créateur le 24/12), 5 s d’envol, à partir de episodes/essai3d_blender/notre_style_test.py, 0 crédit. Personnage VALIDÉ par le créateur : ne rien changer (cheveux compris) ; seul le décor du fond peut être enrichi (collines, arbres) | — | livré (envol.py + montage.py, 5 s) : 57 min de calcul pour 120 images en 1080×1920, soit 28,5 s par image ; un épisode de 45 s à 24 i/s ≈ 8 h 30. **Le créateur aime la 3D (26/12)** : on passe les épisodes en 3D |
| dim. 27 déc. | Mini-série A 1/4 « Mon chat est président » : le chat est élu, EN 3D (`episodes/chat_president_1/`), voix et rendu lancés dès le 26 | story_1227_chat livrée (11,9 s, 0 crédit, images 3D de l'épisode : modèle des prochains teasers) | postée le 27 à 19h18 (37,4 s ✓) : 78 vues en 12 h, 10,2 s de moyenne, 20,7 % vue en entier, 8 j'aime, 1 partage ; livrée le 26 au soir (37,4 s, 304 crédits, -13,8 LUFS) ; le 27 à 17h23 : rappel + légende seulement |
| lun. 28 déc. | (rien à poster) épisode 2/4 en 3D préparé (`episodes/chat_president_2/`) : voix faites (233 crédits), brouillon envoyé, version finale **envoyée le 28 à 14h40** (30,3 s, -13,8 LUFS) | — | |
| mar. 29 déc. | posté à 19h18 : « Le village des mensonges » (60,4 s), fait par le créateur dans une autre conversation, à la place du 2/4. Le 2/4 est prêt mais **pas posté** | teaser livré (`episodes/story_1229_chat/`) | |
| mer. 30 déc. | — (rien à produire). **Le créateur a choisi d'ALTERNER : un épisode du chat, puis un conte « Imagine un village où… »**. Conte choisi par lui : « La ville des râleurs » (`episodes/conte_raleurs/`) : voix faites (**321 crédits**, ne pas les refaire), scènes et montage écrits, brouillon envoyé au créateur, rendu 1080p lancé le 30 au matin (copie figée : chemin dans scratchpad/gel3.txt, images dans scratchpad/conte_1080, commande `rendu.sh python_bpy conte_1080 1080`, à relancer toutes les 2 h) | — | |
| jeu. 31 déc. | **Pas visible sur le compte le 1er janv. à 7h50 : reproposée pour le 1er janv. à 19h, sans décaler le conte du 2.** « Mon chat est président » 2/4 : déjà **livrée** (v2 envoyée le 30, carton de fin « La suite très bientôt »), à poster 19h ou dès 18h (réveillon) : rappel seulement. Conte du 2 janv. déjà livré : ne refaire une scène que si le créateur le demande | teaser du 29 à renvoyer tel quel (« CE SOIR · 19H », 0 crédit) | |
| ven. 1er janv. | posté par le créateur à 15h01 : vidéo style anime « Noa, celui qui n'a pas d'ombre » (68 s, faite ailleurs), départ record. Conseillé de garder le chat 2/4 pour le 4 janv. (3/4 le 8, 4/4 le 12) : attendre son choix | — | |
| sam. 2 janv. | **Noa partie 2 « Mon ombre est un GÉANT » vers 18 h** (autre conversation) : rien d'autre ce soir-là. Conseillé, à confirmer par le créateur | plus de teaser des râleurs ce jour (il annonce « CE SOIR 19H ») | |
| dim. 3 janv. | (proposé) « La ville des râleurs » **version blocs** (`conte_raleurs/blocs/`, 39 s, 0 crédit) à 19 h. Les versions Blender et dessin animé sont périmées | teaser en blocs prêt (`story_0102_raleurs/`, 8,8 s, « CE SOIR 19H »), à poster le 3 vers 12h30 si le créateur confirme la date | |
| lun. 4 janv. | À décider : chat 2/4 jamais posté (ancien style) ; la suite du chat est à faire en blocs | | |
| mer. 6 janv. | Conte n°2 (à préparer le 5) | teaser | |
| ven. 8 janv. | Mini-série A 4/4 : le chat démissionne, fin complète (à préparer le 7) | teaser | |

### Épisodes en 3D : organisation
- Kit commun : `stick3d/kit3d.py` (bonhomme validé, chat, foule, décors). Modèle d'épisode : `episodes/chat_president_1/` (temps.py, film3d.py, rendu.sh, montage.py).
- **Commencer la VEILLE** (le jour « — ») dès le matin : voix, brouillon basse définition envoyé au créateur, puis rendu 1080p ≈ 8 h pour 37 s (900 images, ≈ 33 s chacune).
- Un calcul en arrière-plan est coupé au bout de 2 h : relancer `rendu.sh`, il reprend où il en était. Contrôler une planche à chaque relance. Rendre depuis une copie figée des scripts.
- À partir de l'épisode 2 : `film3d.py` importe les décors et acteurs de l'épisode 1, le son passe par `stick3d/montage3d.py` (affiche l'écart voix / reste). Copier `chat_president_2/`.
- Son : chaque réplique au moins 6 dB au-dessus de la musique et des bruitages (réglages de montage.py de l'épisode 1).

### Mini-série A « Mon chat est président » (4 épisodes)
1. Ton chat (le roux de « Voler ») marche sur ton téléphone et s'inscrit à l'élection. Il ne promet rien : il gagne avec 99 %.
   Suspense : première décision, il appuie sur le gros bouton rouge.
2. Le bouton rouge : la sieste devient obligatoire. Les croquettes remplacent l'argent, les cartons deviennent des logements de luxe.
   Suspense : dans la nuit, des milliers d'yeux… les chiens.
3. Les chiens font la révolution. L'armée du chat a une seule arme : le laser. Quelqu'un lance une balle, la guerre s'arrête.
   Suspense : le chat a disparu, il reste son collier.
4. Tout le pays le cherche. Il était sur ton lit depuis le début. Il démissionne, et choisit son remplaçant : toi.
### Séries proposées en alternative
- B « Mon frigo a fugué » (3 épisodes) : il part en vacances, tous les objets de la maison le suivent, il faut négocier avec le grille-pain.
- C « La Lune est tombée dans mon jardin » (4 épisodes) : elle veut rester, tout le monde veut la récupérer, il faut la remonter.

- Le jour d'une vidéo : le débrief de 7h47 écrit le script et les scènes (0 crédit), la story de 10h41 fait le teaser,
  la tâche de 17h23 génère les voix, rend, vérifie et livre. Mettre « livrée » + coût réel dans le tableau.
- Fin et légende : voir « NOUVELLE FORMULE » en haut.

## Historique (13–19 déc.)
- 13 déc. : Imagine… #2 Voir le futur · 14 déc. : « Le dernier métro » partie 1 (v2) · 15 déc. : pas de production.
- 16 déc. : Imagine… #3 Devenir invisible · 17 déc. : Le dernier métro partie 2 · 18 déc. : Imagine… #4 Lire les pensées ·
  19 déc. : Imagine… #5 Remonter le temps livrée (266 crédits) ; le 19 au soir, c'est « Lire les pensées » qui a été
  remis en ligne (38,9 s) ; « Remonter le temps » est postée le 21 déc.

## TikTok (connecteur Windsor.ai, `tiktok_organic`)
- Lecture : stats vidéo, rétention par seconde, sources, commentaires (essai : 30 jours d'historique).
- Écriture : réponses aux commentaires (publiques, au nom du compte). Publication impossible depuis nos fichiers
  (URL vérifiée exigée) → la vidéo est livrée au créateur qui poste lui-même. Stories : pas d'API.
- Règles de réponse : chaleureux, court, une question qui relance ; pas de réponse aux insultes ni aux sujets
  sensibles ; masquer le spam ; jamais de promesse ni d'info personnelle.

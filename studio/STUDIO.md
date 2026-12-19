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
- Durée cible 40–55 s, changements de plan fréquents, fin qui boucle sur le début.
- Jamais « FIN… ou pas ? ». Une nouvelle histoire à chaque vidéo.
- Série « Imagine… » : 4 cartes de pouvoirs au début (horloge, œil, silhouette pointillée, ondes), récit à la 2e personne, action + suspense, **contrepartie révélée à la fin**, dernière phrase « Alors… tu le choisirais quand même ? ».

## Voix (ElevenLabs, eleven_v4, generations_count 1, estimate_only d'abord)
- Narrateur à partir de l'épisode 2 : **Pierre** `tNzBzSLJ9eF9PpvcnIms` (français de France, documentaire, mystérieux).
- Narrateur épisode 1 / métro : Mathis `dOysIsLdyDqcTPt5yqat` (accent jugé québécois → ne plus utiliser comme narrateur).
- Emilio `FmOMKTYDTzzmpxukR0kC` (voyou/braqueur), Peter `t4fHUMAMZxaaV2inHOnb` (vieil homme), Camille `Z9ZHGvFZ90R0h0x1prsJ` (jeune femme).
- Coût ≈ 0,5 crédit/caractère. Budget validé : ≈ 300 crédits/vidéo pour la semaine du 13 au 19 déc. 2026.

## Plan de la semaine (livraison avant 19h Paris)
- 13 déc. : Imagine… #2 Voir le futur (livré) · 14 déc. : le créateur poste « Le dernier métro » partie 1 (v2).
- 15 déc. : **pas de production** — le créateur a posté « Voir le futur » (version d'origine, 42 s).
- 16 déc. : Imagine… #3 Devenir invisible (`episodes/imagine03_invisible/invisible.py`, voix v01–v12 à générer) ·
  17 déc. : Le dernier métro partie 2 · 18 déc. : Imagine… #4 Lire les pensées ·
  19 déc. : Imagine… #5 Remonter le temps (aucun pouvoir proposé en commentaire ; `episodes/imagine05_remonter/remonter.py`,
  voix r01–r09 à générer, repères WORDS à caler sur l'horodatage des mots). (La « nouvelle histoire courte » est supprimée.)

## TikTok (connecteur Windsor.ai, `tiktok_organic`)
- Lecture : stats vidéo, rétention par seconde, sources, commentaires (essai : 30 jours d'historique).
- Écriture : réponses aux commentaires (publiques, au nom du compte). Publication impossible depuis nos fichiers
  (URL vérifiée exigée) → la vidéo est livrée au créateur qui poste lui-même. Stories : pas d'API.
- Règles de réponse : chaleureux, court, une question qui relance ; pas de réponse aux insultes ni aux sujets
  sensibles ; masquer le spam ; jamais de promesse ni d'info personnelle.

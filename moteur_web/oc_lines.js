// « La dernière bataille de Barbe Noire » — répliques (texte validé), chapitres, minutage
// chap: [n, titre] = une carte de chapitre (3 s) passe AVANT cette réplique
const LINES = [
  { id: 'l0', who: 'bob', text: 'Le pont était vide. Pas un marin, pas un bruit.' },
  { id: 'l1', who: 'bob', text: 'Barbe Noire, le pirate le plus craint des Amériques, a sauté à bord en riant.' },
  { id: 'l2', who: 'bob', text: "Il croyait avoir gagné… Il venait de tomber dans le piège le plus célèbre de l'histoire des pirates." },
  { id: 'l3', who: 'coco', text: 'Croâ ! Un piège !' },
  { id: 'l4', who: 'bob', text: 'Vingt-deux novembre mille sept cent dix-huit. Ocracoke, une petite île au large de la Caroline du Nord.' },
  { id: 'l5', who: 'bob', text: "J'y étais, matelot." },
  { id: 'l6', who: 'bob', text: "Et je vais te raconter ce qui s'est vraiment passé ce matin-là. Tu vas voir : la vérité est encore plus folle que la légende." },
  // ---- 1
  { id: 'l7', who: 'bob', text: "D'abord, qui était Barbe Noire ?", chap: [0, 'LA DERNIÈRE BATAILLE DE BARBE NOIRE'], chap2: [1, "L'HOMME QUI FAISAIT PEUR"] },
  { id: 'l8', who: 'bob', text: "Son vrai nom : Edward Teach. Ou Thatch. Même les Anglais ne savaient pas l'écrire." },
  { id: 'l9', who: 'bob', text: "Il a appris le métier à Nassau, aux Bahamas, la république des pirates." },
  { id: 'l10', who: 'bob', text: "C'est là que je l'ai rencontré. Moi, j'avais vingt ans. Lui avait une barbe qui lui montait jusqu'aux yeux." },
  { id: 'l11', who: 'bob', text: 'En novembre mille sept cent dix-sept, près de la Martinique, il capture un gros navire français, La Concorde, venu de Nantes.' },
  { id: 'l12', who: 'bob', text: "Il le rebaptise Queen Anne's Revenge : la Revanche de la reine Anne. Et il y monte une quarantaine de canons." },
  { id: 'l13', who: 'bob', text: "Pour faire peur, il avait un truc. Avant l'abordage, il glissait des mèches allumées sous son chapeau." },
  { id: 'l14', who: 'bob', text: 'Avec toute cette fumée autour de la tête, on aurait dit le diable en personne.' },
  { id: 'l15', who: 'coco', text: 'Le diable ! Le diable !' },
  { id: 'l16', who: 'bob', text: "Mais voici le plus surprenant, moussaillon : on n'a aucune preuve qu'il ait tué qui que ce soit avant sa dernière bataille." },
  { id: 'l17', who: 'bob', text: 'Pas besoin ! Les navires se rendaient en voyant sa barbe.' },
  // ---- 2
  { id: 'l18', who: 'bob', text: 'Mai mille sept cent dix-huit. Barbe Noire a maintenant quatre navires et des centaines d\'hommes.', chap: [2, 'LE BLOCUS DE CHARLESTON'] },
  { id: 'l19', who: 'bob', text: "Il se plante devant Charleston, en Caroline du Sud, et bloque le port. Pendant près d'une semaine, plus rien n'entre et plus rien ne sort." },
  { id: 'l20', who: 'bob', text: 'Il capture des navires et prend des otages, dont un notable de la ville, Samuel Wragg.' },
  { id: 'l21', who: 'bob', text: "Puis il envoie un message au gouverneur : « Donne-moi ce que je veux, ou je t'envoie leurs têtes. »" },
  { id: 'l22', who: 'coco', text: "De l'or ! De l'or !" },
  { id: 'l23', who: 'bob', text: 'Non, Coco. Il voulait… un coffre de médicaments.' },
  { id: 'l24', who: 'coco', text: 'Croâ ?' },
  { id: 'l25', who: 'bob', text: 'Eh oui ! Son équipage était malade. Le gouverneur a cédé, et les otages sont rentrés vivants… presque tout nus, mais vivants.' },
  { id: 'l26', who: 'bob', text: "Et devine quoi : en mille neuf cent quatre-vingt-seize, on a retrouvé l'épave de son navire." },
  { id: 'l27', who: 'bob', text: "Au fond de l'eau, il y avait encore du matériel de médecin, avec une seringue !" },
  // ---- 3
  { id: 'l28', who: 'bob', text: "Juin mille sept cent dix-huit. En entrant dans la baie de Beaufort, la Queen Anne's Revenge s'échoue sur un banc de sable.", chap: [3, 'LE NAUFRAGE ET LE PARDON'] },
  { id: 'l29', who: 'bob', text: 'Un accident ? Pas sûr…' },
  { id: 'l30', who: 'bob', text: "Un de ses hommes a raconté plus tard qu'il l'avait fait exprès, pour se débarrasser d'une partie de l'équipage… et partager le butin avec moins de monde." },
  { id: 'l31', who: 'coco', text: 'Filou ! Filou !' },
  { id: 'l32', who: 'bob', text: 'Ensuite, il remonte jusqu\'à Bath, la petite capitale de la Caroline du Nord.' },
  { id: 'l33', who: 'bob', text: "Le roi d'Angleterre offre son pardon aux pirates qui se rendent. Le gouverneur, Charles Eden, le lui accorde." },
  { id: 'l34', who: 'bob', text: 'Et voilà Barbe Noire devenu… un honnête homme.' },
  { id: 'l35', who: 'coco', text: 'Ha ! Ha ! Ha !' },
  { id: 'l36', who: 'bob', text: "Coco a raison : ça n'a pas duré. Il reprend la mer, attaque des navires français," },
  { id: 'l37', who: 'bob', text: "et en ramène un à Bath en jurant qu'il l'a trouvé abandonné en mer. Et le tribunal du gouverneur… le croit !" },
  { id: 'l38', who: 'bob', text: "En septembre, sur la plage d'Ocracoke, il organise une fête géante avec Charles Vane, oui, celui que son équipage a viré, souviens-toi, et Calico Jack." },
  { id: 'l39', who: 'bob', text: "Des jours entiers à boire et à chanter. J'y étais. La plus belle fête de ma vie… et la dernière de la sienne." },
  // ---- 4
  { id: 'l40', who: 'bob', text: 'Mais en Virginie, un homme ne dort plus : Alexander Spotswood, le gouverneur.', chap: [4, 'LA TRAQUE'] },
  { id: 'l41', who: 'bob', text: 'Un nid de pirates à côté de chez lui ? Hors de question.' },
  { id: 'l42', who: 'bob', text: 'Seul problème : Barbe Noire vit en Caroline du Nord, pas en Virginie. Ce que Spotswood va faire est… à peine légal.' },
  { id: 'l43', who: 'bob', text: 'Il loue deux petits sloops, le Jane et le Ranger.' },
  { id: 'l44', who: 'bob', text: 'Il y met une soixantaine de marins de la Royal Navy et les confie à un lieutenant : Robert Maynard.' },
  { id: 'l45', who: 'bob', text: 'Puis il met la tête de Barbe Noire à prix : cent livres sterling.' },
  { id: 'l46', who: 'coco', text: 'Cent livres ! Riche ! Riche !' },
  { id: 'l47', who: 'bob', text: 'Détail important, matelot : les deux sloops n\'ont aucun canon. Juste des pistolets, des mousquets et des sabres.' },
  { id: 'l48', who: 'bob', text: "En face, l'Adventure, le sloop de Barbe Noire, en a huit." },
  { id: 'l49', who: 'bob', text: "Le vingt et un novembre, Maynard aperçoit enfin l'Adventure, au mouillage derrière l'île." },
  { id: 'l50', who: 'bob', text: "Le chenal est plein de bancs de sable, et la nuit tombe. Il décide d'attendre l'aube." },
  { id: 'l51', who: 'bob', text: 'Et Barbe Noire, pendant ce temps ? Il a passé la nuit à boire.' },
  { id: 'l52', who: 'bob', text: 'Un de ses hommes lui a demandé : « Si tu meurs demain, ta femme sait où est caché ton trésor ? »' },
  { id: 'l53', who: 'bob', text: 'Il a répondu : « Personne ne le sait, à part moi et le diable. Et le dernier vivant des deux le gardera. »' },
  { id: 'l54', who: 'coco', text: 'Le trésor ! Où ? Où ?' },
  { id: 'l55', who: 'bob', text: "Personne ne l'a jamais trouvé, Coco. D'ailleurs, il n'a sans doute jamais existé." },
  // ---- 5
  { id: 'l56', who: 'bob', text: "Vingt-deux novembre, à l'aube. Les sloops de Maynard entrent dans le chenal.", chap: [5, 'LA BATAILLE'] },
  { id: 'l57', who: 'bob', text: 'Barbe Noire coupe le câble de son ancre et file vers les hauts-fonds.' },
  { id: 'l58', who: 'bob', text: "Le Jane et le Ranger le suivent… et s'échouent ! Les marins jettent le lest et les tonneaux d'eau par-dessus bord pour se dégager." },
  { id: 'l59', who: 'bob', text: "Barbe Noire lève son verre et hurle : « Que le diable emporte mon âme si je vous fais quartier, ou si j'en demande ! »" },
  { id: 'l60', who: 'bob', text: "Maynard lui répond qu'il n'en attend pas… et qu'il n'en fera pas." },
  { id: 'l61', who: 'coco', text: 'Oh là là…' },
  { id: 'l62', who: 'bob', text: "Boum ! Les huit canons de l'Adventure tirent d'un coup." },
  { id: 'l63', who: 'bob', text: "Sur le Ranger, le commandant, l'aspirant Hyde, est tué. Le Ranger ne combattra plus." },
  { id: 'l64', who: 'bob', text: "Sur le Jane aussi, c'est le carnage." },
  { id: 'l65', who: 'bob', text: 'Alors Maynard a une idée de génie. Il ordonne à ses hommes encore debout de descendre dans la cale. Et de ne plus bouger.' },
  { id: 'l66', who: 'bob', text: "Le pont du Jane a l'air abandonné." },
  { id: 'l67', who: 'bob', text: 'À travers la fumée, Barbe Noire voit un pont presque vide. « Ils sont tous morts ! »' },
  { id: 'l68', who: 'bob', text: 'Ses hommes lancent des grenades : des bouteilles remplies de poudre et de plomb.' },
  { id: 'l69', who: 'bob', text: 'Puis il saute à bord avec une poignée de pirates.' },
  { id: 'l70', who: 'bob', text: 'Et là… Maynard donne le signal. Les marins jaillissent de la cale !' },
  { id: 'l71', who: 'coco', text: 'Surprise !' },
  { id: 'l72', who: 'bob', text: 'Barbe Noire et Maynard se retrouvent face à face. Deux coups de pistolet. Barbe Noire est touché… mais il tient debout.' },
  { id: 'l73', who: 'bob', text: 'Les sabres s\'entrechoquent. Celui de Maynard frappe la cartouchière du pirate et se tord ! Barbe Noire lève le sien…' },
  { id: 'l74', who: 'bob', text: '… et un marin écossais lui entaille le cou par derrière.' },
  { id: 'l75', who: 'bob', text: "Le géant continue de se battre. Il s'écroule enfin, en armant encore un pistolet." },
  { id: 'l76', who: 'bob', text: 'Maynard comptera sur son corps cinq balles et une vingtaine de coups de sabre.' },
  { id: 'l77', who: 'bob', text: "Mais ce n'est pas fini ! Dans la cale de l'Adventure, Barbe Noire avait laissé un homme, Caesar, une mèche allumée à la main." },
  { id: 'l78', who: 'bob', text: "L'ordre : si on perd, fais tout sauter. Deux prisonniers l'ont arrêté de justesse." },
  { id: 'l79', who: 'coco', text: 'Boum ? … Pas boum.' },
  { id: 'l80', who: 'bob', text: "La bataille n'a duré que quelques minutes. Et il y a eu des morts des deux côtés : une dizaine chez les pirates, presque autant chez les marins." },
  // ---- 6
  { id: 'l81', who: 'bob', text: "Maynard fait couper la tête de Barbe Noire et l'accroche à l'avant de son sloop, pour prouver qu'il a gagné et toucher la récompense.", chap: [6, 'APRÈS LA BATAILLE'] },
  { id: 'l82', who: 'bob', text: "Le corps est jeté à l'eau. La légende raconte qu'il aurait nagé trois fois autour du bateau… sans sa tête." },
  { id: 'l83', who: 'bob', text: "Ça, moussaillon, c'est une légende." },
  { id: 'l84', who: 'coco', text: 'Sans tête ! Brrr !' },
  { id: 'l85', who: 'bob', text: 'Les survivants sont jugés à Williamsburg, en Virginie, et presque tous sont pendus.' },
  { id: 'l86', who: 'bob', text: "Un seul s'en sort : Israel Hands, son second. Il n'était pas là ce jour-là :" },
  { id: 'l87', who: 'bob', text: 'Barbe Noire lui avait tiré dans le genou quelques mois plus tôt, sous une table, juste comme ça.' },
  { id: 'l88', who: 'bob', text: 'Hands a témoigné contre les autres, et il a eu sa grâce.' },
  { id: 'l89', who: 'bob', text: "Plus tard, son nom a même inspiré un pirate de L'Île au trésor." },
  // ---- 7
  { id: 'l90', who: 'bob', text: "Alors, mon verdict ? Barbe Noire n'a pas été vaincu par une armée.", chap: [7, 'LE VERDICT DE BOB'] },
  { id: 'l91', who: 'bob', text: 'Il a été vaincu par un piège, une nuit de trop à boire, et un gouverneur prêt à tordre les règles.' },
  { id: 'l92', who: 'bob', text: 'Ce matin-là, la piraterie a perdu son roi.' },
  { id: 'l93', who: 'bob', text: "Quatre ans plus tard, avec la mort de Bartholomew Roberts, l'âge d'or des pirates était terminé." },
  { id: 'l94', who: 'bob', text: "Moi, j'ai tout vu depuis les dunes, trop loin pour l'aider." },
  { id: 'l95', who: 'bob', text: "Et j'ai compris une chose : un pirate sans histoire, c'est un bateau sans voile." },
  { id: 'l96', who: 'bob', text: 'Et toi, matelot : ce matin-là, tu aurais été dans la cale avec Maynard, ou sur le pont avec Barbe Noire ?' },
  { id: 'l97', who: 'bob', text: 'Dis-le en commentaire. Et abonne-toi : la prochaine grande bataille arrive bientôt !' },
];
const LID = {}; LINES.forEach((L, i) => { LID[L.id] = i; L.keys = L.keys || []; });
const CARD = 3.0;            // durée d'une carte de chapitre
const CARDS = [];            // [{a, n, title}]
(function () {
  if (window.OC_T) { OC_T.lines.forEach((o, i) => { LINES[i].a = o.a; LINES[i].d = o.d; }); OC_T.cards.forEach(c => CARDS.push(c)); window.WORDS = OC_T.words; return; }
  let t = 0.1;
  LINES.forEach((L, i) => {
    const w = L.text.split(/\s+/).filter(x => /[A-Za-zÀ-ÿ0-9]/.test(x)).length, p = (L.text.match(/[.!?…:]/g) || []).length;
    L.d = w / 2.7 + 0.14 * p + 0.2;
    [L.chap, L.chap2].forEach(c => { if (c) { t += 0.35; CARDS.push({ a: t, n: c[0], title: c[1] }); t += c[0] === 0 ? 3.4 : CARD; } });
    if (i) t += 0.38 + (L.who !== LINES[i - 1].who ? 0.08 : 0);
    L.a = t; t += L.d;
  });
})();
const LEND = i => LINES[i].a + LINES[i].d;
const OC_TOTAL = window.OC_T ? OC_T.total : +(LEND(LINES.length - 1) + 4.0).toFixed(2);

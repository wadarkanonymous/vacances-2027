// 🎞️ TES IMAGES ET GIF FUN
// 1) Dépose tes fichiers dans le dossier "gifs" du site (sur GitHub : ouvre le dossier gifs → Add file → Upload files).
// 2) Ajoute une ligne ci-dessous pour dire OÙ l'afficher. Copie-colle une ligne existante et change-la.
//
// "ecran" = où l'image apparaît :
//   Écrans du questionnaire : "qui", "mois", "impossibles", "semaines", "duree", "role", "mot", "budget", "envies" (le programme),
//                             "vote1" Albanie, "vote4" Maroc, "vote13" Camping dans le Sud, "vote14" Croatie, "vote15" Canaries, "vote16" Océan en France, "vote17" Italie, "vote18" Espagne, "fin"
//   Page d'accueil :          "accueil"
//   Événements (popup 3 s) :  "frappe" (vote 🔥), "veto" (confirmation du veto 💀), "tomate", "milli" (palier riche),
//                             "benoit" (palier 200 €), "reset"
//   Au hasard pendant les votes : "hasard" (1 chance sur 3 qu'une de ces images s'affiche sur un écran de vote)
//
// "image" = "gifs/nom-du-fichier.gif" (ou .png, .jpg, .webp, .svg) — respecte bien les majuscules !
//           Les VIDÉOS marchent aussi : .mp4 ou .webm → lecture automatique en boucle (bouton 🔊 pour le son).
//           Garde-les courtes et légères (idéalement < 10 Mo, GitHub refuse au-delà de 25 Mo via le site).
// "texte" = petite légende sous l'image (facultatif)
//
// ⚠️ Mets uniquement des images que tu as le droit d'utiliser (les tiennes, ou de sites prévus pour ça comme GIPHY/Tenor).

window.QG_FUN = [
  { ecran: "role",   image: "gifs/mec-lingerie.webp",      texte: "Le rôle que personne n'a choisi" },
  { ecran: "vote4",  image: "gifs/couscous-patriote.webp", texte: "Spécialité locale, 100 % tradition" },
  { ecran: "hasard", image: "gifs/bob-carlo.webp" },
  { ecran: "mot",    image: "gifs/courgette-pc.webp",      texte: "Moi en train d'écrire au groupe" },
  { ecran: "impossibles", image: "gifs/bebe-singe.webp",   texte: "Quand on me propose de partir en juin" },
  { ecran: "fin",    image: "gifs/bonhomme-pipi.webp",     texte: "Moi après avoir rempli le questionnaire" },

  // Exemples à décommenter (enlève les // au début) :
  // { ecran: "budget", image: "gifs/argent.gif", texte: "Moi devant mon compte en banque" },
  // { ecran: "veto",   image: "gifs/non.gif" },
  // { ecran: "frappe", image: "gifs/hype.gif", texte: "LA FRAPPE" },
  // { ecran: "hasard", image: "gifs/lol1.gif" },
  // { ecran: "hasard", image: "gifs/lol2.gif" },
  // { ecran: "fin",    image: "gifs/bravo.gif", texte: "Citoyen modèle" },
];

// 🐦 TWEETS AFFICHÉS QUAND ON VALIDE UNE ÉTAPE DU QUESTIONNAIRE
// À chaque validation, c'est pile ou face : soit un de ces posts, soit une des images de QG_FUN ci-dessus (en grand).
// Colle ici les liens des posts X (copie le lien du post : https://x.com/pseudo/status/123…).
// À chaque fois qu'un pote valide une étape (bouton "Suivant", fin du questionnaire), un post est tiré au hasard.
// Tu peux aussi mettre tes propres vidéos du dossier gifs : "gifs/ma-video.mp4" → elle se lance toute seule, en grand, avec le son.
// (Les vidéos DANS les posts X sont gérées par le lecteur de X : il ne permet pas de forcer la lecture auto.)
window.QG_TWEETS = [
  "https://x.com/gnomoambulantxt/status/2131229734457450805",
  "https://x.com/Tashster/status/2131483008800596019",
  "https://x.com/joeshitposts/status/2131483912698290231",
  "https://x.com/gifooc/status/2084617345763549524",
  "https://x.com/gifshitpost/status/2130416537207234869",
  "https://x.com/_jonathan50/status/2128234402773864465",
  "https://x.com/dogecoinit/status/2128700385141694777",
  "https://x.com/flanchota/status/2120259986404331687",
  "https://x.com/weird_chase/status/2126294493754273966",
  "https://x.com/ial3eez/status/2125938874707063034",
  "https://x.com/hhhsdc/status/2127495397161435412",
  "https://x.com/chippynate/status/2131460827295408435",
  "https://x.com/kimetsou/status/2131481001306288299",
  "https://x.com/moongleamdream/status/2131512803366158780",
  "https://x.com/rip_orelha/status/2131520610195177747",
  "https://x.com/nettaldo/status/2131565337459974410",
  "https://x.com/aislop_/status/2131437340384272782",
  "https://x.com/mymemeboxx/status/2131369078694846822",
  "https://x.com/rockrooks_mf/status/2131315621426282585",
  "https://x.com/Immortel00/status/2127165921135579606",
];
// Probabilité d'afficher un post OU une image à chaque validation (1 = toujours, 0.5 = une fois sur deux, 0 = jamais)
window.QG_TWEET_CHANCE = 1;

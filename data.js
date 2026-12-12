// Contenu du QG : destinations, échelles de vote et de budget.
// Les prix sont des estimations « à la louche » (déc. 2026), vols été au départ de Lyon.

window.QG = {
  MOIS: ["Juin", "Juillet", "Août", "Septembre"],
  MOIS_IDEAL: ["Juin", "Juillet", "Août", "Septembre", "Peu importe"],
  MOIS_IMPOSSIBLE: ["Aucun", "Juin", "Juillet", "Août", "Septembre"],

  RANKS: [
    { emoji: "🔥", label: "La frappe de Chine", pts: 10, color: "#ff6b35", fg: "#fff" },
    { emoji: "😏", label: "Pas mal les bzez", pts: 7, color: "#ffb703", fg: "#1d3557" },
    { emoji: "🍺", label: "Ok si y'a de la bière fraîche", pts: 5, color: "#95d5b2", fg: "#1d3557" },
    { emoji: "🥱", label: "Tiède comme une Kro au soleil", pts: 3, color: "#dee2e6", fg: "#1d3557" },
    { emoji: "🤡", label: "Blague de mauvais goût", pts: 1, color: "#ffc8dd", fg: "#1d3557" },
    { emoji: "🚽", label: "Poubelle de la honte", pts: 0, color: "#b5a49a", fg: "#fff" },
    { emoji: "💀", label: "J'préfère un stage chez ma tante", pts: -5, color: "#212529", fg: "#fff" }
  ],

  // palier 5 = le plus riche, 1 = le plus fauché
  TIERS: {
    5: { label: "Roule sur l'or (le milli)", amount: 1000000, ill: "🤑👑💎🛥️", color: "#ffd166",
         verdict: "Tu paies la villa et le jet privé. Merci d'avance, frérot 🙏" },
    4: { label: "À l'aise Blaise", amount: 1000, ill: "😎💸🍹", color: "#b7e4c7",
         verdict: "Peut se permettre le 2e cocktail sans regarder l'addition" },
    3: { label: "Tranquille", amount: 750, ill: "🙂💶🩴", color: "#d8f3dc",
         verdict: "Ni riche ni pauvre : le juste milieu, comme ses blagues" },
    2: { label: "Faut faire gaffe", amount: 500, ill: "😬🪙🥫", color: "#ffe5b4",
         verdict: "Happy hour obligatoire et sandwich triangle au petit-déj" },
    1: { label: "En chien de thune (broke ass) – vacances à la Benoît", amount: 200, ill: "🐕🥴🪫", color: "#ffadad",
         verdict: "Vacances à la Benoît : un transat, une Kro tiède et le jardin de tes darons" }
  },

  ROLES: [
    { e: "🎧", t: "Le DJ", d: "Contrôle l'enceinte et la playlist de la voiture" },
    { e: "🍳", t: "Le cuistot", d: "Pâtes carbo à 3h du mat, c'est lui" },
    { e: "🗺️", t: "Le GPS humain", d: "« Je connais un raccourci » (il connaît pas)" },
    { e: "📸", t: "Le photographe", d: "300 photos par jour, 2 où t'as les yeux ouverts" },
    { e: "💳", t: "Le banquier", d: "Avance les frais, relance sur Lydia pendant 6 mois" },
    { e: "🚗", t: "Le chauffeur", d: "Sobre (presque) et responsable du plein" },
    { e: "🍻", t: "L'ambianceur", d: "Lance les soirées, finit dernier" },
    { e: "😴", t: "Le dormeur pro", d: "Capable de dormir dans un tuk-tuk" },
    { e: "🧴", t: "Le daron", d: "Crème solaire, trousse à pharmacie et réveil à 7h" },
    { e: "🐌", t: "Le boulet assumé", d: "Oublie son passeport, mais avec le sourire" }
  ],

  DUREES: [
    { max: 4, t: "🏃 Le week-end prolongé" },
    { max: 8, t: "🧳 La semaine classique" },
    { max: 12, t: "✈️ Le bon trip" },
    { max: 16, t: "🌍 Le gros trip" },
    { max: 60, t: "🏝️ Nomade. T'as pas de taf ?" }
  ],

  REACT_MOIS: {
    "Juin": "🌞 Juin en n°1 : le malin qui évite les prix de juillet.",
    "Juillet": "😎 Juillet en n°1 : un grand classique.",
    "Août": "🏖️ Août en n°1 : t'aimes la foule et les prix qui piquent.",
    "Septembre": "🧠 Septembre en n°1 : le cerveau du groupe (basse saison)."
  },

  REACT_VOTE: [
    ["🔥 Validé ! On prépare les valises.", "🔥 Direct dans le top, ça.", "🔥 La frappe, c'est noté."],
    ["😏 Pas mal les bzez, noté.", "😏 Ok, ça te chauffe un peu.", "😏 Solide."],
    ["🍺 Noté. Sous réserve de bière fraîche.", "🍺 Ça passe… si y'a un bar."],
    ["🥱 Tiède… comme ta motivation le lundi.", "🥱 Bof bof, noté."],
    ["🤡 Ok, pour toi c'est une blague.", "🤡 Vu. Tu rigoles pas avec ça."],
    ["🚽 Direct à la poubelle.", "🚽 Tirage de chasse effectué."],
    ["💀 VETO ! Ta tante sera ravie.", "💀 Plutôt mourir. Compris."]
  ],

  TAGLINES: [
    "10 destinations, 1 seul gagnant, 0 excuse.",
    "Approuvé par la tante de Clément. Enfin, presque.",
    "Site 100 % artisanal, 0 % sérieux.",
    "Aucun pote n'a été maltraité pendant la création de ce site (sauf Paul).",
    "Sponsorisé par personne. Même pas par Kro.",
    "Conseil de sécurité : ne laissez pas Max choisir l'hôtel.",
    "Si tu lis ça, t'as toujours pas voté."
  ],
  LOADING: [
    "Réveil de Paul en cours…", "Négociation avec la tante de Clément…", "Gonflage des bouées…",
    "Recherche du passeport de Simon…", "Chargement des excuses de Lucas…", "Calibrage du mur de la honte…"
  ],
  TOMATO: [
    "🍅 En pleine face ! {p} a senti passer celle-là.", "🍅 SPLAT. {p} est désormais une bruschetta.",
    "🍅 Tomate livrée à {p}. Accusé de réception : aucun.", "🍅 {p} esquive… non, raté. Il esquive rien.",
    "🍅 {p} vient de recevoir sa dose de vitamines."
  ],
  VETO: [
    "T'es sûr ? Ta tante a déjà imprimé ton badge de stagiaire.",
    "Un veto, c'est -5 points. C'est violent. Confirme, terroriste du vote.",
    "Attention : ce veto sera raconté au mariage de quelqu'un."
  ],

  // 🎯 Onglet "Le programme" : ce qu'on fait là-bas. dest = destinations (id) où cette envie colle bien.
  ENVIES: [
    { id: "tourisme", e: "🏛️", t: "Tourisme & visites", q: "Monuments, vieilles pierres, guide qui parle trop vite.", dest: [17, 4, 2, 18, 14] },
    { id: "fete", e: "🎉", t: "Faire la fête", q: "Dormir, c'est pour les morts. On dormira en septembre.", dest: [2, 14, 18, 13, 15] },
    { id: "plage", e: "🏖️", t: "Plage & bronzette", q: "Objectif : rentrer couleur homard.", dest: [1, 2, 14, 15, 13, 17] },
    { id: "chill", e: "😴", t: "Chill total", q: "Hamac, sieste, et ne rien prévoir du tout.", dest: [1, 13, 15, 16] },
    { id: "sport", e: "🏄", t: "Sport & aventure", q: "Surf, rando, plongée… et au moins une entorse.", dest: [3, 16, 15] },
    { id: "bouffe", e: "🍝", t: "Bouffe & spécialités", q: "On vient pour manger, le reste c'est du bonus.", dest: [17, 4, 18, 2] },
    { id: "culture", e: "🎨", t: "Culture & musées", q: "Faire semblant de comprendre l'art contemporain.", dest: [17, 18, 4] },
    { id: "roadtrip", e: "🚐", t: "Road trip", q: "8 h de route, 3 playlists, 1 seul qui conduit.", dest: [3, 16, 13] },
    { id: "nature", e: "🌿", t: "Nature & paysages", q: "Cascades, volcans, et 400 photos du même coucher de soleil.", dest: [3, 15, 14] },
    { id: "apero", e: "🍻", t: "Bars & apéro", q: "Le spritz de 18 h est non négociable.", dest: [18, 13, 16, 2, 17, 14] },
    { id: "parcs", e: "🎢", t: "Activités fun", q: "Parc aquatique, karting, quad : retour en enfance.", dest: [13, 18, 16] },
    { id: "shopping", e: "🛍️", t: "Shopping & marchés", q: "Revenir avec 12 aimants de frigo et un tapis inutile.", dest: [4, 18] },
    { id: "insta", e: "📸", t: "Spots Insta", q: "Si c'est pas posté, c'est pas arrivé.", dest: [2, 1, 14, 3] }
  ],
  ENVIE_NIV: [
    { v: 3, e: "🔥", t: "À fond" },
    { v: 1, e: "👍", t: "Chaud" },
    { v: 0, e: "😐", t: "Bof" },
    { v: -2, e: "🚫", t: "Plutôt crever" }
  ],

  DEST: [
    { id: 1, name: "Albanie", sub: "Riviera (Ksamil, Dhërmi)", zone: "🌍 Europe – Balkans", emoji: "🏖️",
      langs: "Albanais (shqip) · grec (minorité du sud)", meteo: "☀️ 30-35°C, mer à ~25°C",
      joke: "L'Albanie a construit des bunkers pendant 40 ans. Simon, lui, construit des excuses pour pas payer sa part depuis 10 ans.",
      fact: "Sous la dictature d'Enver Hoxha, le pays s'est couvert d'environ 170 000 bunkers. Certains sont devenus des bars, des musées ou des chambres d'hôtel.",
      acts: ["🏖️ Plages de Ksamil et Dhërmi", "💧 Source du Blue Eye (Syri i Kaltër)", "🏛️ Musée Bunk'Art à Tirana", "🚣 Rafting dans les canyons de l'Osum", "🏰 Gjirokastër, la ville de pierre"],
      vol: 180, jour: 45 },
    { id: 2, name: "Grèce", sub: "Cyclades (Naxos, Ios, Paros)", zone: "🌍 Europe – Méditerranée", emoji: "⛴️",
      langs: "Grec", meteo: "☀️ 28-32°C, vent meltem, mer à ~24°C",
      joke: "Pourquoi les dieux grecs vivaient sur l'Olympe ? Parce que le loyer à Mykonos était déjà hors de prix.",
      fact: "L'hymne national grec compte 158 strophes, un des plus longs du monde. Heureusement, on n'en chante que les deux premières.",
      acts: ["⛴️ Island hopping en ferry", "🎉 Soirées à Ios", "🛵 Tour de l'île en quad", "🛶 Kayak aux grottes de Kleftiko (Milos)", "🌅 Coucher de soleil à Oia (Santorin)"],
      vol: 250, jour: 85 },
    { id: 3, name: "Islande", sub: "Ring Road en van", zone: "🌍 Europe – Grand Nord", emoji: "🌋",
      langs: "Islandais (anglais très parlé)", meteo: "🌤️ 10-15°C, soleil de minuit (jour 24h/24)",
      joke: "En été, le soleil ne se couche jamais en Islande. Comme Max en soirée : techniquement il est debout, mais personne sait dans quel état.",
      fact: "Tout le monde est un peu cousin là-bas : une appli permet aux Islandais de vérifier s'ils sont de la même famille avant un premier rencard.",
      acts: ["🚐 Road trip sur la Ring Road", "♨️ Sources chaudes (Sky Lagoon, Mývatn)", "🐋 Baleines à Húsavík", "🧊 Rando sur glacier (Sólheimajökull)", "🌋 Volcans de la péninsule de Reykjanes"],
      vol: 350, jour: 160 },
    { id: 4, name: "Maroc", sub: "Marrakech + Taghazout", zone: "🌍 Afrique du Nord", emoji: "🐪",
      langs: "Arabe et amazigh (tamazight) officiels · darija au quotidien · français très parlé", meteo: "🔥 35-40°C à Marrakech, ~25°C sur la côte",
      joke: "Au souk, si tu payes le premier prix annoncé, le vendeur t'offre le thé. Par pitié.",
      fact: "Dans la région du Souss, les chèvres grimpent dans les arganiers pour manger les fruits. Oui, des chèvres DANS les arbres.",
      acts: ["🏄 Surf à Taghazout", "🛍️ Souks et place Jemaa el-Fna", "🐪 Nuit dans le désert (Agafay ou Merzouga)", "🌬️ Essaouira et ses remparts", "🫖 Hammam + thé à la menthe"],
      vol: 200, jour: 45 },
    { id: 13, name: "Camping dans le Sud", sub: "Var, Hérault ou Côte d'Azur, sous la tente", zone: "🇫🇷 France – Méditerranée", emoji: "⛺",
      langs: "Français · occitan / provençal (sur les panneaux et chez les papis)", meteo: "☀️ 30-35°C, mer à ~24°C, mistral possible",
      joke: "Paul a juré qu'il montait la tente en 10 minutes. On l'attend toujours. Par contre il a trouvé le bar du camping en 2.",
      fact: "Les cigales ne chantent que quand il fait chaud (au-dessus d'environ 22°C) : en Provence, elles servent de thermomètre officieux de l'été.",
      acts: ["🏕️ Camping à deux pas de la plage", "🚣 Kayak ou pédalo dans les gorges du Verdon", "🏝️ Calanques de Marseille et Cassis", "🎯 Tournoi de pétanque (et de rosé)", "🌊 Parc aquatique pour faire les gamins"],
      vol: 60, jour: 35 },
    { id: 14, name: "Croatie", sub: "Split, Hvar, Dubrovnik", zone: "🌍 Europe – Adriatique", emoji: "⛵",
      langs: "Croate", meteo: "☀️ 28-33°C, mer à ~25°C",
      joke: "Game of Thrones a été tourné à Dubrovnik. Clément aussi a une armure légendaire : sa flemme, forgée en acier valyrien.",
      fact: "La cravate vient des cavaliers croates du XVIIe siècle : leur foulard noué a plu aux Français, et le mot « cravate » vient de « Hrvat », croate.",
      acts: ["⛵ Tour des îles en bateau", "🏰 Remparts de Dubrovnik", "💦 Cascades de Krka ou lacs de Plitvice", "🎉 Soirées à Hvar", "🤿 Snorkeling dans les criques"],
      vol: 150, jour: 70 },
    { id: 15, name: "Îles Canaries", sub: "Tenerife, Lanzarote, Fuerteventura", zone: "🌍 Espagne – Atlantique (au large du Maroc)", emoji: "🌋",
      langs: "Espagnol (accent canarien)", meteo: "🌤️ 25-30°C, alizés, mer à ~22°C",
      joke: "Les Canaries, c'est le printemps éternel. Max, lui, c'est la gueule de bois éternelle.",
      fact: "Sur l'île de La Gomera, on parle encore le silbo, une langue sifflée qui porte d'une vallée à l'autre. Elle est classée au patrimoine de l'UNESCO.",
      acts: ["🌋 Volcan du Teide (Tenerife)", "🏄 Surf et kite à Fuerteventura", "🐬 Sortie en mer avec dauphins et baleines", "🌑 Paysages lunaires de Lanzarote (Timanfaya)", "🏜️ Dunes de Maspalomas (Gran Canaria)"],
      vol: 200, jour: 60 },
    { id: 16, name: "Océan en France", sub: "Hossegor, Biarritz, Lacanau", zone: "🇫🇷 France – Atlantique", emoji: "🌊",
      langs: "Français · basque (euskara) au Pays basque · gascon", meteo: "🌤️ 24-28°C, eau à ~20°C (ça pique au début)",
      joke: "À Hossegor, les vagues font 3 mètres. Notre niveau de surf : 3 centimètres, et encore, sur le sable.",
      fact: "La dune du Pilat, plus haute dune d'Europe (plus de 100 m), recule de quelques mètres par an vers la forêt. Elle avale même des routes.",
      acts: ["🏄 Cours de surf à Hossegor ou Lacanau", "🏜️ Grimper la dune du Pilat", "🦪 Huîtres au bassin d'Arcachon", "🎉 Fêtes de Bayonne (fin juillet, tout en blanc et rouge)", "🚴 Vélo sur les pistes des Landes"],
      vol: 80, jour: 45 },
    { id: 17, name: "Italie", sub: "Pouilles ou Sicile", zone: "🌍 Europe – Méditerranée", emoji: "🍕",
      langs: "Italien · dialectes locaux (sicilien, napolitain…)", meteo: "🔥 30-35°C, mer à ~26°C",
      joke: "En Italie, l'ananas sur la pizza, c'est passible de prison. Par sécurité, on laisse Lucas à la frontière.",
      fact: "D'après la légende, la pizza Margherita a été baptisée en 1889 en l'honneur de la reine Marguerite : tomate, mozzarella, basilic, comme le drapeau.",
      acts: ["🍝 Tournée des trattorias", "🏛️ Villages perchés et ruines antiques", "🌋 Etna (Sicile) ou trulli d'Alberobello (Pouilles)", "🛥️ Balade en bateau le long de la côte", "🍦 Une glace par jour minimum (c'est la loi)"],
      vol: 150, jour: 70 },
    { id: 18, name: "Espagne continentale", sub: "Andalousie, Valence ou Costa Brava", zone: "🌍 Europe – Péninsule ibérique", emoji: "💃",
      langs: "Espagnol (castillan) · catalan, valencien, basque ou galicien selon la région", meteo: "🔥 32-40°C dans les terres, ~30°C sur la côte",
      joke: "En Espagne on dîne à 22h et on sort à 1h du mat. Enfin un pays calé sur le rythme de Simon.",
      fact: "À la Tomatina de Buñol (dernier mercredi d'août), plus de 100 tonnes de tomates sont balancées dans les rues en une heure environ.",
      acts: ["🎉 Soirées à Barcelone ou Valence", "🏰 Alhambra de Grenade", "🍅 La Tomatina de Buñol", "🏖️ Criques de la Costa Brava", "🥘 Paella et tapas à volonté"],
      vol: 100, jour: 55 }
  ]
};

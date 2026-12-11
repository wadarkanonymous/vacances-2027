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
    "12 destinations, 1 seul gagnant, 0 excuse.",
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
    { id: 5, name: "Zanzibar", sub: "Tanzanie", zone: "🌍 Afrique de l'Est", emoji: "🏝️",
      langs: "Swahili (kiswahili) · anglais", meteo: "☀️ ~28°C, saison sèche = parfait",
      joke: "À Zanzibar, la philosophie locale c'est « pole pole » (doucement, doucement). Lucas l'applique déjà pour répondre au groupe.",
      fact: "Freddie Mercury est né à Stone Town en 1946, sous le nom de Farrokh Bulsara.",
      acts: ["🏝️ Plages de Nungwi et Kendwa", "🐬 Snorkeling à l'atoll de Mnemba", "🎤 Stone Town et la maison de Freddie Mercury", "🌶️ Tour des épices", "🦁 Option safari sur le continent (Serengeti)"],
      vol: 850, jour: 60 },
    { id: 6, name: "Japon", sub: "Tokyo, Kyoto, Osaka", zone: "🌏 Asie de l'Est", emoji: "⛩️",
      langs: "Japonais (+ aïnou et langues ryūkyū, très minoritaires)", meteo: "🥵 30-35°C, très humide",
      joke: "Au Japon, le retard moyen d'un Shinkansen se compte en secondes. Celui de Clément se compte en quarts d'heure.",
      fact: "Le Japon compte environ 4 millions de distributeurs automatiques : soupe chaude, parapluies, cravates… il y en a pour tout.",
      acts: ["🗼 Tokyo : Shibuya, Akihabara, karaoké", "⛩️ Les milliers de torii de Fushimi Inari (Kyoto)", "🍢 Street food à Dotonbori (Osaka)", "🗻 Ascension du Mont Fuji (saison juillet-début sept.)", "🎮 Arcades et cafés à thème"],
      vol: 1000, jour: 85 },
    { id: 7, name: "Bali", sub: "Indonésie", zone: "🌏 Asie du Sud-Est", emoji: "🌾",
      langs: "Indonésien (bahasa Indonesia) · balinais", meteo: "☀️ 27-30°C, saison sèche idéale",
      joke: "Bali, c'est l'île des dieux. Après trois Bintang, Paul se prend aussi pour un dieu… du limbo.",
      fact: "Pour Nyepi, le nouvel an balinais, toute l'île s'arrête 24 h : pas de lumière, pas de bruit, et même l'aéroport ferme.",
      acts: ["🏄 Surf à Canggu et Uluwatu", "🌾 Rizières de Tegallalang", "🌋 Lever de soleil au sommet du Mont Batur", "🐠 Raies manta à Nusa Penida", "🍹 Beach clubs au coucher du soleil (+ taxe touristique ~8 €)"],
      vol: 900, jour: 50 },
    { id: 8, name: "Thaïlande", sub: "Bangkok + îles du golfe", zone: "🌏 Asie du Sud-Est", emoji: "🌕",
      langs: "Thaï (+ dialectes : isan, thaï du nord, thaï du sud)", meteo: "🌦️ ~30°C, mousson côté Phuket, golfe (Koh Phangan, Koh Tao) plutôt épargné",
      joke: "Le vrai nom de Bangkok fait 168 lettres. Ça reste plus court que les vocaux de Tibo.",
      fact: "Marcher sur un billet de banque est très mal vu en Thaïlande : le portrait du roi est dessus. Même si le vent l'emporte, on ne l'arrête pas avec le pied !",
      acts: ["🌕 Full Moon Party à Koh Phangan", "🤿 Baptême de plongée à Koh Tao", "🥊 Stage de boxe thaï", "🍜 Street food et rooftops à Bangkok", "🛕 Temples Wat Arun et Wat Pho"],
      vol: 850, jour: 45 },
    { id: 9, name: "Canada", sub: "Montréal & Québec", zone: "🌎 Amérique du Nord", emoji: "🍁",
      langs: "Français (québécois) · anglais · langues autochtones (cri, innu, inuktitut…)", meteo: "🌤️ 22-27°C, l'été parfait",
      joke: "Au Québec, « être chaud » veut dire être bourré. On sera donc chauds tous les soirs, même quand il fait 12°C.",
      fact: "Le Père Noël a son propre code postal au Canada : H0H 0H0. Et Postes Canada répond vraiment à ses lettres.",
      acts: ["🎸 Festivals d'été à Montréal (Osheaga…)", "🐋 Baleines à Tadoussac", "🛶 Canot-camping dans un parc national", "🍟 Tournée des poutines", "🏰 Le Vieux-Québec"],
      vol: 700, jour: 110 },
    { id: 10, name: "Mexique", sub: "Yucatán (Tulum, Holbox, Mérida)", zone: "🌎 Amérique centrale", emoji: "🌮",
      langs: "Espagnol · maya yucatèque (le pays reconnaît 68 langues indigènes)", meteo: "🥵 ~32°C, humide, orages en fin de journée",
      joke: "Au Mexique, les tacos piquent tellement que le lendemain matin, c'est toi qui fais l'écho de Chichén Itzá.",
      fact: "Tape dans tes mains devant la pyramide de Chichén Itzá : l'écho ressemble au chant du quetzal, l'oiseau sacré des Mayas.",
      acts: ["🤿 Baignade dans les cenotes", "🏛️ Pyramide de Chichén Itzá", "🦈 Requins-baleines à Holbox (juin-sept.)", "🌮 Tacos al pastor à volonté", "🏖️ Plages de Tulum"],
      vol: 850, jour: 70 },
    { id: 11, name: "Pérou", sub: "Cusco & Machu Picchu", zone: "🌎 Amérique du Sud", emoji: "🦙",
      langs: "Espagnol · quechua · aymara (tous officiels)", meteo: "🏔️ Saison sèche : soleil le jour, 0-5°C la nuit en altitude",
      joke: "Il existe plus de 3 000 variétés de patates au Pérou… et vous trouverez quand même le moyen de commander des frites.",
      fact: "Les conquistadors espagnols ne l'ont jamais trouvé : le Machu Picchu n'a été révélé au grand public qu'en 1911.",
      acts: ["🏔️ Trek jusqu'au Machu Picchu", "🌈 Montagne aux 7 couleurs (Vinicunca)", "🏜️ Sandboard dans les dunes de Huacachina", "🐟 Ceviche à Lima", "🛶 Lac Titicaca et îles flottantes"],
      vol: 1000, jour: 55 },
    { id: 12, name: "Australie", sub: "Côte Est (Cairns → Sydney)", zone: "🌏 Océanie", emoji: "🦘",
      langs: "Anglais (australien) · langues aborigènes (ex. kuku yalanji vers Cairns)", meteo: "🌤️ Hiver austral : ~26°C à Cairns, ~17°C à Sydney",
      joke: "En Australie tout veut te tuer : araignées, serpents, méduses… et surtout le prix de la pinte.",
      fact: "Les wombats font des crottes en forme de cube. Les scientifiques ont mis des années à comprendre comment.",
      acts: ["🐠 Plongée sur la Grande Barrière de corail", "🚐 Road trip en van sur la côte Est", "⛵ Whitsundays et Whitehaven Beach", "🌳 Forêt de Daintree", "🏄 Bondi Beach à Sydney (combi conseillée)"],
      vol: 1500, jour: 110 }
  ]
};

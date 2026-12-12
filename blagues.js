// 🤡 BLAGUES SURPRISES — modifie, ajoute ou supprime des lignes comme tu veux.
// {nom} est remplacé par un prénom de la bande pris au hasard, {moi} par la personne connectée (si elle a choisi son prénom).

window.QG_BLAGUES = {

  // 📢 Fausses notifications qui glissent en bas de l'écran de temps en temps (toutes les ~45-90 s)
  notifs: [
    "📢 {nom} vient de proposer Center Parcs. Le groupe est en PLS.",
    "✈️ {nom} a comparé 47 vols. Il a pris le plus cher par erreur.",
    "🧳 {nom} a déjà fait sa valise. On est en décembre.",
    "💸 {nom} a ouvert son appli bancaire. Il l'a refermée en pleurant.",
    "🩴 {nom} a acheté des claquettes-chaussettes. On n'a pas pu l'arrêter.",
    "🍺 {nom} a proposé « juste un verre ». Ça s'est fini à 6h.",
    "📍 {nom} a voté pour la Belgique. On enquête.",
    "🗺️ {nom} pense que la Croatie est en Amérique du Sud.",
    "🛑 {nom} a mis un veto sur la plage. « Trop de sable. »",
    "🦀 {nom} s'est fait pincer par un crabe en lisant ce message.",
    "🏨 {nom} a réservé un Airbnb avec 2,1 étoiles. « C'est le charme. »",
    "🧴 {nom} a déjà pris son coup de soleil. Sur l'écran.",
    "📸 {nom} a 3 000 photos de couchers de soleil. Toutes floues.",
    "🍕 {nom} veut manger des pâtes carbo en Italie avec de la crème. Alerte diplomatique.",
    "🕺 {nom} répète sa choré pour la boîte de nuit. Depuis 2019.",
    "📵 {nom} a mis le groupe en sourdine. On l'a vu.",
    "🐌 {nom} a répondu au sondage plus lentement qu'un escargot sous Lexomil.",
    "🧮 {nom} a calculé le budget. Il a trouvé -12 €.",
    "🚗 {nom} propose d'y aller en Twingo. À 6. Avec les valises.",
    "🌍 {nom} a fait tourner un globe et a pointé l'océan. Il veut y aller quand même.",
    "🥖 {nom} prévoit d'emporter une baguette en soute. Par principe.",
    "😴 {nom} a lu « vacances » et s'est endormi direct. Entraînement.",
    "🧭 {nom} a promis de faire le GPS humain. On va finir en Moldavie.",
    "🎤 {nom} a déjà choisi sa chanson de karaoké. C'est du Lara Fabian.",
    "🏊 {nom} dit qu'il sait nager. Il a une bouée licorne dans son panier.",
    "🛒 {nom} a ajouté « crème solaire indice 90 » à la liste. Et « crème solaire indice 2 ».",
    "📅 {nom} est dispo « tout l'été sauf les jours qui finissent en -di ».",
  ],

  // 👀 Titre de l'onglet quand quelqu'un part sur un autre onglet
  onglet: [
    "😭 Reviens, {moi} !",
    "🚨 Le questionnaire t'attend…",
    "👀 On t'a vu partir",
    "🏖️ Les vacances ne se planifient pas toutes seules",
    "🥺 C'était pas fini…",
    "📢 BOULET DÉTECTÉ",
  ],
  // … et le petit message quand il revient
  retour: [
    "👀 Ah, t'es revenu. On a rien dit sur toi, promis.",
    "🫡 Retour au QG validé.",
    "😏 Alors, t'as regardé les prix des vols ? Ça pique hein.",
    "🧍 T'étais où ? On a voté sans toi (non).",
    "🍹 Bon retour. Ta part d'apéro a été bue.",
  ],

  // 😴 Quand personne ne touche à rien pendant 1 minute
  inactif: [
    "😴 Allô ? Le questionnaire va pas se remplir tout seul.",
    "🧟 On a cru que t'étais mort. Clique un truc pour prouver le contraire.",
    "⏳ Pendant ce temps, les prix des billets augmentent. Juste pour info.",
    "🦥 Même un paresseux aurait déjà fini.",
    "🐢 Tortue de niveau 99 détectée.",
  ],

  // 🖱️ Petits messages au hasard quand on clique sur un bouton (de temps en temps seulement)
  boutons: [
    "🖱️ Joli clic. Très professionnel.",
    "👆 Clic validé par le comité.",
    "🤌 Quel doigté.",
    "🧠 Décision réfléchie (ou pas).",
    "🏅 +1 point de sérieux. Tu en as maintenant 1.",
    "📈 Ta cote de popularité monte de 0,2 %.",
    "🎯 En plein dans le mille. Enfin, dans le bouton.",
    "🫵 Ce clic sera retenu contre toi.",
  ],

  // ⏰ Message de bienvenue selon l'heure
  heures: {
    nuit:  ["🌙 Il est tard, t'as rien de mieux à faire ? (Non. Et c'est très bien.)", "🦉 Sondage de nuit : les meilleures décisions se prennent à 2h du mat (faux)."],
    matin: ["☕ Déjà là au réveil ? Respect.", "🥐 Bonjour ! Le croissant d'abord, les vacances ensuite."],
    midi:  ["🍝 Pause dej' productive, j'adore.", "🥪 Tu remplis le sondage en mangeant ? Fais gaffe au clavier."],
    aprem: ["😎 Petite pause au boulot ? On dira rien à ton boss.", "🧉 Session de l'aprèm, parfait pour rêver de plage."],
    soir:  ["🍻 L'heure de l'apéro et du sondage. Combo parfait.", "📺 Mieux que Netflix : le QG des vacances."],
  },

  // 🤫 Mots secrets à taper au clavier (sur ordi) n'importe où sur le site
  secrets: {
    benoit:   { msg: "🐕 Mode Benoit activé : budget 0 €, sourire 100 %.", emojis: ["🐕", "🥲", "🪫", "🍞"] },
    soleil:   { msg: "☀️ Le soleil a été invoqué. Indice 50 obligatoire.", emojis: ["☀️", "🕶️", "🧴", "🌞"] },
    apero:    { msg: "🍹 L'apéro est ouvert. Qui ramène les chips ?", emojis: ["🍹", "🍻", "🥨", "🧀"] },
    vacances: { msg: "🏖️ Tu l'as dit. Maintenant remplis le sondage.", emojis: ["🏖️", "🌴", "✈️", "🩴"] },
    argent:   { msg: "💸 Il pleut des billets (imaginaires, désolé).", emojis: ["💸", "💶", "🤑", "💰"] },
    canard:   { msg: "🦆 COIN COIN. Voilà. C'est tout.", emojis: ["🦆", "🦆", "🦆", "🦆"] },
  },

  // 📋 Quand quelqu'un copie du texte
  copie: [
    "📋 Tu copies quoi là ? C'est pas un contrôle.",
    "🕵️ Copie détectée. Le prof est prévenu.",
    "📋 Ctrl+C repéré. Tu comptes l'envoyer à qui ?",
  ],

  // 🕵️ Clic droit (sur ordi)
  clicDroit: [
    "🕵️ Clic droit ? Tu cherches le code source pour tricher ?",
    "🔍 Y a rien à voir ici, circule.",
    "🧑‍💻 Hacker de niveau débutant détecté.",
  ],

  // 🦶 Petites phrases en bas de page, qui changent toutes les 8 s
  basDePage: [
    "Site certifié 0 % sérieux, 100 % vacances.",
    "Aucun Benoit n'a été maltraité pendant la création de ce site.",
    "Fait avec amour, Red Bull et beaucoup trop de memes.",
    "Toute ressemblance avec des boulets existants est purement volontaire.",
    "Conditions générales : si tu réponds pas, t'es le boulet. Fin.",
    "Ce site ne vend pas tes données. Elles valent rien de toute façon.",
    "Version 2027.0.0-beta-boulet",
    "Si tu lis ça, t'as scrollé trop loin. Remonte remplir le sondage.",
  ],
};

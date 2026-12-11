# 🌴 QG Vacances été 2027

Le site de la bande pour organiser l'été 2027. Le parcours : sondage des dispos → budget → vote des 12 destinations → podium automatique. Il y a aussi un mur de la honte pour ceux qui ne répondent pas.

- **Hébergement** : GitHub Pages (gratuit, rien à faire tourner chez toi)
- **Base de données** : Supabase (offre gratuite), avec mise à jour en temps réel
- **Pour les potes** : un lien à ouvrir, sans compte ni inscription

---

## Mise en place (≈ 15 min, une seule fois)

### 1. Créer la base Supabase
1. Va sur [supabase.com](https://supabase.com), crée un compte, puis **New project**. Choisis la région Europe (Paris ou Francfort) et n'importe quel mot de passe de base.
2. Attends 1 à 2 minutes que le projet démarre.
3. Dans le menu de gauche : **SQL Editor** → **New query**.
4. Colle **tout** le contenu de `supabase-setup.sql`, puis clique sur **Run**.
   → En bas, tu dois voir les 6 prénoms : Clément, Lucas, Max, Paul, Simon, Tibo.

### 2. Récupérer l'adresse et la clé
1. **Project Settings** (roue crantée) → **API Keys**.
2. Copie la **publishable key** (elle commence par `sb_publishable_…`). Si ton projet n'affiche que les anciennes clés, prends la clé `anon`.
3. Copie aussi l'**URL du projet** (`https://xxxx.supabase.co`). Elle est dans **Project Settings → Data API**, ou via le bouton **Connect** en haut.

> ⚠️ Ne copie **jamais** la clé `secret` ou `service_role` dans le site.
> La clé publishable est faite pour être publique : c'est le script SQL qui protège la base.

### 3. Remplir `config.js`
```js
window.QG_CONFIG = {
  SUPABASE_URL: "https://xxxx.supabase.co",
  SUPABASE_KEY: "sb_publishable_xxxxxxxx"
};
```

### 4. Mettre en ligne sur GitHub Pages
1. Sur [github.com](https://github.com) : **New repository**, nommé par exemple `vacances-2027`, en **Public** (GitHub Pages est gratuit pour les dépôts publics).
2. Dans le dépôt : **Add file → Upload files**, puis glisse **tous les fichiers de ce dossier** (`index.html`, `style.css`, `app.js`, `data.js`, `config.js`…) → **Commit changes**.
3. **Settings → Pages** → Source : **Deploy from a branch**, branche `main`, dossier `/ (root)` → **Save**.
4. Une à deux minutes plus tard, le site est en ligne sur `https://TON-PSEUDO.github.io/vacances-2027/`.
5. Envoie ce lien sur le groupe. 🎉

---

## 🎞️ Ajouter tes images / GIF fun
1. Sur GitHub, ouvre le dossier **`gifs`** → **Add file → Upload files** → glisse tes images → **Commit changes**.
2. Ouvre **`fun.js`** → icône ✏️ (Edit) → ajoute une ligne, par ex. `{ ecran: "budget", image: "gifs/argent.gif", texte: "Moi devant mon compte" },` → **Commit changes**.
3. Une minute plus tard, c'est en ligne. La liste des emplacements possibles est expliquée en haut de `fun.js`.

## 🐦 Posts X affichés au hasard
Dans **`fun.js`**, la liste `window.QG_TWEETS` contient des liens de posts X. À chaque validation d'une étape du questionnaire, un post est tiré au hasard et affiché (intégration officielle X : le post reste hébergé chez X). Ajoute ou enlève des liens à la main, et règle la fréquence avec `window.QG_TWEET_CHANCE`.

## Gestion courante

| Je veux… | Comment |
|---|---|
| Voir / corriger les réponses | Supabase → **Table Editor** → `participants` |
| Ajouter un pote | Ajoute son prénom dans la partie 2) de `supabase-setup.sql`, puis relance le script (les réponses existantes sont conservées) |
| Changer une destination, une blague, un prix | Modifie `data.js`, puis renvoie le fichier sur GitHub |
| Remettre un pote à zéro | Table Editor → vide les cases de sa ligne |
| Relancer les boulets | Bouton **📢 Relancer les boulets** sur l'accueil : il ouvre WhatsApp avec un message tout prêt |

## Bon à savoir
- **Pas de mot de passe** : n'importe qui ayant le lien peut répondre à la place d'un autre. Entre potes, ça va. Le site ne permet pas de supprimer un pote, de renommer quelqu'un ou d'en créer un nouveau.
- **Projet Supabase en pause** : un projet gratuit peut être mis en pause s'il ne sert pas pendant un moment. Le site affichera alors « Impossible de joindre la base ». Il suffit de cliquer sur **Restore** dans le tableau de bord Supabase.
- **Les prix sont des estimations à la louche**, relevées en déc. 2026 pour un départ de Lyon en été. Revérifie-les sur Google Flights avant de réserver.
- **Mise à jour automatique** : le site se met à jour tout seul quand quelqu'un répond (temps réel). Il rafraîchit aussi les données toutes les 30 secondes au cas où.

## Contenu du dossier
- `index.html` : la page
- `style.css` : le look
- `app.js` : la logique (questionnaire, mur de la honte, podium, calculs)
- `data.js` : les 12 destinations, les échelles de vote et de budget
- `config.js` : l'adresse et la clé Supabase (**à remplir**)
- `supabase-setup.sql` : le script qui crée la base

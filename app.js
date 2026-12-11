(() => {
  "use strict";
  const { MOIS, MOIS_IDEAL, MOIS_IMPOSSIBLE, RANKS, TIERS, DEST } = window.QG;
  const ND = DEST.length;
  const app = document.getElementById("app");
  const S = { rows: [], loaded: false, error: null, view: "qg", me: null, step: 0, draft: null, open: {} };
  let sb = null, voteTimer = null, pollTimer = null;

  // ---------------------------------------------------------------- utils
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "style") n.style.cssText = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      n.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return n;
  }
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* rien */ } }
  };
  const eur = n => Math.round(n).toLocaleString("fr-FR") + " €";
  let toastTimer;
  function toast(msg, bad) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = "toast"; }, 2600);
  }
  function confetti() {
    const set = ["🌴", "🍹", "✈️", "🎉", "🔥", "🏖️", "🌞"];
    for (let i = 0; i < 40; i++) {
      const c = el("div", { class: "confetti", text: set[i % set.length] });
      c.style.left = Math.random() * 100 + "vw";
      c.style.animationDuration = 2 + Math.random() * 2.5 + "s";
      c.style.animationDelay = Math.random() * .8 + "s";
      document.body.append(c);
      setTimeout(() => c.remove(), 5500);
    }
  }

  // -------------------------------------------------------------- calculs
  const validVote = v => Number.isInteger(v) && v >= 0 && v < RANKS.length;
  function votesOf(r) {
    const o = r && r.votes && typeof r.votes === "object" ? r.votes : {};
    const out = {};
    for (const d of DEST) if (validVote(o[d.id])) out[d.id] = o[d.id];
    return out;
  }
  const nVotes = r => Object.keys(votesOf(r)).length;
  const progress = r => ((r.mois_ideal ? 1 : 0) + (TIERS[r.palier] ? 1 : 0) + nVotes(r) / ND) / 3;
  function shame(r) {
    const p = progress(r);
    if (p >= 1) return { face: "😇", title: "Citoyen modèle (suspect)" };
    if (p === 0) return { face: "🥥", title: "Coco qui lit pas ses messages" };
    if (!r.mois_ideal) return { face: "👻", title: "Fantôme officiel du sondage" };
    if (!TIERS[r.palier]) return { face: "🦆", title: "Fait le canard dès qu'on parle de thune" };
    if (nVotes(r) === 0) return { face: "🐌", title: "Escargot en RTT (0 vote)" };
    return { face: "🐢", title: "A voté à moitié, comme d'hab" };
  }
  function monthStats() {
    return MOIS.map(m => {
      const first = S.rows.filter(r => r.mois_ideal === m || r.mois_ideal === "Peu importe").length;
      const planb = S.rows.filter(r => r.mois_planb === m || r.mois_planb === "Peu importe").length;
      const imp = S.rows.filter(r => r.mois_impossible === m).length;
      return { m, first, planb, imp, score: first * 3 + planb - imp * 5 };
    });
  }
  function winnerMonth() {
    if (!S.rows.some(r => r.mois_ideal)) return { state: "wait" };
    const best = monthStats().reduce((a, b) => (b.score > a.score ? b : a));
    return best.score > 0 ? { state: "ok", m: best.m } : { state: "none" };
  }
  function tripDays() {
    const d = S.rows.map(r => r.duree).filter(Number.isFinite);
    return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : 7;
  }
  const budgets = () => S.rows.filter(r => TIERS[r.palier]).map(r => TIERS[r.palier].amount);
  const cost = d => d.vol + d.jour * tripDays();
  function budgetCheck(d) {
    const b = budgets(), c = cost(d);
    const ok = b.filter(x => x >= c).length;
    let label, cls;
    if (!b.length) { label = "⏳ En attente des budgets"; cls = ""; }
    else if (ok === b.length) { label = "✅ Tout le monde suit"; cls = "green"; }
    else if (ok === 0) { label = "💀 Personne peut payer"; cls = "red"; }
    else { label = `⚠️ ${b.length - ok} pote(s) à la rue`; cls = "gold"; }
    return { ok, n: b.length, c, label, cls };
  }
  function ranking() {
    return DEST.map(d => {
      let score = 0, fire = 0, skull = 0, n = 0;
      for (const r of S.rows) {
        const v = votesOf(r)[d.id];
        if (v === undefined) continue;
        n++; score += RANKS[v].pts; if (v === 0) fire++; if (v === RANKS.length - 1) skull++;
      }
      return { d, score, fire, skull, n };
    }).sort((a, b) => b.score - a.score || b.fire - a.fire || a.skull - b.skull || a.d.id - b.d.id);
  }
  const totalVotes = () => S.rows.reduce((s, r) => s + nVotes(r), 0);
  const meRow = () => S.rows.find(r => r.prenom === S.me) || null;

  // ------------------------------------------------------------- données
  function upsertLocal(row) {
    const i = S.rows.findIndex(r => r.prenom === row.prenom);
    if (i >= 0) S.rows[i] = row; else S.rows.push(row);
    S.rows.sort((a, b) => a.prenom.localeCompare(b.prenom, "fr"));
  }
  async function load() {
    const { data, error } = await sb.from("participants").select("*").order("prenom");
    if (error) { S.error = error.message || String(error); render(); return; }
    S.error = null; S.rows = data || []; S.loaded = true;
    S.rows.sort((a, b) => a.prenom.localeCompare(b.prenom, "fr"));
    render(true);
  }
  async function save(patch) {
    if (!S.me) return false;
    const { data, error } = await sb.from("participants").update(patch).eq("prenom", S.me).select();
    if (error) { toast("Oups, pas enregistré : " + (error.message || "erreur"), true); return false; }
    if (!data || !data.length) { toast("Enregistrement refusé : relance le script SQL dans Supabase", true); return false; }
    upsertLocal(data[0]);
    return true;
  }

  // -------------------------------------------------------------- rendu
  function setView(v) {
    S.view = v;
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.view === v));
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // soft = mise à jour venant des autres : on ne touche pas au formulaire en cours
  function render(soft) {
    if (soft && S.view === "repondre" && S.step > 0) { updateCounter(); return; }
    app.replaceChildren(view());
  }
  function view() {
    if (S.error && !S.loaded) return errorView();
    if (!S.loaded) return el("div", { class: "loading" }, el("div", { class: "spin", text: "🌴" }), el("p", { text: "Chargement du QG…" }));
    switch (S.view) {
      case "repondre": return wizard();
      case "destinations": return destinationsView();
      case "podium": return podiumView();
      default: return qgView();
    }
  }
  function errorView() {
    return el("div", { class: "card center" },
      el("div", { class: "big-emoji", text: "🙈" }),
      el("h2", { text: "Impossible de joindre la base" }),
      el("p", { class: "muted", text: S.error }),
      el("p", { class: "small muted", text: "Vérifie config.js et que le script SQL a bien été lancé dans Supabase. Un projet Supabase gratuit peut aussi être en pause : il suffit de le relancer depuis le tableau de bord." }),
      el("button", { class: "btn", onclick: () => { S.error = null; render(); load(); }, text: "🔄 Réessayer" }));
  }

  // ---------- QG
  function qgView() {
    const missing = S.rows.filter(r => progress(r) < 1);
    const worst = missing.slice().sort((a, b) => progress(a) - progress(b))[0];
    const url = location.href.split("#")[0];
    const msg = missing.length
      ? `🚨 Alerte boulets 🚨\n${missing.map(r => `${shame(r).face} ${r.prenom} – ${shame(r).title}`).join("\n")}\n\nVenez remplir le QG des vacances, bande de fantômes 👉 ${url}`
      : `🎉 Tout le monde a répondu au QG des vacances ! Le podium est là 👉 ${url}`;
    const banner = el("div", { class: "alarm" + (missing.length ? "" : " ok") },
      el("h2", { text: missing.length ? `🚨 Il manque encore ${missing.length} boulet${missing.length > 1 ? "s" : ""} sur ${S.rows.length}` : "🎉 Tout le monde a répondu. Miracle !" }),
      missing.length && worst ? el("div", { class: "boulet", text: `👑 Boulet suprême : ${worst.prenom} ${shame(worst).face} → paye la 1re tournée` }) : null,
      el("p", { text: missing.length ? "Ceux en rouge n'ont pas fini. Allez les relancer sans pitié." : "On peut réserver. Enfin." }),
      el("div", { class: "row", style: "justify-content:center" },
        el("button", { class: "btn navy", onclick: () => setView("repondre"), text: "📝 Je réponds" }),
        el("a", { class: "btn wa", href: "https://wa.me/?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener", text: missing.length ? "📢 Relancer les boulets" : "📢 Prévenir le groupe" })));

    const wall = el("div", { class: "shame-grid" }, S.rows.slice().sort((a, b) => progress(a) - progress(b)).map(r => {
      const p = progress(r), s = shame(r), nv = nVotes(r);
      return el("div", { class: "pote " + (p >= 1 ? "good" : p === 0 ? "zero" : "bad") },
        el("div", { class: "top" }, el("div", { class: "face", text: s.face }),
          el("div", null, el("div", { class: "name", text: r.prenom }), el("div", { class: "small muted", text: Math.round(p * 100) + " % rempli" }))),
        el("div", { class: "titre", text: "🏷️ " + s.title }),
        el("div", { class: "bar" }, el("i", { style: `width:${Math.round(p * 100)}%` })),
        el("div", { class: "checks" },
          el("span", { text: (r.mois_ideal ? "✅" : "❌") + " Dispos" }),
          el("span", { text: (TIERS[r.palier] ? "✅" : "❌") + " Budget" }),
          el("span", { text: (nv === ND ? "✅" : nv ? "🐢" : "❌") + ` Votes ${nv}/${ND}` })));
    }));

    const w = winnerMonth(), top = totalVotes() ? ranking()[0] : null, b = budgets();
    const stats = el("div", { class: "stats" },
      stat("🏆 Mois gagnant", w.state === "ok" ? w.m : w.state === "wait" ? "En attente…" : "Aucun 😭"),
      stat("⏱️ Durée du trip", tripDays() + " jours"),
      stat("🥇 En tête", top ? `${top.d.emoji} ${top.d.name}` : "Pas de vote"),
      stat("📉 Budget du + fauché", b.length ? eur(Math.min(...b)) : "—"));

    const ms = monthStats(), maxS = Math.max(1, ...ms.map(x => Math.max(0, x.score)));
    const months = el("div", { class: "card" },
      el("h3", { text: "📅 Le sondage des mois" }),
      el("p", { class: "small muted", text: "1er choix = 3 pts · plan B = 1 pt · mois impossible = −5 pts" }),
      ms.map(x => el("div", { class: "month-row" + (w.state === "ok" && w.m === x.m ? " win" : "") },
        el("div", { text: (w.state === "ok" && w.m === x.m ? "🏆 " : "") + x.m }),
        el("div", { class: "bar" }, el("i", { style: `width:${Math.max(0, x.score) / maxS * 100}%` })),
        el("div", { text: x.score }))),
      el("h3", { style: "margin-top:16px", text: "🗓️ Les dispos de chacun" }),
      el("ul", { class: "dispo-list" }, S.rows.map(r => el("li", null,
        el("b", { text: r.prenom + " : " }),
        r.mois_ideal ? [el("span", { class: "tag green", text: "❤️ " + r.mois_ideal }),
          r.dates ? el("span", { class: "tag", text: "📆 " + r.dates }) : null,
          r.mois_planb ? el("span", { class: "tag", text: "Plan B : " + r.mois_planb }) : null,
          r.mois_impossible && r.mois_impossible !== "Aucun" ? el("span", { class: "tag red", text: "🚫 " + r.mois_impossible }) : null,
          r.duree ? el("span", { class: "tag", text: "⏱️ " + r.duree + " j" }) : null,
          r.mot ? el("div", { class: "small muted", text: "💬 " + r.mot }) : null]
          : el("span", { class: "tag red", text: "👻 n'a pas répondu" })))));

    return el("div", null, banner,
      el("h2", { class: "section-title", text: "🚨 Le mur de la honte" }), wall,
      el("h2", { class: "section-title", text: "📊 Où on en est" }), stats, el("div", { style: "height:12px" }), months);
  }
  const stat = (k, v) => el("div", { class: "stat" }, el("div", { class: "k", text: k }), el("div", { class: "v", text: v }));

  // ---------- Questionnaire
  const STEPS = ["Qui ?", "Dispos", "Budget", "Votes"];
  function stepsBar() {
    return el("div", { class: "steps" }, STEPS.map((s, i) => el("div", { class: i <= S.step ? "on" : "" }, el("i"), s)));
  }
  function startAs(name) {
    S.me = name; store.set("qg_me", name);
    const r = meRow() || {};
    S.draft = {
      mois_ideal: r.mois_ideal || null, dates: r.dates || "", mois_planb: r.mois_planb || null,
      mois_impossible: r.mois_impossible || null, duree: Number.isFinite(r.duree) ? r.duree : 7,
      mot: r.mot || "", palier: TIERS[r.palier] ? r.palier : null, votes: votesOf(r)
    };
    S.step = 1; render();
  }
  function wizard() {
    if (S.step === 0 || !S.draft) return el("div", { class: "card" }, stepsBar(),
      el("h2", { text: "👋 Salut ! T'es qui ?" }),
      el("p", { class: "muted", text: "Clique sur ton prénom. Pas de triche, on voit tout 👀" }),
      el("div", { class: "who-grid" }, S.rows.map(r => el("button", { class: "who", onclick: () => startAs(r.prenom) },
        shame(r).face + " " + r.prenom, el("small", { text: Math.round(progress(r) * 100) + " % rempli" })))));
    if (S.step === 1) return stepDispos();
    if (S.step === 2) return stepBudget();
    if (S.step === 3) return stepVotes();
    return stepDone();
  }
  function chips(options, get, set, cls) {
    const box = el("div", { class: "chips " + (cls || "") });
    const paint = () => box.querySelectorAll(".chip").forEach(b => b.classList.toggle("on", b.dataset.v === get()));
    options.forEach(o => box.append(el("button", { class: "chip", "data-v": o, type: "button", text: o,
      onclick: () => { set(get() === o ? null : o); paint(); } })));
    paint(); return box;
  }
  function stepDispos() {
    const d = S.draft;
    const out = el("output", { text: d.duree + " jours" });
    const bump = n => { d.duree = Math.min(60, Math.max(1, d.duree + n)); out.textContent = d.duree + " jours"; };
    return el("div", { class: "card" }, stepsBar(),
      el("h2", { text: `📅 Tes dispos, ${S.me}` }),
      el("div", { class: "q", text: "1️⃣ Quel mois tu veux partir ?" }),
      chips(MOIS_IDEAL, () => d.mois_ideal, v => { d.mois_ideal = v; }),
      el("div", { class: "q" }, "2️⃣ Précise tes dates", el("small", { text: "Ex. : « du 3 au 10 », « 2e quinzaine », « n'importe quelle semaine sauf la 1re »" })),
      el("input", { type: "text", maxlength: "80", placeholder: "du 3 au 10", value: d.dates, oninput: e => { d.dates = e.target.value; } }),
      el("div", { class: "q" }, "Plan B", el("small", { text: "Si ton mois idéal ne passe pas" })),
      chips(MOIS_IDEAL, () => d.mois_planb, v => { d.mois_planb = v; }),
      el("div", { class: "q" }, "🚫 Mois IMPOSSIBLE pour toi", el("small", { text: "Taf, partiels, mariage de ta cousine…" })),
      chips(MOIS_IMPOSSIBLE, () => d.mois_impossible, v => { d.mois_impossible = v; }, "danger"),
      el("div", { class: "q", text: "⏱️ Tu veux partir combien de temps ?" }),
      el("div", { class: "stepper" },
        el("button", { type: "button", onclick: () => bump(-1), text: "−" }), out,
        el("button", { type: "button", onclick: () => bump(1), text: "+" })),
      el("div", { class: "q", text: "💬 Un mot pour le groupe (facultatif)" }),
      el("input", { type: "text", maxlength: "140", placeholder: "Je ramène l'enceinte 🔊", value: d.mot, oninput: e => { d.mot = e.target.value; } }),
      el("div", { class: "actions" },
        el("button", { class: "btn ghost", onclick: () => { S.step = 0; render(); }, text: "← Changer de pote" }),
        el("button", { class: "btn", onclick: async e => {
          if (!d.mois_ideal) { toast("Choisis au moins ton mois idéal 😤", true); return; }
          if (d.mois_impossible && d.mois_impossible === d.mois_ideal) { toast("Ton mois idéal est aussi ton mois impossible ? 🤔", true); return; }
          e.target.disabled = true;
          const ok = await save({ mois_ideal: d.mois_ideal, dates: d.dates.trim() || null, mois_planb: d.mois_planb,
            mois_impossible: d.mois_impossible, duree: d.duree, mot: d.mot.trim() || null });
          e.target.disabled = false;
          if (ok) { toast("📅 Dispos enregistrées !"); S.step = 2; render(); window.scrollTo(0, 0); }
        }, text: "Enregistrer et continuer →" })));
  }
  function stepBudget() {
    const d = S.draft;
    const list = el("div", { class: "tiers" });
    const paint = () => list.querySelectorAll(".tier").forEach(b => b.classList.toggle("on", Number(b.dataset.v) === d.palier));
    [5, 4, 3, 2, 1].forEach(k => {
      const t = TIERS[k];
      list.append(el("button", { class: "tier", type: "button", "data-v": String(k), style: `background:${t.color}`,
        onclick: () => { d.palier = k; paint(); } },
        el("div", { class: "ill", text: t.ill }),
        el("div", null, el("b", { text: t.label }),
          el("span", { class: "gauge", text: "█".repeat(k) + "░".repeat(5 - k) + "  " }), el("span", { class: "amt", text: eur(t.amount) }),
          el("div", { class: "vd", text: t.verdict }))));
    });
    paint();
    return el("div", { class: "card" }, stepsBar(),
      el("h2", { text: "💰 Le thermomètre à thune" }),
      el("p", { class: "muted", text: "Ton budget MAX tout compris (vol + sur place). Du mec qui roule sur l'or au mec en chien de thune. Sois honnête, personne ne juge (presque)." }),
      list,
      el("div", { class: "actions" },
        el("button", { class: "btn ghost", onclick: () => { S.step = 1; render(); }, text: "← Retour" }),
        el("button", { class: "btn", onclick: async e => {
          if (!d.palier) { toast("Choisis ton palier, même si ça pique 🐕", true); return; }
          e.target.disabled = true;
          const ok = await save({ palier: d.palier });
          e.target.disabled = false;
          if (ok) { toast(TIERS[d.palier].ill + " Budget enregistré !"); S.step = 3; render(); window.scrollTo(0, 0); }
        }, text: "Enregistrer et continuer →" })));
  }
  function updateCounter() {
    const c = document.getElementById("vote-counter");
    if (c && S.draft) {
      const n = Object.keys(S.draft.votes).length;
      c.textContent = n === ND ? `✅ ${n}/${ND} destinations notées. Champion !` : `🗳️ ${n}/${ND} destinations notées`;
    }
  }
  function queueVoteSave() {
    clearTimeout(voteTimer);
    voteTimer = setTimeout(() => { save({ votes: { ...S.draft.votes } }); }, 700);
  }
  function destDetails(d) {
    const bc = budgetCheck(d);
    return el("div", null,
      el("dl", { class: "kv" },
        el("dt", { text: "🗣️ Langues" }), el("dd", { text: d.langs }),
        el("dt", { text: "🌡️ Météo été" }), el("dd", { text: d.meteo })),
      el("div", { class: "joke" }, el("b", { text: "🤣 La blague" }), d.joke),
      el("div", { class: "fact" }, el("b", { text: "🤓 Le fun fact" }), d.fact),
      el("b", { text: "🎒 À faire là-bas" }),
      el("ul", { class: "acts" }, d.acts.map(a => el("li", { text: a }))),
      el("div", { class: "cost" },
        el("div", { text: `✈️ Vol A/R ~${eur(d.vol)} + 🍜 ~${eur(d.jour)}/jour × ${tripDays()} jours` }),
        el("div", { class: "total", text: "≈ " + eur(bc.c) + " / pers." }),
        el("span", { class: "tag " + bc.cls, text: bc.label }),
        bc.n ? el("span", { class: "tag", text: `👛 ${bc.ok}/${bc.n} potes peuvent suivre` }) : null));
  }
  function stepVotes() {
    const d = S.draft;
    const legend = el("p", { class: "small muted" }, "Barème : ", RANKS.map(r => `${r.emoji} ${r.pts > 0 ? "+" : ""}${r.pts}`).join(" · "), ". Re-clique pour enlever une note.");
    const cards = DEST.map(dest => {
      const card = el("div", { class: "vote-card" });
      const grid = el("div", { class: "ranks" });
      const paint = () => {
        const v = d.votes[dest.id];
        card.classList.toggle("done", v !== undefined);
        grid.querySelectorAll(".rank").forEach((b, i) => {
          const on = v === i;
          b.style.background = on ? RANKS[i].color : "#fff";
          b.style.color = on ? RANKS[i].fg : "";
          b.style.borderColor = on ? RANKS[i].color : "";
        });
      };
      RANKS.forEach((rk, i) => grid.append(el("button", { class: "rank", type: "button",
        onclick: () => { if (d.votes[dest.id] === i) delete d.votes[dest.id]; else d.votes[dest.id] = i; paint(); updateCounter(); queueVoteSave(); } },
        el("span", { class: "e", text: rk.emoji }), el("span", { text: rk.label }), el("span", { class: "p", text: (rk.pts > 0 ? "+" : "") + rk.pts }))));
      const details = el("div", { style: "display:none;margin-top:10px" }, destDetails(dest));
      const toggle = el("button", { class: "linkish", type: "button", text: "▾ Voir la fiche (blague, fun fact, activités, prix)",
        onclick: () => { const open = details.style.display === "none"; details.style.display = open ? "block" : "none"; toggle.textContent = open ? "▴ Masquer la fiche" : "▾ Voir la fiche (blague, fun fact, activités, prix)"; } });
      card.append(
        el("div", { class: "vote-head" }, el("div", { class: "em", text: dest.emoji }),
          el("div", { class: "grow" }, el("h3", { text: dest.name }), el("div", { class: "small muted", text: `${dest.sub} · ${dest.zone} · ≈ ${eur(cost(dest))}` }))),
        toggle, details, grid);
      paint();
      return card;
    });
    const node = el("div", null,
      el("div", { class: "card" }, stepsBar(),
        el("h2", { text: "🎯 Le grand vote" }),
        el("p", { class: "muted", text: "Note chaque destination. Tes votes s'enregistrent tout seuls à chaque clic." }), legend),
      el("div", { class: "counter", id: "vote-counter" }),
      cards,
      el("div", { class: "actions" },
        el("button", { class: "btn ghost", onclick: () => { S.step = 2; render(); }, text: "← Retour" }),
        el("button", { class: "btn sea", onclick: async e => {
          clearTimeout(voteTimer);
          e.target.disabled = true;
          const ok = await save({ votes: { ...d.votes } });
          e.target.disabled = false;
          if (ok) { S.step = 4; render(); window.scrollTo(0, 0); confetti(); }
        }, text: "Terminer 🎉" })));
    setTimeout(updateCounter, 0);
    return node;
  }
  function stepDone() {
    const r = meRow() || {}, s = shame(r), p = progress(r);
    return el("div", { class: "card center" },
      el("div", { class: "big-emoji", text: p >= 1 ? "😇" : s.face }),
      el("h2", { text: p >= 1 ? `Bravo ${S.me}, t'es un citoyen modèle !` : `Merci ${S.me}… mais t'as pas tout rempli` }),
      el("p", { class: "muted", text: p >= 1 ? "Tu sors officiellement du mur de la honte. Va relancer les autres maintenant." : `Ton titre actuel : ${s.title}. Il te manque des votes ou des infos.` }),
      el("div", { class: "actions" },
        el("button", { class: "btn ghost", onclick: () => startAs(S.me), text: "✏️ Modifier mes réponses" }),
        el("button", { class: "btn", onclick: () => setView("podium"), text: "🏆 Voir le podium" }),
        el("button", { class: "btn navy", onclick: () => setView("qg"), text: "🚨 Mur de la honte" })));
  }

  // ---------- Destinations
  function destinationsView() {
    return el("div", null,
      el("h2", { class: "section-title", text: "🌍 Les 12 destinations" }),
      el("p", { class: "muted", text: `Coût calculé pour ${tripDays()} jours (la durée moyenne voulue par la bande).` }),
      DEST.map(d => {
        const votes = S.rows.filter(r => votesOf(r)[d.id] !== undefined);
        return el("div", { class: "card dest" },
          el("div", { class: "dest-head" }, el("div", { class: "em", text: d.emoji }),
            el("div", null, el("h3", { text: d.name }), el("div", { class: "sub", text: `${d.sub} · ${d.zone}` }))),
          el("div", { class: "dest-body" }, destDetails(d),
            votes.length ? el("div", { class: "who-votes" }, votes.map(r => {
              const rk = RANKS[votesOf(r)[d.id]];
              return el("span", { title: rk.label, text: `${r.prenom} ${rk.emoji}` });
            })) : el("p", { class: "small muted", text: "Personne n'a encore noté cette destination." })));
      }),
      el("p", { class: "note", text: "ℹ️ Prix estimés à la louche (relevés en déc. 2026) pour un départ en été depuis Lyon : vol A/R en éco + logement partagé, bouffe et 1-2 activités par jour. À revérifier sur Google Flights / Skyscanner avant de réserver." }));
  }

  // ---------- Podium
  function podiumView() {
    const nv = totalVotes();
    if (!nv) return el("div", { class: "card center" }, el("div", { class: "big-emoji", text: "🦗" }),
      el("h2", { text: "Aucun vote pour l'instant…" }),
      el("p", { class: "muted", text: "Allez voter, bande de fantômes." }),
      el("button", { class: "btn", onclick: () => setView("repondre"), text: "🎯 Voter" }));
    const rk = ranking();
    const MED = ["🥇", "🥈", "🥉", "🏅", "🏅", "😐", "😐", "😐", "🫠", "🫠", "🗑️", "🗑️"];
    const stepEl = (x, cls, n) => el("div", { class: "step " + cls },
      el("div", { class: "em", text: x.d.emoji }), el("div", { class: "nm", text: x.d.name }),
      el("div", { class: "pts", text: x.score + " pts" }), el("div", { class: "block", text: n }));
    return el("div", null,
      el("h2", { class: "section-title", text: "🏆 Le podium de la bande" }),
      el("p", { class: "muted", text: `${nv} votes reçus sur ${S.rows.length * ND} possibles. Égalité départagée par le nombre de 🔥 puis le moins de 💀.` }),
      el("div", { class: "card" }, el("div", { class: "podium" }, stepEl(rk[1], "p2", 2), stepEl(rk[0], "p1", 1), stepEl(rk[2], "p3", 3))),
      el("ol", { class: "rank-list" }, rk.map((x, i) => {
        const bc = budgetCheck(x.d);
        return el("li", null,
          el("div", { class: "med", text: MED[i] }),
          el("div", null, el("b", { text: `${i + 1}. ${x.d.name} ${x.d.emoji}` }),
            el("div", { class: "small muted", text: `🔥 ${x.fire} · 💀 ${x.skull} · ${x.n} vote(s) · ≈ ${eur(bc.c)}/pers.` }),
            el("span", { class: "tag " + bc.cls, text: bc.label })),
          el("div", { class: "sc", text: x.score }, el("small", { text: "pts" })));
      })));
  }

  // ---------- Écran de configuration
  function setupView(reason) {
    return el("div", { class: "card setup" },
      el("div", { class: "big-emoji", text: "🛠️" }),
      el("h2", { class: "center", text: "Le QG n'est pas encore branché" }),
      el("p", { class: "center muted", text: reason }),
      el("ol", null,
        el("li", null, "Crée un projet gratuit sur supabase.com."),
        el("li", null, "Dans SQL Editor, colle et lance ", el("code", { text: "supabase-setup.sql" }), "."),
        el("li", null, "Dans Project Settings → API Keys, copie l'URL du projet et la clé publishable dans ", el("code", { text: "config.js" }), "."),
        el("li", null, "Pousse sur GitHub et active GitHub Pages. C'est tout !")));
  }

  // -------------------------------------------------------------- démarrage
  document.querySelectorAll("#tabs button").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
  const hashView = (location.hash || "").slice(1);
  if (["qg", "repondre", "destinations", "podium"].includes(hashView)) S.view = hashView;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.view === S.view));
  S.me = store.get("qg_me");

  const cfg = window.QG_CONFIG || {};
  if (!window.supabase || !window.supabase.createClient) {
    app.replaceChildren(setupView("La librairie Supabase n'a pas pu se charger (connexion internet ?)."));
    return;
  }
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_KEY || /TON-PROJET|COLLE_TA_CLE/.test(cfg.SUPABASE_URL + cfg.SUPABASE_KEY)) {
    app.replaceChildren(setupView("Il manque l'adresse et la clé Supabase dans config.js."));
    return;
  }
  sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
  render();
  const slow = setTimeout(() => { if (!S.loaded) { S.error = "La base met trop de temps à répondre."; render(); } }, 10000);
  load().then(() => clearTimeout(slow));
  try {
    sb.channel("participants-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "participants" }, payload => {
        if (payload.new && payload.new.prenom) { upsertLocal(payload.new); render(true); }
      })
      .subscribe();
  } catch (e) { /* le rafraîchissement régulier prend le relais */ }
  pollTimer = setInterval(() => { if (!document.hidden) load(); }, 30000);
})();

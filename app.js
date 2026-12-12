(() => {
  "use strict";
  const QG = window.QG;
  const { MOIS, MOIS_IMPOSSIBLE, RANKS, TIERS, DEST, ROLES, DUREES, REACT_MOIS, REACT_VOTE, TAGLINES, LOADING, TOMATO, VETO } = QG;
  const ND = DEST.length;
  const app = document.getElementById("app");
  const S = { rows: [], loaded: false, error: null, view: "qg", me: null, i: 0, draft: null, factIdx: 0 };
  let sb = null;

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
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let toastTimer;
  function toast(msg, bad) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = "toast"; }, 2600);
  }
  function confetti(set) {
    set = set || ["🌴", "🍹", "✈️", "🎉", "🔥", "🏖️", "🌞"];
    for (let i = 0; i < 40; i++) {
      const c = el("div", { class: "confetti", text: set[i % set.length] });
      c.style.left = Math.random() * 100 + "vw";
      c.style.animationDuration = 2 + Math.random() * 2.5 + "s";
      c.style.animationDelay = Math.random() * .8 + "s";
      document.body.append(c);
      setTimeout(() => c.remove(), 5500);
    }
  }

  // ------------------------------------------------------- bruitages goofy
  const SFX = (() => {
    let ctx = null, muted = store.get("qg_mute") === "1";
    const ac = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; } catch (e) { return null; } };
    function tone(type, f0, f1, dur, vol, delay) {
      const c = ac(); if (!c || muted) return;
      const t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(vol || .15, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    }
    function noise(dur, vol) {
      const c = ac(); if (!c || muted) return;
      const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "lowpass"; f.frequency.value = 900; g.gain.value = vol || .4;
      s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start();
    }
    return {
      get muted() { return muted; },
      toggle() { muted = !muted; store.set("qg_mute", muted ? "1" : null); return muted; },
      boing() { const p = 1 + Math.random() * .4; tone("sine", 180 * p, 620 * p, .12, .12); tone("sine", 620 * p, 260 * p, .18, .1, .1); },
      pop() { tone("triangle", 500, 1200, .08, .12); },
      tada() { [523, 659, 784, 1046].forEach((f, i) => tone("square", f, f, .18, .06, i * .09)); },
      sad() { [392, 370, 349].forEach((f, i) => tone("sawtooth", f, f * .98, .35, .07, i * .38)); tone("sawtooth", 330, 250, .9, .07, 1.14); },
      ding() { tone("triangle", 1320, 1300, 1.2, .14); tone("sine", 2640, 2600, .8, .05); },
      splat() { noise(.25, .5); tone("sine", 160, 60, .2, .2); },
      honk() { tone("square", 260, 230, .22, .08); tone("square", 330, 300, .22, .06); }
    };
  })();
  document.addEventListener("click", e => {
    if (e.target.closest(".chip, .month-btn, .week, .role, .who, .tier")) SFX.boing();
    else if (e.target.closest(".btn, .linkish")) SFX.pop();
  }, true);

  // --------------------------------------------- images fun (dossier gifs/)
  const FUN = (Array.isArray(window.QG_FUN) ? window.QG_FUN : []).filter(f => f && typeof f.image === "string" && typeof f.ecran === "string" && (/^gifs\//.test(f.image) || /^https:\/\//.test(f.image)));
  const funFor = k => FUN.filter(f => f.ecran === k);
  const isVideo = s => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(s);
  // Vidéo en lecture auto : on tente AVEC le son (ça marche juste après un clic), sinon en muet + bouton 🔊
  function media(src, alt, onerr, big) {
    if (!isVideo(src)) return el("img", { src, alt: alt || "", loading: big ? null : "lazy", onerror: onerr });
    const v = el("video", { src, playsinline: true, loop: true, preload: "auto", class: big ? "big" : null, onerror: onerr });
    v.muted = true; v.autoplay = true;
    const btn = el("button", { class: "unmute", type: "button", text: "🔊 Son", onclick: e => { e.stopPropagation(); v.muted = !v.muted; v.play().catch(() => {}); btn.textContent = v.muted ? "🔊 Son" : "🔇 Couper"; } });
    const wrap = el("div", { class: "vid-wrap" + (big ? " big" : "") }, v, btn);
    const start = () => { v.muted = store.get("qg_mute") === "1"; const p = v.play(); if (p) p.then(() => { btn.textContent = v.muted ? "🔊 Son" : "🔇 Couper"; }).catch(() => { v.muted = true; btn.textContent = "🔊 Son"; v.play().catch(() => {}); }); };
    v.addEventListener("loadeddata", start, { once: true });
    // stoppe la vidéo quand elle sort de la page
    new MutationObserver((_, o) => { if (!wrap.isConnected) { v.pause(); o.disconnect(); } }).observe(document.body, { childList: true, subtree: true });
    return wrap;
  }
  function funBlock(k, randomPool) {
    let list = funFor(k);
    if (!list.length && randomPool && Math.random() < 1 / 3) { const h = funFor("hasard"); if (h.length) list = [pick(h)]; }
    if (!list.length) return null;
    return el("div", { class: "fun-imgs" }, list.map(f => el("figure", { class: "fun-img pop" },
      media(f.image, f.texte, e => { e.target.closest("figure")?.remove(); }),
      f.texte ? el("figcaption", { text: f.texte }) : null)));
  }
  function funPop(k) {
    const l = funFor(k); if (!l.length) return;
    const f = pick(l);
    const vid = isVideo(f.image);
    const p = el("div", { class: "fun-pop" + (vid ? " has-vid" : ""), onclick: e => { if (!e.target.closest(".unmute")) p.remove(); } }, el("figure", { class: "fun-img pop" },
      media(f.image, f.texte, () => p.remove(), true), f.texte ? el("figcaption", { text: f.texte }) : null, vid ? el("div", { class: "small", text: "(touche pour fermer)" }) : null));
    document.body.append(p); setTimeout(() => p.remove(), vid ? 12000 : 3200);
  }

  // ------------------------------------------- posts X au hasard (fun.js)
  const TWEETS = (Array.isArray(window.QG_TWEETS) ? window.QG_TWEETS : [])
    .map(u => { u = String(u || "").trim();
      if (/^gifs\//.test(u) && isVideo(u)) return { video: u };
      const m = /^https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/(\d{5,25})/.exec(u); return m ? { url: m[0], id: m[1] } : null; }).filter(Boolean);
  const TWEET_CHANCE = typeof window.QG_TWEET_CHANCE === "number" ? window.QG_TWEET_CHANCE : 1;
  let twttrPromise = null, lastTweet = null;
  function loadTwttr() {
    if (twttrPromise) return twttrPromise;
    twttrPromise = new Promise(res => {
      if (window.twttr && window.twttr.widgets) return res(window.twttr);
      const s = document.createElement("script"); s.src = "https://platform.twitter.com/widgets.js"; s.async = true; s.charset = "utf-8";
      s.onload = () => { const t0 = Date.now(); (function wait() { if (window.twttr && window.twttr.widgets) res(window.twttr); else if (Date.now() - t0 > 6000) res(null); else setTimeout(wait, 100); })(); };
      s.onerror = () => res(null);
      document.head.append(s);
    });
    return twttrPromise;
  }
  // Récompense après validation : au hasard entre un post X et une image du dossier gifs (pile ou face)
  const PICS = (() => { const seen = new Set(); return FUN.filter(f => !seen.has(f.image) && seen.add(f.image)).map(f => ({ pic: f.image, texte: f.texte })); })();
  const SEEN = new Set();
  function showTweet() {
    if ((!TWEETS.length && !PICS.length) || Math.random() >= TWEET_CHANCE) return Promise.resolve();
    // Pas de doublon pendant un questionnaire : ce qui est déjà sorti est mis de côté (remis à zéro au début du questionnaire)
    let pics = PICS.filter(x => !SEEN.has(x)), tws = TWEETS.filter(x => !SEEN.has(x));
    if (!pics.length && !tws.length) { SEEN.clear(); pics = PICS.slice(); tws = TWEETS.slice(); }
    const usePic = pics.length && (!tws.length || Math.random() < 0.5);
    const t = pick(usePic ? pics : tws); SEEN.add(t);
    return new Promise(res => {
      const lost = () => box.replaceChildren(el("p", { class: "center muted", text: "😵 Image introuvable" }));
      const box = el("div", { class: "tweet-box" }, t.pic ? el("figure", { class: "fun-img reward" }, media(t.pic, t.texte, lost, true), t.texte ? el("figcaption", { text: t.texte }) : null)
        : t.video ? media(t.video, "", () => box.replaceChildren(el("p", { class: "center muted", text: "😵 Vidéo introuvable" })), true) : el("div", { class: "small muted", text: "🐦 Chargement du post…" }));
      const close = () => { ov.remove(); res(); };
      const ov = el("div", { class: "overlay", onclick: e => { if (e.target === ov) close(); } },
        el("div", { class: "modal tweet-modal pop" },
          el("h2", { class: "q-title", text: pick(["📨 Réponse envoyée ! Petite pause culturelle :", "✅ Enregistré. Récompense :", "🎁 Bravo, t'as gagné un post :", "📡 Transmission reçue. Le QG te dit :"]) }),
          t.url ? el("div", { class: "play-hint", text: "▶️ CLIQUE SUR PLAY ▶️" }) : null,
          box,
          t.url ? el("p", { class: "center small" }, el("a", { href: t.url, target: "_blank", rel: "noopener", text: "Ouvrir sur X ↗" })) : null,
          el("div", { class: "actions" }, el("button", { class: "btn", onclick: close, text: "Continuer →" }))));
      document.body.append(ov);
      const esc = e => { if (e.key === "Escape" && ov.isConnected) { document.removeEventListener("keydown", esc); close(); } };
      document.addEventListener("keydown", esc);
      if (t.video || t.pic) return;
      loadTwttr().then(tw => {
        const fallback = () => (ov.querySelector(".play-hint")?.remove(), box.replaceChildren(el("p", { class: "center" }, el("a", { href: t.url, target: "_blank", rel: "noopener", class: "btn sea", text: "👀 Voir le post sur X" }))));
        if (!tw) return fallback();
        const holder = el("div"); box.replaceChildren(holder);
        let done = false;
        const check = () => { if (done) return; done = true; const fr = holder.querySelector("iframe"); if (!fr || fr.offsetHeight < 60) fallback(); };
        setTimeout(check, 8000);
        tw.widgets.createTweet(t.id, holder, { lang: "fr", dnt: true, align: "center", conversation: "none", width: 550 })
          .then(node => { if (!node) { done = true; fallback(); } else setTimeout(check, 2500); }).catch(() => { done = true; fallback(); });
      });
    });
  }

  // ------------------------------------------------- calendrier réel 2027
  // Semaines du samedi au samedi, de juin à septembre 2027.
  const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const day = (m, d) => Date.UTC(2027, m - 1, d);
  const ECOLE_DEBUT = day(7, 3), RENTREE = day(9, 2), QUATORZE = day(7, 14), QUINZE = day(8, 15);
  const WEEKS = (() => {
    const out = [];
    for (let t = day(6, 5); new Date(t).getUTCMonth() <= 8; t += 7 * 864e5) {
      const s = new Date(t), e = new Date(t + 7 * 864e5);
      const id = s.toISOString().slice(0, 10);
      const sameMonth = s.getUTCMonth() === e.getUTCMonth();
      const label = `Sam. ${s.getUTCDate()}${sameMonth ? "" : " " + MOIS_COURT[s.getUTCMonth()]} → sam. ${e.getUTCDate()} ${MOIS_COURT[e.getUTCMonth()]}`;
      const tags = [];
      const has = x => t <= x && x < t + 7 * 864e5;
      if (t < ECOLE_DEBUT) tags.push(["💰 Avant les vacances scolaires", "green"]);
      if (t === ECOLE_DEBUT) tags.push(["🏖️ Début des vacances scolaires", ""]);
      if (has(QUATORZE)) tags.push(["🎆 14 juillet (mercredi)", "gold"]);
      if (has(QUINZE)) tags.push(["🙏 15 août (dimanche)", "gold"]);
      if (t > ECOLE_DEBUT && t <= day(8, 14)) tags.push(["🔥 Haute saison, prix ++", "red"]);
      if (has(RENTREE)) tags.push(["🎒 Rentrée scolaire le jeudi 2 sept.", ""]);
      if (t >= day(9, 4)) tags.push(["💰 Basse saison", "green"]);
      out.push({ id, t, month: MOIS[s.getUTCMonth() - 5], label, tags });
    }
    return out;
  })();
  const weekById = id => WEEKS.find(w => w.id === id);
  const DEPART = day(7, 3);

  // -------------------------------------------------------------- calculs
  const arr = v => (Array.isArray(v) ? v : []);
  const validVote = v => Number.isInteger(v) && v >= 0 && v < RANKS.length;
  function votesOf(r) {
    const o = r && r.votes && typeof r.votes === "object" ? r.votes : {};
    const out = {};
    for (const d of DEST) if (validVote(o[d.id])) out[d.id] = o[d.id];
    return out;
  }
  const nVotes = r => Object.keys(votesOf(r)).length;
  const ordre = r => arr(r.mois_ordre).filter(m => MOIS.includes(m));
  const impossibles = r => arr(r.mois_impossibles).filter(m => MOIS.includes(m));
  const semaines = r => arr(r.semaines).filter(weekById);
  const hasDispos = r => ordre(r).length > 0 && semaines(r).length > 0;
  const progress = r => ((hasDispos(r) ? 1 : ordre(r).length ? .5 : 0) + (TIERS[r.palier] ? 1 : 0) + nVotes(r) / ND) / 3;
  function shame(r) {
    const p = progress(r);
    if (p >= 1) return { face: "😇", title: "Citoyen modèle (suspect)" };
    if (p === 0) return { face: "🥥", title: "Coco qui lit pas ses messages" };
    if (!ordre(r).length) return { face: "👻", title: "Fantôme officiel du sondage" };
    if (!semaines(r).length) return { face: "📅", title: "A choisi un mois mais pas de semaine, génie" };
    if (!TIERS[r.palier]) return { face: "🦆", title: "Fait le canard dès qu'on parle de thune" };
    if (nVotes(r) === 0) return { face: "🐌", title: "Escargot en RTT (0 vote)" };
    return { face: "🐢", title: "A voté à moitié, comme d'hab" };
  }
  function monthStats() {
    return MOIS.map(m => {
      let score = 0, n1 = 0, imp = 0;
      for (const r of S.rows) {
        const o = ordre(r), p = o.indexOf(m);
        if (p >= 0) score += Math.max(1, 4 - p);
        if (p === 0) n1++;
        if (impossibles(r).includes(m)) { score -= 6; imp++; }
      }
      return { m, score, n1, imp };
    });
  }
  function winnerMonth() {
    if (!S.rows.some(r => ordre(r).length)) return { state: "wait" };
    const best = monthStats().reduce((a, b) => (b.score > a.score ? b : a));
    return best.score > 0 ? { state: "ok", m: best.m } : { state: "none" };
  }
  function bestWeeks() {
    return WEEKS.map(w => {
      const who = S.rows.filter(r => semaines(r).includes(w.id) && !impossibles(r).includes(w.month));
      return { w, who };
    }).filter(x => x.who.length).sort((a, b) => b.who.length - a.who.length || a.w.t - b.w.t);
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
  // 🧪 Profil "Test" : pour essayer le site sans rien écrire dans la base (réponses gardées en mémoire, effacées au rechargement)
  const TEST = "Test";
  const isTest = () => S.me === TEST;
  S.testRow = { prenom: TEST };
  const meRow = () => (isTest() ? S.testRow : S.rows.find(r => r.prenom === S.me) || null);
  const setMeLocal = row => { if (isTest()) S.testRow = Object.assign({}, row, { prenom: TEST }); else upsertLocal(row); };
  const dureeLabel = n => DUREES.find(x => n <= x.max).t;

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
    if (isTest()) { S.testRow = Object.assign({}, S.testRow, patch, { prenom: TEST }); return true; }
    const { data, error } = await sb.from("participants").update(patch).eq("prenom", S.me).select();
    if (error) { toast("Oups, pas enregistré : " + (error.message || "erreur"), true); return false; }
    if (!data || !data.length) { toast("Enregistrement refusé par la base", true); return false; }
    upsertLocal(data[0]);
    return true;
  }

  // -------------------------------------------------------------- rendu
  function setView(v) {
    S.view = v;
    document.body.classList.toggle("compact", v === "repondre");
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.view === v));
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // soft = mise à jour venant des autres : on ne touche pas au questionnaire en cours
  function render(soft) {
    if (soft && S.view === "repondre" && S.draft) return;
    app.replaceChildren(view());
  }
  function view() {
    if (S.error && !S.loaded) return errorView();
    if (!S.loaded) return el("div", { class: "loading" }, el("div", { class: "spin", text: "🌴" }), el("p", { text: pick(LOADING) }));
    switch (S.view) {
      case "repondre": return wizard();
      case "destinations": return destinationsView();
      case "podium": return podiumView();
      case "programme": return programmeView();
      case "verdict": return verdictView();
      default: return qgView();
    }
  }
  function errorView() {
    return el("div", { class: "card center" },
      el("div", { class: "big-emoji", text: "🙈" }),
      el("h2", { text: "Impossible de joindre la base" }),
      el("p", { class: "muted", text: S.error }),
      el("p", { class: "small muted", text: "Un projet Supabase gratuit peut être en pause : il suffit de le relancer depuis le tableau de bord Supabase." }),
      el("button", { class: "btn", onclick: () => { S.error = null; render(); load(); }, text: "🔄 Réessayer" }));
  }

  // ======================================================================
  // QG
  // ======================================================================
  function qgView() {
    const missing = S.rows.filter(r => progress(r) < 1);
    const worst = missing.slice().sort((a, b) => progress(a) - progress(b))[0];
    const url = location.href.split("#")[0];
    const msg = missing.length
      ? `🚨 Alerte boulets 🚨\n${missing.map(r => `${shame(r).face} ${r.prenom} – ${shame(r).title}`).join("\n")}\n\nVenez remplir le QG des vacances, bande de fantômes 👉 ${url}`
      : `🎉 Tout le monde a répondu au QG des vacances ! Le podium est là 👉 ${url}`;
    const jours = Math.max(0, Math.ceil((DEPART - Date.now()) / 864e5));

    const countdown = el("div", { class: "countdown" },
      el("div", { class: "cd-num", text: "J-" + jours }),
      el("div", null, el("b", { text: "avant le début des vacances d'été 2027" }), el("div", { class: "small", text: "Samedi 3 juillet 2027. Pour une fois, soyez à l'heure." })));

    const banner = el("div", { class: "alarm" + (missing.length ? "" : " ok") },
      el("h2", { text: missing.length ? `🚨 Il manque encore ${missing.length} boulet${missing.length > 1 ? "s" : ""} sur ${S.rows.length}` : "🎉 Tout le monde a répondu. Miracle !" }),
      missing.length && worst ? el("div", { class: "boulet", text: `👑 Boulet suprême : ${worst.prenom} ${shame(worst).face} → paye la 1re tournée` }) : null,
      el("div", { class: "row", style: "justify-content:center;margin-top:6px" },
        missing.length ? el("button", { class: "btn navy", onclick: () => setView("repondre"), text: "📝 Je réponds" }) : el("button", { class: "btn navy", onclick: () => setView("verdict"), text: "🏁 Voir le verdict" }),
        el("a", { class: "btn wa", href: "https://wa.me/?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener", text: missing.length ? "📢 Relancer les boulets" : "📢 Prévenir le groupe" })));

    const wall = el("div", { class: "shame-grid" }, S.rows.slice().sort((a, b) => progress(a) - progress(b)).map(r => {
      const p = progress(r), s = shame(r), nv = nVotes(r);
      const role = r.role ? ROLES.find(x => x.t === r.role) : null;
      return el("div", { class: "pote " + (p >= 1 ? "good" : p === 0 ? "zero" : "bad") },
        el("div", { class: "top" }, el("div", { class: "face", text: s.face }),
          el("div", null, el("div", { class: "name", text: r.prenom }),
            el("div", { class: "small muted", text: role ? `${role.e} ${role.t}` : Math.round(p * 100) + " % rempli" }))),
        el("div", { class: "titre", text: "🏷️ " + s.title }),
        p < 1 ? el("div", { class: "shame-actions" },
          el("button", { class: "tomato-btn", type: "button", title: "Lancer une tomate", onclick: e => throwTomato(e.currentTarget.closest(".pote"), r.prenom), text: "🍅 Tomate" }),
          el("button", { class: "tomato-btn", type: "button", title: "Cloche de la honte", onclick: e => { SFX.ding(); const c = e.currentTarget.closest(".pote"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); toast(`🔔 HONTE ! HONTE ! HONTE ! (${r.prenom})`); }, text: "🔔 Honte" })) : null,
        el("div", { class: "bar" }, el("i", { style: `width:${Math.round(p * 100)}%` })),
        el("div", { class: "checks" },
          el("span", { text: (hasDispos(r) ? "✅" : ordre(r).length ? "🕐" : "❌") + " Dispos" }),
          el("span", { text: (TIERS[r.palier] ? "✅" : "❌") + " Budget" }),
          el("span", { text: (nv === ND ? "✅" : nv ? "🐢" : "❌") + ` Votes ${nv}/${ND}` })));
    }));

    // Meilleures semaines
    const bw = bestWeeks().slice(0, 5);
    const weeksCard = el("div", { class: "card" },
      el("h3", { text: "📆 Les meilleures semaines (vrai calendrier 2027)" }),
      bw.length ? el("ol", { class: "best-weeks" }, bw.map((x, k) => el("li", null,
        el("div", { class: "bw-head" }, el("b", { text: `${["🥇", "🥈", "🥉", "4.", "5."][k]} ${x.w.label}` }),
          el("span", { class: "tag " + (x.who.length === S.rows.length ? "green" : ""), text: `${x.who.length}/${S.rows.length} dispo` })),
        el("div", { class: "small muted", text: x.who.map(r => r.prenom).join(", ") }),
        el("div", null, x.w.tags.map(([t, c]) => el("span", { class: "tag " + c, text: t }))))))
        : el("p", { class: "muted", text: "Personne n'a encore coché de semaine. 🦗" }));

    const w = winnerMonth(), top = totalVotes() ? ranking()[0] : null, b = budgets();
    const stats = el("div", { class: "stats" },
      stat("🏆 Mois gagnant", w.state === "ok" ? w.m : w.state === "wait" ? "En attente…" : "Aucun 😭"),
      stat("⏱️ Durée du trip", tripDays() + " jours"),
      stat("🥇 En tête", top ? `${top.d.emoji} ${top.d.name}` : "Pas de vote"),
      stat("📉 Budget du + fauché", b.length ? eur(Math.min(...b)) : "—"));

    const ms = monthStats(), maxS = Math.max(1, ...ms.map(x => Math.max(0, x.score)));
    const months = el("div", { class: "card" },
      el("h3", { text: "🗓️ Le classement des mois" }),
      el("p", { class: "small muted", text: "Choix n°1 = 4 pts · n°2 = 3 · n°3 = 2 · n°4 = 1 · mois impossible = −6 (veto)" }),
      ms.map(x => el("div", { class: "month-row" + (w.state === "ok" && w.m === x.m ? " win" : "") },
        el("div", { text: (w.state === "ok" && w.m === x.m ? "🏆 " : "") + x.m }),
        el("div", { class: "bar" }, el("i", { style: `width:${Math.max(0, x.score) / maxS * 100}%` })),
        el("div", { text: x.score }))),
      el("h3", { style: "margin-top:16px", text: "👥 Les dispos de chacun" }),
      el("ul", { class: "dispo-list" }, S.rows.map(r => {
        const o = ordre(r), im = impossibles(r), se = semaines(r);
        return el("li", null, el("b", { text: r.prenom + " : " }),
          o.length ? [o.map((m, k) => el("span", { class: "tag " + (k === 0 ? "green" : ""), text: `${k + 1}. ${m}` })),
            im.map(m => el("span", { class: "tag red", text: "🚫 " + m })),
            el("span", { class: "tag", text: se.length ? `📆 ${se.length} semaine${se.length > 1 ? "s" : ""}` : "📆 semaines à choisir" }),
            r.duree ? el("span", { class: "tag", text: "⏱️ " + r.duree + " j" }) : null,
            r.mot ? el("div", { class: "small muted", text: "💬 " + r.mot }) : null]
            : el("span", { class: "tag red", text: "👻 n'a pas répondu" }));
      })));

    // Le saviez-vous
    const d = DEST[S.factIdx % ND];
    const fact = el("div", { class: "card fact-card" },
      el("div", { class: "row" }, el("h3", { class: "grow", text: "🤓 Le saviez-vous ?" }),
        el("button", { class: "linkish", onclick: () => { S.factIdx = (S.factIdx + 1 + Math.floor(Math.random() * (ND - 1))) % ND; render(); }, text: "🔀 Un autre" })),
      el("p", null, el("b", { text: `${d.emoji} ${d.name} : ` }), d.fact));

    const testZone = el("details", { class: "card test-zone" },
      el("summary", { text: "🧪 Zone de test (à supprimer quand le site sera définitif)" }),
      el("p", { class: "small muted", text: "Remet TOUTES les réponses de TOUT le monde à zéro. Les prénoms restent. Il faut le code secret." }),
      el("button", { class: "btn red", type: "button", onclick: resetAll, text: "🧨 Tout remettre à zéro" }));
    return el("div", null, funBlock("accueil"), countdown, banner,
      el("h2", { class: "section-title", text: "🚨 Le mur de la honte" }), wall,
      el("h2", { class: "section-title", text: "📊 Où on en est" }), stats, el("div", { style: "height:12px" }),
      weeksCard, months, fact, testZone);
  }
  let tomatoes = 0;
  function throwTomato(card, name) {
    if (!card) return;
    const r = card.getBoundingClientRect();
    const t = el("div", { class: "flying-tomato", text: "🍅" });
    t.style.left = (window.innerWidth / 2) + "px"; t.style.top = (window.innerHeight - 80) + "px";
    document.body.append(t);
    requestAnimationFrame(() => { t.style.left = (r.left + r.width / 2) + "px"; t.style.top = (r.top + r.height / 2) + "px"; t.style.transform = "translate(-50%,-50%) rotate(720deg) scale(1.4)"; });
    setTimeout(() => {
      t.remove(); SFX.splat();
      const s = el("div", { class: "splat", text: "💥" });
      s.style.left = (20 + Math.random() * 60) + "%"; s.style.top = (20 + Math.random() * 50) + "%";
      card.append(s); setTimeout(() => s.remove(), 2500);
      card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
      tomatoes++; funPop("tomate");
      toast(pick(TOMATO).replace("{p}", name) + (tomatoes % 5 === 0 ? ` (${tomatoes} tomates lancées, calme-toi)` : ""));
    }, 650);
  }
  function modal(emoji, title, text, yes, no, withInput) {
    return new Promise(res => {
      const input = withInput ? el("input", { type: "password", placeholder: "Code secret", autocomplete: "off" }) : null;
      const close = v => { ov.remove(); res(v); };
      const ov = el("div", { class: "overlay", onclick: e => { if (e.target === ov) close(false); } },
        el("div", { class: "modal pop" }, emoji === "💀" ? funBlock("veto") : null, el("div", { class: "q-emoji bounce", text: emoji }), el("h2", { class: "q-title", text: title }), el("p", { class: "quip", text: text }),
          input,
          el("div", { class: "actions" }, el("button", { class: "btn ghost", onclick: () => close(false), text: no }), el("button", { class: "btn red", onclick: () => close(input ? input.value.trim() || false : true), text: yes }))));
      document.body.append(ov);
      if (input) input.focus();
    });
  }
  async function resetAll() {
    const code = await modal("🧨", "Tout remettre à zéro ?", "Toutes les réponses de tout le monde vont disparaître (les prénoms restent). Les fantômes vont adorer. Tape le code secret :", "BOOM 💥", "Non, pitié", true);
    if (!code) return;
    const { data, error } = await sb.rpc("reset_qg", { code });
    if (error) { SFX.sad(); toast(/code/i.test(error.message) ? "❌ Mauvais code, petit malin." : "Oups : " + error.message, true); return; }
    SFX.tada(); confetti(["🧨", "💥", "🧹", "✨"]); funPop("reset");
    toast(`🧹 Base remise à zéro (${data} potes). Tout le monde redevient un boulet !`);
    S.draft = null; S.i = 0; store.set("qg_me", null); S.me = null;
    load();
  }
  const stat = (k, v) => el("div", { class: "stat" }, el("div", { class: "k", text: k }), el("div", { class: "v", text: v }));

  // ======================================================================
  // QUESTIONNAIRE : un écran à la fois
  // ======================================================================
  const SCREENS = ["qui", "mois", "impossibles", "semaines", "duree", "role", "mot", "budget", "envies"]
    .concat(DEST.map((_, k) => "vote" + k), ["fin"]);
  const PART = s => (["mois", "impossibles", "semaines", "duree", "role", "mot"].includes(s) ? 1 : s === "budget" ? 2 : s === "envies" ? 3 : s.startsWith("vote") ? 4 : s === "fin" ? 5 : 0);

  function startAs(name) {
    S.me = name; store.set("qg_me", name);
    SEEN.clear();
    if (name === TEST) { S.testRow = { prenom: TEST }; toast("🧪 Mode test : rien n'est enregistré, fais-toi plaisir !"); }
    const r = meRow() || {};
    S.draft = {
      mois_ordre: ordre(r), mois_impossibles: impossibles(r), semaines: semaines(r),
      duree: Number.isFinite(r.duree) ? r.duree : 7, role: r.role || null, mot: r.mot || "",
      palier: TIERS[r.palier] ? r.palier : null, votes: votesOf(r), envies: Object.assign({}, enviesOf(r))
    };
    go(1);
  }
  function go(i) {
    S.i = Math.max(0, Math.min(SCREENS.length - 1, i));
    if (S.i === 0) S.draft = null;
    if (S.i > 0 && TWEETS.some(t => t.id)) loadTwttr(); // précharge le lecteur X pour que les posts s'affichent plus vite
    app.replaceChildren(wizard());
    window.scrollTo(0, 0);
  }
  function wizard() {
    const id = SCREENS[S.i];
    if (id === "qui" || !S.draft) return screenQui();
    const part = PART(id);
    const pct = Math.round(S.i / (SCREENS.length - 1) * 100);
    const head = el("div", { class: "flight" },
      el("div", { class: "flight-labels" }, ["Dispos", "Budget", "Programme", "Votes", "Fini"].map((t, k) => el("span", { class: part === k + 1 ? "on" : part > k + 1 ? "done" : "", text: t }))),
      el("div", { class: "flight-track" }, el("i", { style: `width:${pct}%` }), el("span", { class: "plane", style: `left:${pct}%`, text: "✈️" })));
    const screens = { mois: screenMois, impossibles: screenImpossibles, semaines: screenSemaines, duree: screenDuree, role: screenRole, mot: screenMot, budget: screenBudget, envies: screenEnvies, fin: screenFin };
    const body = id.startsWith("vote") ? screenVote(Number(id.slice(4))) : screens[id]();
    const fun = id.startsWith("vote") ? funBlock("vote" + DEST[Number(id.slice(4))].id, true) : funBlock(id);
    return el("div", { class: "wizard" }, head, el("div", { class: "screen pop" }, fun, body));
  }
  function nav(onNext, opts) {
    opts = opts || {};
    return el("div", { class: "actions" },
      el("button", { class: "btn ghost", onclick: () => go(S.i - 1), text: "← Retour" }),
      opts.skip ? el("button", { class: "btn ghost", onclick: () => go(S.i + 1), text: opts.skip }) : null,
      el("button", { class: "btn", onclick: async e => {
        const b = e.currentTarget; b.disabled = true;
        const ok = await onNext();
        b.disabled = false;
        if (ok !== false) { await showTweet(); go(S.i + 1); }
      }, text: opts.label || "Suivant →" }));
  }
  const Q = (emoji, title, quip) => [el("div", { class: "q-emoji bounce", text: emoji }), el("h2", { class: "q-title", text: title }), quip ? el("p", { class: "quip", text: quip }) : null];

  function screenQui() {
    return el("div", { class: "screen pop" },
      funBlock("qui"), Q("👋", "Salut ! T'es qui ?", "Clique sur ton prénom. Pas de triche, on voit tout 👀"),
      el("div", { class: "who-grid" }, S.rows.map(r => el("button", { class: "who", onclick: () => startAs(r.prenom) },
        shame(r).face + " " + r.prenom, el("small", { text: Math.round(progress(r) * 100) + " % rempli" }))),
        el("button", { class: "who test", onclick: () => startAs(TEST) }, "🧪 Test", el("small", { text: "pour essayer, rien n'est enregistré" })),
        el("button", { class: "who add", onclick: e => { e.currentTarget.replaceWith(addPoteForm()); } }, "➕ Ajouter un pote", el("small", { text: "si quelqu'un a été oublié" }))));
  }
  // ➕ Ajouter un prénom oublié (vérifié côté base par la fonction add_pote)
  function addPoteForm() {
    const input = el("input", { type: "text", maxlength: "20", placeholder: "Son prénom", autocomplete: "off" });
    const go2 = async btn => {
      const nom = input.value.trim().replace(/\s+/g, " ");
      if (nom.length < 2) { toast("Un vrai prénom, stp 🙄", true); return; }
      if (S.rows.some(r => r.prenom.toLowerCase() === nom.toLowerCase()) || nom.toLowerCase() === "test") { toast("Ce prénom existe déjà 👀", true); return; }
      btn.disabled = true;
      const { data, error } = await sb.rpc("add_pote", { nom });
      btn.disabled = false;
      if (error) { toast("Pas ajouté : " + String(error.message || "erreur").replace(/^.*?: /, ""), true); return; }
      const p = typeof data === "string" ? data : nom;
      upsertLocal({ prenom: p, votes: {} }); SFX.tada(); confetti(["🎉", "👋", "🥳"]);
      toast(`🎉 Bienvenue dans la bande, ${p} ! (enfin… on t'avait oublié 😬)`);
      load(); startAs(p);
    };
    const btn = el("button", { class: "btn", type: "button", text: "Ajouter →", onclick: e => go2(e.currentTarget) });
    input.addEventListener("keydown", e => { if (e.key === "Enter") go2(btn); });
    setTimeout(() => input.focus(), 50);
    return el("div", { class: "add-pote" }, el("b", { text: "➕ Qui a-t-on oublié ?" }), el("div", { class: "row" }, input, btn),
      el("div", { class: "small muted", text: "Il apparaîtra pour toute la bande. Vérifie l'orthographe, on ne peut pas le retirer depuis le site." }));
  }

  function screenMois() {
    const d = S.draft;
    const box = el("div", { class: "month-pick" });
    const paint = () => {
      box.replaceChildren(...MOIS.map(m => {
        const k = d.mois_ordre.indexOf(m), imp = d.mois_impossibles.includes(m);
        return el("button", { class: "month-btn" + (k >= 0 ? " on" : "") + (imp ? " off" : ""), type: "button", onclick: () => {
          if (k >= 0) d.mois_ordre.splice(k, 1);
          else { d.mois_ordre.push(m); d.mois_impossibles = d.mois_impossibles.filter(x => x !== m); if (d.mois_ordre.length === 1) toast(REACT_MOIS[m]); }
          paint();
        } }, k >= 0 ? el("span", { class: "rank-badge", text: k + 1 }) : null,
          el("span", { class: "m-name", text: m }),
          el("span", { class: "m-sub", text: k === 0 ? "Priorité n°1 ❤️" : k > 0 ? `Choix n°${k + 1}` : imp ? "🚫 impossible" : "Pas choisi" }));
      }));
    };
    paint();
    return [Q("🗓️", "Classe tes mois par ordre de priorité", "Tape d'abord ton mois préféré, puis le 2e, etc. Re-tape pour retirer. Pas obligé de tous les mettre."),
      box,
      el("button", { class: "linkish center-block", type: "button", onclick: () => { d.mois_ordre = d.mois_ordre.length ? [] : ["Juillet", "Août", "Juin", "Septembre"]; paint(); }, text: "🤷 Tout me va / tout effacer" }),
      nav(async () => {
        if (!d.mois_ordre.length) { toast("Choisis au moins un mois 😤", true); return false; }
        return save({ mois_ordre: d.mois_ordre.slice(), mois_impossibles: d.mois_impossibles.slice() });
      })];
  }

  function screenImpossibles() {
    const d = S.draft;
    const box = el("div", { class: "chips big" });
    const paint = () => box.replaceChildren(...MOIS.map(m => el("button", { class: "chip" + (d.mois_impossibles.includes(m) ? " on red" : ""), type: "button",
      onclick: () => {
        if (d.mois_impossibles.includes(m)) d.mois_impossibles = d.mois_impossibles.filter(x => x !== m);
        else { d.mois_impossibles.push(m); if (d.mois_ordre.includes(m)) { d.mois_ordre = d.mois_ordre.filter(x => x !== m); toast(`${m} retiré de tes priorités`); } }
        paint();
      }, text: (d.mois_impossibles.includes(m) ? "🚫 " : "") + m })));
    paint();
    return [Q("🚫", "Des mois IMPOSSIBLES pour toi ?", "Taf, partiels, mariage de ta cousine… Un mois impossible = veto, il perd 6 points."),
      box, el("p", { class: "small muted center", text: "Rien d'impossible ? Clique juste sur Suivant." }),
      nav(() => save({ mois_impossibles: d.mois_impossibles.slice(), mois_ordre: d.mois_ordre.slice() }), { label: d.mois_impossibles.length ? "Suivant →" : "Aucun, suivant →" })];
  }

  function screenSemaines() {
    const d = S.draft;
    const order = d.mois_ordre.concat(MOIS.filter(m => !d.mois_ordre.includes(m) && !d.mois_impossibles.includes(m)));
    const counter = el("div", { class: "counter" });
    const upd = () => { counter.textContent = d.semaines.length ? `✅ ${d.semaines.length} semaine${d.semaines.length > 1 ? "s" : ""} cochée${d.semaines.length > 1 ? "s" : ""}` : "Coche les semaines où tu peux partir"; };
    const groups = order.map(m => {
      const ws = WEEKS.filter(w => w.month === m);
      const k = d.mois_ordre.indexOf(m);
      const list = el("div", { class: "weeks" });
      const paint = () => list.replaceChildren(...ws.map(w => el("button", { class: "week" + (d.semaines.includes(w.id) ? " on" : ""), type: "button",
        onclick: () => { d.semaines = d.semaines.includes(w.id) ? d.semaines.filter(x => x !== w.id) : d.semaines.concat(w.id); paint(); upd(); } },
        el("span", { class: "wk-check", text: d.semaines.includes(w.id) ? "✅" : "⬜" }),
        el("span", { class: "grow" }, el("b", { text: w.label }), el("span", { class: "wk-tags" }, w.tags.map(([t, c]) => el("span", { class: "tag " + c, text: t })))))));
      paint();
      const g = el("details", { class: "month-group", open: k >= 0 ? true : null },
        el("summary", null, el("b", { text: (k >= 0 ? `${k + 1}. ` : "") + m + " 2027" }), el("span", { class: "small muted", text: k >= 0 ? "  · dans tes priorités" : "  · autres semaines possibles" }),
          el("button", { class: "linkish", style: "margin-left:auto", type: "button", onclick: e => { e.preventDefault(); const all = ws.every(w => d.semaines.includes(w.id)); d.semaines = all ? d.semaines.filter(x => !ws.some(w => w.id === x)) : Array.from(new Set(d.semaines.concat(ws.map(w => w.id)))); paint(); upd(); }, text: "Tout le mois" })),
        list);
      return g;
    });
    upd();
    return [Q("📆", "Tes semaines dispo (vrai calendrier 2027)", "Semaines du samedi au samedi. Les vacances scolaires vont du 3 juillet au 2 septembre : prix plus chers, plages bondées. Coche tout ce qui est possible pour toi."),
      counter, groups,
      nav(async () => {
        if (!d.semaines.length) { toast("Coche au moins une semaine 📅", true); return false; }
        d.semaines.sort();
        return save({ semaines: d.semaines.slice() });
      })];
  }

  function screenDuree() {
    const d = S.draft;
    const out = el("output", { text: d.duree + " jours" });
    const lab = el("div", { class: "duree-label", text: dureeLabel(d.duree) });
    const bump = n => { d.duree = Math.min(60, Math.max(1, d.duree + n)); out.textContent = d.duree + " jours"; lab.textContent = dureeLabel(d.duree); };
    return [Q("⏱️", "Tu veux partir combien de temps ?", "Sois réaliste, ton patron aussi a un avis."),
      el("div", { class: "stepper center-flex" },
        el("button", { type: "button", onclick: () => bump(-1), text: "−" }), out,
        el("button", { type: "button", onclick: () => bump(1), text: "+" })),
      lab,
      el("div", { class: "chips center-flex", style: "margin-top:14px" }, [4, 7, 10, 14].map(n => el("button", { class: "chip", type: "button", onclick: () => bump(n - d.duree), text: n + " j" }))),
      nav(() => save({ duree: d.duree }))];
  }

  function screenRole() {
    const d = S.draft;
    const grid = el("div", { class: "roles" });
    const paint = () => grid.replaceChildren(...ROLES.map(r => el("button", { class: "role" + (d.role === r.t ? " on" : ""), type: "button",
      onclick: () => { d.role = d.role === r.t ? null : r.t; paint(); if (d.role) toast(`${r.e} ${r.t} : poste attribué !`); } },
      el("span", { class: "r-e", text: r.e }), el("b", { text: r.t }))));
    const desc = el("p", { class: "role-desc" });
    const paint2 = () => { paint(); const r = ROLES.find(x => x.t === d.role); desc.textContent = r ? `${r.e} ${r.d}` : "Choisis ton poste 👇"; };
    grid.addEventListener("click", () => setTimeout(paint2, 0));
    paint2();
    return [Q("🎭", "C'est quoi ton rôle dans la bande ?", "Sois honnête. Les autres vont vérifier."),
      desc, grid, nav(() => save({ role: d.role }), { skip: "Passer" })];
  }

  function screenMot() {
    const d = S.draft;
    return [Q("💬", "Un mot pour le groupe ?", "Une exigence, une menace, une promesse… Facultatif."),
      el("input", { type: "text", maxlength: "140", placeholder: "Je ramène l'enceinte 🔊", value: d.mot, oninput: e => { d.mot = e.target.value; } }),
      el("div", { class: "chips", style: "margin-top:10px" }, ["Je ramène l'enceinte 🔊", "Pas de réveil avant 10h 😴", "Je veux voir des requins 🦈", "Budget serré les gars 🥲"].map(t =>
        el("button", { class: "chip small-chip", type: "button", onclick: e => { d.mot = t; e.currentTarget.closest(".screen").querySelector("input").value = t; }, text: t }))),
      nav(() => save({ mot: d.mot.trim() || null }), { skip: "Passer" })];
  }

  function screenBudget() {
    const d = S.draft;
    const list = el("div", { class: "tiers" });
    const paint = () => list.querySelectorAll(".tier").forEach(b => b.classList.toggle("on", Number(b.dataset.v) === d.palier));
    [5, 4, 3, 2, 1].forEach(k => {
      const t = TIERS[k];
      list.append(el("button", { class: "tier", type: "button", "data-v": String(k), style: `background:${t.color}`,
        onclick: () => { d.palier = k; paint(); toast(t.ill + " " + t.verdict); if (k === 5) { SFX.tada(); funPop("milli"); confetti(["💸", "💎", "🤑", "👑"]); } if (k === 1) { SFX.sad(); funPop("benoit"); confetti(["🐕", "🪫", "🥲"]); } } },
        el("div", { class: "ill", text: t.ill }),
        el("div", null, el("b", { text: t.label }),
          el("span", { class: "gauge", text: "█".repeat(k) + "░".repeat(5 - k) + "  " }), el("span", { class: "amt", text: eur(t.amount) }))));
    });
    paint();
    return [Q("💰", "Le thermomètre à thune", "Ton budget MAX tout compris (vol + sur place). Du mec qui roule sur l'or au mec en chien de thune."),
      list,
      nav(async () => {
        if (!d.palier) { toast("Choisis ton palier, même si ça pique 🐕", true); return false; }
        return save({ palier: d.palier });
      })];
  }

  function screenEnvies() {
    const d = S.draft;
    if (!ENVIES.length || !NIV.length) return [Q("🎯", "Le programme", "Rien à noter ici."), nav(() => true)];
    const count = el("span", { class: "tag" });
    const paintCount = () => { count.textContent = `${ENVIES.filter(x => Number.isFinite(d.envies[x.id])).length}/${ENVIES.length} notées`; };
    const row = x => {
      const box = el("div", { class: "envie" });
      const paint = () => {
        const cur = d.envies[x.id];
        box.className = "envie" + (Number.isFinite(cur) ? " set" : "");
        box.replaceChildren(
          el("div", { class: "envie-h" }, el("span", { class: "envie-e", text: x.e }), el("div", null, el("b", { text: x.t }), el("div", { class: "small muted", text: x.q }))),
          el("div", { class: "niv" }, NIV.map(n => el("button", { type: "button", class: "niv-b" + (cur === n.v ? " on" : "") + (n.v < 0 ? " ban" : n.v >= 3 ? " fire" : ""), title: n.t,
            onclick: () => {
              if (d.envies[x.id] === n.v) delete d.envies[x.id]; else d.envies[x.id] = n.v;
              SFX[n.v >= 3 ? "ding" : n.v < 0 ? "sad" : "pop"]();
              if (n.v >= 3 && d.envies[x.id] === n.v && Math.random() < .3) confetti(["🔥", x.e, "✨"]);
              paint(); paintCount();
            } }, el("span", { text: n.e }), el("small", { text: n.t })))));
      };
      paint(); return box;
    };
    paintCount();
    return [Q("🎯", "Et une fois là-bas, on fait quoi ?", "Note chaque activité. 🔥 = à fond, 🚫 = plutôt crever. Ça construit le programme de la bande."),
      el("div", { class: "vote-top" }, count),
      el("div", { class: "envies" }, ENVIES.map(row)),
      nav(async () => {
        if (!ENVIES.some(x => Number.isFinite(d.envies[x.id]))) { toast("Note au moins une activité, sinon ce sera sieste pour tout le monde 😴", true); return false; }
        return save({ envies: Object.assign({}, d.envies) });
      }, { skip: "Passer" })];
  }

  function screenVote(k) {
    const d = S.draft, dest = DEST[k], bc = budgetCheck(dest);
    const grid = el("div", { class: "ranks" });
    const paint = () => grid.querySelectorAll(".rank").forEach((b, i) => {
      const on = d.votes[dest.id] === i;
      b.style.background = on ? RANKS[i].color : "#fff";
      b.style.color = on ? RANKS[i].fg : "";
      b.style.borderColor = on ? RANKS[i].color : "";
    });
    RANKS.forEach((rk, i) => grid.append(el("button", { class: "rank", type: "button",
      onclick: async () => {
        if (i === RANKS.length - 1 && d.votes[dest.id] !== i) {
          SFX.honk();
          const sure = await modal("💀", "VETO ?!", pick(VETO), "Oui, veto 💀", "Non, j'ai paniqué 😅");
          if (!sure) { toast("😅 Ouf. La tante est déçue."); return; }
        }
        d.votes[dest.id] = i; paint();
        if (i === 0) funPop("frappe");
        if (i === 0) SFX.tada(); else if (i >= 5) SFX.sad(); else SFX.boing();
        toast(pick(REACT_VOTE[i]));
        if (i === 0) confetti(["🔥", dest.emoji, "🎉"]);
        const ok = await save({ votes: { ...d.votes } });
        if (ok) setTimeout(async () => { if (SCREENS[S.i] !== "vote" + k) return; if (k === ND - 1) await showTweet(); go(S.i + 1); }, 650);
      } },
      el("span", { class: "e", text: rk.emoji }), el("span", { text: rk.label }), el("span", { class: "p", text: (rk.pts > 0 ? "+" : "") + rk.pts }))));
    paint();
    return [
      el("div", { class: "vote-top" }, el("span", { class: "tag", text: `🎯 Destination ${k + 1}/${ND}` }), el("span", { class: "tag", text: `${Object.keys(d.votes).length}/${ND} notées` })),
      el("div", { class: "dest-hero" }, el("div", { class: "hero-e bounce", text: dest.emoji }),
        el("h2", { text: dest.name }), el("div", { class: "muted", text: `${dest.sub} · ${dest.zone}` })),
      el("div", { class: "joke" }, el("b", { text: "🤣 La blague" }), dest.joke),
      el("div", { class: "cost-line" }, el("b", { text: "≈ " + eur(bc.c) + " / pers." }), el("span", { class: "tag " + bc.cls, text: bc.label })),
      el("details", { class: "acts-box" }, el("summary", { text: "📖 La fiche complète (fun fact, langues, météo, activités, prix)" }),
        el("div", { class: "fact" }, el("b", { text: "🤓 Le fun fact" }), dest.fact),
        el("dl", { class: "kv" }, el("dt", { text: "🗣️ Langues" }), el("dd", { text: dest.langs }), el("dt", { text: "🌡️ Météo été" }), el("dd", { text: dest.meteo })),
        el("b", { text: "🎒 À faire là-bas" }), el("ul", { class: "acts" }, dest.acts.map(a => el("li", { text: a }))),
        el("p", { class: "small muted", text: `✈️ Vol A/R ~${eur(dest.vol)} + 🍜 ~${eur(dest.jour)}/jour × ${tripDays()} jours (estimations)` })),
      el("div", { class: "q", text: "Ton verdict ?" }), grid,
      el("div", { class: "actions" },
        el("button", { class: "btn ghost", onclick: () => go(S.i - 1), text: "← Retour" }),
        el("button", { class: "btn ghost", onclick: () => go(S.i + 1), text: d.votes[dest.id] !== undefined ? "Suivante →" : "Passer →" }))];
  }

  function screenFin() {
    const r = meRow() || {}, s = shame(r), p = progress(r);
    if (p >= 1) setTimeout(() => { confetti(); SFX.tada(); }, 100);
    const role = r.role ? ROLES.find(x => x.t === r.role) : null;
    return [el("div", { class: p >= 1 ? "certif" : "" },
      el("div", { class: "big-emoji bounce", text: p >= 1 ? "😇" : s.face }),
      p >= 1 ? el("div", { class: "certif-kicker", text: "Certificat officiel" }) : null,
      el("h2", { class: "center", text: p >= 1 ? `${S.me}, citoyen modèle de la bande` : `Merci ${S.me}… mais t'as pas tout rempli` }),
      el("p", { class: "center muted", text: p >= 1 ? `${role ? role.e + " " + role.t + " · " : ""}Tu sors officiellement du mur de la honte. Va relancer les autres maintenant.` : `Ton titre actuel : ${s.title}.` })),
      el("div", { class: "actions" },
        el("button", { class: "btn ghost", onclick: () => go(1), text: "✏️ Modifier" }),
        el("button", { class: "btn", onclick: () => { S.draft = null; S.i = 0; setView("programme"); }, text: "🎯 Le programme" }),
        el("button", { class: "btn", onclick: () => { S.draft = null; S.i = 0; setView("podium"); }, text: "🏆 Podium" }),
        el("button", { class: "btn", onclick: () => { S.draft = null; S.i = 0; setView("verdict"); }, text: "🏁 Verdict" }),
        el("button", { class: "btn navy", onclick: () => { S.draft = null; S.i = 0; setView("qg"); }, text: "🚨 Mur de la honte" }))];
  }

  // ======================================================================
  // Destinations & podium
  // ======================================================================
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
  function destinationsView() {
    return el("div", null,
      el("h2", { class: "section-title", text: "🌍 Les " + ND + " destinations" }),
      el("p", { class: "muted", text: `Coût calculé pour ${tripDays()} jours (la durée moyenne voulue par la bande).` }),
      DEST.map(d => {
        const votes = S.rows.filter(r => votesOf(r)[d.id] !== undefined);
        return el("details", { class: "card dest" },
          el("summary", { class: "dest-head" }, el("div", { class: "em", text: d.emoji }),
            el("div", { class: "grow" }, el("h3", { text: d.name }), el("div", { class: "sub", text: `${d.sub} · ${d.zone}` })),
            el("div", { class: "dest-cost", text: "≈ " + eur(cost(d)) })),
          el("div", { class: "dest-body" }, destDetails(d),
            votes.length ? el("div", { class: "who-votes" }, votes.map(r => {
              const rk = RANKS[votesOf(r)[d.id]];
              return el("span", { title: rk.label, text: `${r.prenom} ${rk.emoji}` });
            })) : el("p", { class: "small muted", text: "Personne n'a encore noté cette destination." })));
      }),
      el("p", { class: "note", text: "ℹ️ Prix estimés à la louche (relevés en déc. 2026) pour un départ en été depuis Lyon : vol A/R en éco + logement partagé, bouffe et 1-2 activités par jour. À revérifier sur Google Flights / Skyscanner avant de réserver." }));
  }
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

  // ======================================================================
  // 🏁 LE VERDICT FINAL : quand, combien de temps, où, quoi faire, qui fait quoi
  // ======================================================================
  function verdictView() {
    if (!S.rows.length) return el("div", { class: "card center" }, el("p", { class: "muted", text: "Personne dans la bande pour l'instant. 🦗" }));
    const n = S.rows.length, done = S.rows.filter(r => progress(r) >= 1), missing = S.rows.filter(r => progress(r) < 1);
    const final = !missing.length;
    const w = winnerMonth(), bw = bestWeeks(), days = tripDays();
    const inMonth = w.state === "ok" ? bw.filter(x => x.w.month === w.m) : [];
    const week = (inMonth[0] && bw[0] && inMonth[0].who.length >= bw[0].who.length) ? inMonth[0] : bw[0];
    const rk = totalVotes() ? ranking() : [];
    const top = rk[0] || null, bc = top ? budgetCheck(top.d) : null;
    // plan B budget : la mieux classée où le plus de monde peut suivre (si mieux que la gagnante)
    const planB = top && bc.n && bc.ok < bc.n ? rk.reduce((best, x) => (budgetCheck(x.d).ok > budgetCheck(best.d).ok ? x : best), top) : null;
    const env = envieStats().filter(s => s.n);
    const topEnv = env.filter(s => s.score > 0).slice(0, 3);
    const banned = env.filter(s => s.ban.length > s.fire.length).slice(-2).reverse();
    const roles = S.rows.filter(r => r.role).map(r => ({ r, role: ROLES.find(x => x.t === r.role) })).filter(x => x.role);
    const fill = r => (r === undefined || r === null ? "🤷 Pas encore décidé" : r);

    const whenTxt = week ? week.w.label : (w.state === "ok" ? w.m : null);
    const absent = week ? S.rows.filter(r => !week.who.includes(r)) : [];
    const card = (emoji, titre, main, ...rest) => el("div", { class: "card verdict-card" },
      el("div", { class: "vc-head" }, el("span", { class: "vc-emoji", text: emoji }), el("h3", { text: titre })),
      el("div", { class: "vc-main", text: main }), ...rest);

    const head = el("div", { class: "alarm verdict-hero" + (final ? " ok" : "") },
      el("div", { class: "certif-kicker", text: final ? "Verdict officiel et irrévocable*" : "Verdict provisoire" }),
      el("h2", { text: final ? "🏁 C'est décidé, bande de boulets !" : `⏳ Il manque encore ${missing.length} boulet${missing.length > 1 ? "s" : ""}` }),
      el("p", { text: final ? "Le peuple a parlé. Plus de retour en arrière (sauf si quelqu'un pleure)." : `${done.length}/${n} ont tout rempli. Les résultats peuvent encore bouger : ${missing.map(r => r.prenom).join(", ")}, on vous attend.` }));

    const quand = card("📅", "Quand ?", fill(whenTxt),
      el("div", { class: "small", text: w.state === "ok" ? `Mois gagnant : ${w.m}` : w.state === "none" ? "Aucun mois ne met tout le monde d'accord 😭" : "En attente des dispos…" }),
      week ? el("div", null, el("span", { class: "tag " + (week.who.length === n ? "green" : "gold"), text: `${week.who.length}/${n} dispo` }),
        week.w.tags.map(([t, c]) => el("span", { class: "tag " + c, text: t }))) : null,
      absent.length ? el("p", { class: "small muted", text: `😬 Pas dispo cette semaine-là : ${absent.map(r => r.prenom).join(", ")}` }) : null,
      bw[1] && week && bw[1] !== week ? el("p", { class: "small muted", text: `Plan B : ${bw[1].w.label} (${bw[1].who.length}/${n})` }) : null);

    const duree = card("⏱️", "Combien de temps ?", `${days} jours`, el("div", { class: "small", text: dureeLabel(days) + " · moyenne des envies de chacun" }));

    const ou = card(top ? top.d.emoji : "🌍", "Où ?", top ? top.d.name : "🤷 Pas encore de vote",
      top ? el("div", { class: "small", text: `${top.d.sub} · ${top.score} pts · 🔥 ${top.fire} · 💀 ${top.skull}` }) : null,
      top ? el("div", null, el("span", { class: "tag " + bc.cls, text: bc.label }), el("span", { class: "tag", text: `≈ ${eur(bc.c)} / pers. (${days} j)` })) : null,
      planB && planB !== top ? (c => el("p", { class: "small", text: `💡 Option moins chère${c.ok === c.n ? " où tout le monde suit" : ` (${c.ok}/${c.n} peuvent suivre)`} : ${planB.d.emoji} ${planB.d.name}, ≈ ${eur(c.c)} / pers.` }))(budgetCheck(planB.d)) : null,
      rk[1] ? el("p", { class: "small muted", text: `Sur le podium aussi : 🥈 ${rk[1].d.name}${rk[2] ? ` · 🥉 ${rk[2].d.name}` : ""}` }) : null,
      top ? el("div", { class: "small muted", text: "🎒 " + top.d.acts.slice(0, 3).join(" · ") }) : null);

    const quoi = card("🎯", "On fait quoi là-bas ?", topEnv.length ? topEnv.map(s => s.x.e).join(" ") : "🤷 Personne n'a donné ses envies",
      topEnv.length ? el("ol", { class: "verdict-list" }, topEnv.map(s => el("li", { text: `${s.x.e} ${s.x.t}${s.fire.length ? ` (🔥 ${s.fire.join(", ")})` : ""}` }))) : el("button", { class: "btn ghost", onclick: () => setView("programme"), text: "🎯 Donner mes envies" }),
      banned.length ? el("p", { class: "small muted", text: "🚫 Interdit au programme : " + banned.map(s => `${s.x.e} ${s.x.t}`).join(", ") }) : null);

    const qui = card("🧑‍🤝‍🧑", "Qui fait quoi ?", roles.length ? `${roles.length}/${n} postes attribués` : "Personne n'a choisi de rôle",
      roles.length ? el("ul", { class: "verdict-list" }, roles.map(x => el("li", { text: `${x.role.e} ${x.r.prenom} : ${x.role.t}` }))) : null,
      S.rows.filter(r => r.mot).length ? el("div", { class: "small muted", text: S.rows.filter(r => r.mot).map(r => `💬 ${r.prenom} : « ${r.mot} »`).join("\n"), style: "white-space:pre-line" }) : null);

    const url = location.href.split("#")[0] + "#verdict";
    const msg = [final ? "🏁 VERDICT OFFICIEL DES VACANCES 2027 🏁" : "⏳ Verdict provisoire des vacances 2027",
      whenTxt ? `📅 ${whenTxt}` : null, `⏱️ ${days} jours`,
      top ? `${top.d.emoji} ${top.d.name} (≈ ${eur(bc.c)}/pers.)` : null,
      topEnv.length ? `🎯 ${topEnv.map(s => s.x.t).join(", ")}` : null,
      !final ? `👻 Manque : ${missing.map(r => r.prenom).join(", ")}` : "Plus d'excuse, on réserve 💳",
      "👉 " + url].filter(Boolean).join("\n");
    const share = el("div", { class: "row", style: "justify-content:center;margin:8px 0 4px" },
      el("a", { class: "btn wa", href: "https://wa.me/?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener", text: "📢 Envoyer le verdict au groupe" }),
      el("button", { class: "btn ghost", type: "button", onclick: () => { SFX.tada(); confetti(); toast(final ? "🎉 C'est acté !" : "🎉 Fête un peu prématurée, mais ok."); }, text: "🎉 Fêter ça" }));

    if (final && !S.verdictParty) { S.verdictParty = true; setTimeout(() => { confetti(); SFX.tada(); }, 300); }
    return el("div", null, funBlock("verdict"), head,
      el("div", { class: "verdict-grid" }, quand, duree, ou, quoi, qui), share,
      el("p", { class: "small muted center", text: "*Irrévocable jusqu'à ce que quelqu'un change ses réponses. Le verdict se met à jour en direct." }));
  }

  // ======================================================================
  // 🎯 LE PROGRAMME : ce qu'on fait là-bas
  // ======================================================================
  const ENVIES = Array.isArray(QG.ENVIES) ? QG.ENVIES : [];
  const NIV = Array.isArray(QG.ENVIE_NIV) ? QG.ENVIE_NIV : [];
  const enviesOf = r => (r && r.envies && typeof r.envies === "object" && !Array.isArray(r.envies)) ? r.envies : {};
  const nEnvies = r => ENVIES.filter(x => Number.isFinite(enviesOf(r)[x.id])).length;
  function envieStats() {
    return ENVIES.map(x => {
      const st = { x, score: 0, n: 0, fire: [], ban: [] };
      S.rows.forEach(r => { const v = enviesOf(r)[x.id]; if (!Number.isFinite(v)) return;
        st.score += v; st.n++; if (v >= 3) st.fire.push(r.prenom); if (v < 0) st.ban.push(r.prenom); });
      return st;
    }).sort((a, b) => b.score - a.score || b.fire.length - a.fire.length || a.ban.length - b.ban.length);
  }
  function programmeView() {
    const me = S.me && meRow();
    const head = [el("h2", { class: "section-title", text: "🎯 Le programme" }),
      el("p", { class: "muted", text: "On y fait quoi, là-bas ? Chacun donne son niveau d'envie, le QG fait la moyenne et te dit quelles destinations collent au programme." })];
    if (!me) return el("div", null, head, el("div", { class: "card center" },
      el("div", { class: "big-emoji", text: "🕵️" }),
      el("h3", { text: "T'es qui, toi ?" }),
      el("div", { class: "chips big" }, S.rows.map(r => r.prenom).concat([TEST]).map(n => el("button", { class: "chip" + (n === TEST ? " test" : ""), type: "button", text: n === TEST ? "🧪 Test" : n, onclick: () => { S.me = n; store.set("qg_me", n); if (n === TEST) { S.testRow = { prenom: TEST }; toast("🧪 Mode test : rien n'est enregistré"); } SFX.pop(); render(); } })))));
    const mine = enviesOf(me), done = nEnvies(me);
    const set = async (id, v) => {
      const next = Object.assign({}, enviesOf(meRow())); if (next[id] === v) delete next[id]; else next[id] = v;
      SFX[v >= 3 ? "ding" : v < 0 ? "sad" : "pop"]();
      setMeLocal(Object.assign({}, meRow(), { envies: next })); render();
      if (v >= 3 && next[id] === v && Math.random() < .35) confetti(["🔥", "🎉", "✨"]);
      const ok = await save({ envies: next }); if (!ok) load();
    };
    const mineCard = el("div", { class: "card" },
      el("div", { class: "prog-me" }, el("b", { text: isTest() ? "🧪 Mode test : rien n'est enregistré" : `Tes envies, ${S.me}` }), el("span", { class: "small muted", text: ` · ${done}/${ENVIES.length} notées` }),
        el("button", { class: "linkish", type: "button", text: "pas toi ?", onclick: () => { S.me = null; store.set("qg_me", null); render(); } })),
      el("div", { class: "envies" }, ENVIES.map(x => {
        const cur = mine[x.id];
        return el("div", { class: "envie" + (Number.isFinite(cur) ? " set" : "") },
          el("div", { class: "envie-h" }, el("span", { class: "envie-e", text: x.e }), el("div", null, el("b", { text: x.t }), el("div", { class: "small muted", text: x.q }))),
          el("div", { class: "niv" }, NIV.map(n => el("button", { type: "button", class: "niv-b" + (cur === n.v ? " on" : "") + (n.v < 0 ? " ban" : n.v >= 3 ? " fire" : ""), title: n.t, onclick: () => set(x.id, n.v) },
            el("span", { text: n.e }), el("small", { text: n.t })))));
      })));
    const answered = S.rows.filter(r => nEnvies(r) > 0);
    let group;
    if (!answered.length) group = el("div", { class: "card center muted", text: "Personne n'a encore donné ses envies. Montre l'exemple 👆" });
    else {
      const st = envieStats(), max = Math.max(1, ...st.map(s => Math.abs(s.score)));
      const top = st.filter(s => s.score > 0).slice(0, 3);
      const destScore = DEST.map(dd => ({ d: dd, s: st.reduce((acc, s) => acc + (s.x.dest.includes(dd.id) ? Math.max(0, s.score) : 0), 0) }))
        .sort((a, b) => b.s - a.s).filter(z => z.s > 0).slice(0, 3);
      const missing = S.rows.filter(r => !nEnvies(r)).map(r => r.prenom);
      group = el("div", null,
        top.length ? el("div", { class: "card verdict" }, el("div", { class: "small muted", text: "Le programme de la bande" }),
          el("div", { class: "verdict-big", text: top.map(s => s.x.e + " " + s.x.t).join("  ·  ") }),
          destScore.length ? el("div", { class: "small", text: "📍 Destinations qui collent : " + destScore.map(z => z.d.emoji + " " + z.d.name).join(", ") }) : null) : null,
        el("ol", { class: "rank-list" }, st.map((s, i) => el("li", null,
          el("div", { class: "med", text: s.x.e }),
          el("div", null, el("b", { text: s.x.t }),
            el("div", { class: "bar envie-bar" + (s.score < 0 ? " neg" : "") }, el("i", { style: `width:${Math.round(Math.abs(s.score) / max * 100)}%` })),
            el("div", { class: "small muted", text: (s.fire.length ? "🔥 " + s.fire.join(", ") : "") + (s.fire.length && s.ban.length ? " · " : "") + (s.ban.length ? "🚫 " + s.ban.join(", ") : "") + (!s.fire.length && !s.ban.length ? (s.n ? s.n + " avis tièdes" : "pas encore d'avis") : "") })),
          el("div", { class: "sc", text: s.score }, el("small", { text: "pts" }))))),
        missing.length ? el("p", { class: "small muted center", text: "👻 Pas encore donné leurs envies : " + missing.join(", ") }) : null);
    }
    return el("div", null, head, mineCard, el("h2", { class: "section-title", text: "👥 Ce que veut la bande" }),
      el("p", { class: "small muted", text: "🔥 = 3 pts · 👍 = 1 pt · 😐 = 0 · 🚫 = −2" }), group);
  }

  function setupView(reason) {
    return el("div", { class: "card setup" },
      el("div", { class: "big-emoji", text: "🛠️" }),
      el("h2", { class: "center", text: "Le QG n'est pas encore branché" }),
      el("p", { class: "center muted", text: reason }));
  }

  // -------------------------------------------------------------- démarrage
  document.querySelectorAll("#tabs button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.view === "repondre" && S.view !== "repondre") { S.draft = null; S.i = 0; }
    setView(b.dataset.view);
  }));
  const hashView = (location.hash || "").slice(1);
  if (["qg", "repondre", "destinations", "podium", "programme", "verdict"].includes(hashView)) S.view = hashView;
  document.body.classList.toggle("compact", S.view === "repondre");
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.view === S.view));
  S.me = store.get("qg_me");
  S.factIdx = Math.floor(Math.random() * ND);
  const sun = document.querySelector(".sun");
  if (sun) sun.addEventListener("click", () => { sun.classList.toggle("spin-sun"); toast(pick(["☀️ Mode apéro activé 🍹", "☀️ Crème solaire indice 50, merci.", "☀️ Il fait chaud ici, non ?"])); });

  // goofy : slogan qui tourne, bouton son, easter egg, emojis flottants
  const tag = document.getElementById("tagline");
  if (tag && TAGLINES) { let ti = 0; setInterval(() => { ti = (ti + 1) % TAGLINES.length; tag.classList.remove("pop"); void tag.offsetWidth; tag.textContent = TAGLINES[ti]; tag.classList.add("pop"); }, 6000); }
  const mute = document.getElementById("mute");
  if (mute) { mute.textContent = SFX.muted ? "🔇" : "🔊"; mute.addEventListener("click", () => { const m = SFX.toggle(); mute.textContent = m ? "🔇" : "🔊"; if (!m) SFX.honk(); toast(m ? "🔇 Silence. Rabat-joie." : "🔊 Le son est de retour, pouet pouet."); }); }
  const logo = document.getElementById("logo");
  let logoClicks = 0, logoTimer;
  if (logo) logo.addEventListener("click", () => {
    logoClicks++; clearTimeout(logoTimer); logoTimer = setTimeout(() => { logoClicks = 0; }, 1500);
    SFX.boing();
    if (logoClicks >= 5) { logoClicks = 0; document.body.classList.add("kro"); SFX.honk(); toast("🍺 MODE KRO ACTIVÉ. Tout tangue un peu."); confetti(["🍺", "🍻", "🥴"]); setTimeout(() => document.body.classList.remove("kro"), 7000); }
  });
  const floaters = el("div", { class: "floaters", "aria-hidden": "true" }, ["🦆", "🩴", "🍍", "🦩", "🌴", "🍉", "🛟", "🦀"].map((e, k) => {
    const f = el("span", { text: e }); f.style.left = (k * 12.5 + Math.random() * 6) + "%"; f.style.animationDelay = (-Math.random() * 30) + "s"; f.style.animationDuration = (22 + Math.random() * 16) + "s"; return f;
  }));
  document.body.prepend(floaters);

  // 🤡 Blagues surprises (contenu dans blagues.js)
  (function blagues() {
    const B = window.QG_BLAGUES || {};
    const L = k => (Array.isArray(B[k]) ? B[k].filter(x => typeof x === "string" && x) : []);
    const busy = () => !!document.querySelector(".overlay, .fun-pop");
    const fill = t => t.replace(/\{nom\}/g, () => { const n = S.rows.map(r => r.prenom); return n.length ? pick(n) : "Quelqu'un"; })
                       .replace(/\{moi\}/g, S.me && S.me !== "Test" ? S.me : "boulet");
    // fausses notifications
    const notifs = L("notifs"); let lastN = null;
    function notif() {
      if (notifs.length && S.rows.length && !document.hidden && !busy()) {
        let t = pick(notifs); if (notifs.length > 1) while (t === lastN) t = pick(notifs); lastN = t;
        const n = el("div", { class: "fake-notif", onclick: () => n.remove() }, el("b", { text: "QG Vacances · à l'instant" }), el("span", { text: fill(t) }));
        document.body.append(n); SFX.pop(); setTimeout(() => n.classList.add("out"), 5200); setTimeout(() => n.remove(), 5800);
      }
      setTimeout(notif, 45000 + Math.random() * 45000);
    }
    setTimeout(notif, 20000 + Math.random() * 15000);
    // titre de l'onglet quand on part / message au retour
    const title0 = document.title, ong = L("onglet"), ret = L("retour");
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { if (ong.length) document.title = fill(pick(ong)); }
      else { document.title = title0; if (ret.length && Math.random() < .6) setTimeout(() => toast(pick(ret)), 400); }
    });
    // inactivité
    const ina = L("inactif"); let idle, idleCount = 0;
    const resetIdle = () => { clearTimeout(idle); if (ina.length && idleCount < 3) idle = setTimeout(() => { if (!document.hidden && !busy()) { idleCount++; toast(pick(ina)); SFX.boing(); } resetIdle(); }, 60000); };
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach(e => addEventListener(e, resetIdle, { passive: true })); resetIdle();
    // clics sur les boutons
    const bt = L("boutons"); let lastQuip = 0;
    document.addEventListener("click", e => {
      if (!bt.length || !e.target.closest(".btn, .chip, .who, .opt, .tier, .rank, .niv-b")) return;
      if (Date.now() - lastQuip < 25000 || Math.random() > .07) return;
      lastQuip = Date.now(); setTimeout(() => { if (!busy()) toast(pick(bt)); }, 700);
    });
    // bonjour selon l'heure
    const H = B.heures || {}, h = new Date().getHours();
    const slot = h < 6 ? "nuit" : h < 11 ? "matin" : h < 14 ? "midi" : h < 18 ? "aprem" : h < 23 ? "soir" : "nuit";
    if (Array.isArray(H[slot]) && H[slot].length) setTimeout(() => toast(pick(H[slot])), 2500);
    // mots secrets
    const SEC = B.secrets && typeof B.secrets === "object" ? B.secrets : {}; let buf = "";
    document.addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input, textarea, select")) return;
      if (!e.key || e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-20);
      for (const [w, v] of Object.entries(SEC)) if (buf.endsWith(w) && v) { buf = ""; toast(v.msg || "🤫"); confetti(Array.isArray(v.emojis) ? v.emojis : undefined); SFX.tada(); break; }
    });
    // copier / clic droit
    const cp = L("copie"), cd = L("clicDroit");
    document.addEventListener("copy", () => { if (cp.length) setTimeout(() => toast(pick(cp)), 100); });
    document.addEventListener("contextmenu", () => { if (cd.length && Math.random() < .5) toast(pick(cd)); });
    // bas de page
    const bp = L("basDePage");
    if (bp.length) {
      let i = Math.floor(Math.random() * bp.length);
      const f = el("footer", { class: "foot-joke", text: bp[i] });
      document.getElementById("app").after(f);
      setInterval(() => { i = (i + 1) % bp.length; f.classList.remove("pop"); void f.offsetWidth; f.textContent = bp[i]; f.classList.add("pop"); }, 8000);
    }
  })();

  const cfg = window.QG_CONFIG || {};
  if (!window.supabase || !window.supabase.createClient) { app.replaceChildren(setupView("La librairie Supabase n'a pas pu se charger (connexion internet ?).")); return; }
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_KEY || /TON-PROJET|COLLE_TA_CLE/.test(cfg.SUPABASE_URL + cfg.SUPABASE_KEY)) { app.replaceChildren(setupView("Il manque l'adresse et la clé Supabase dans config.js.")); return; }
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
  setInterval(() => { if (!document.hidden) load(); }, 30000);
})();

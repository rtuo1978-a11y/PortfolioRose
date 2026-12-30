(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var en = document.documentElement.lang === "en";

  // Changer de langue sans perdre sa place dans la page
  var langue = document.querySelector(".langue");
  if (langue) langue.addEventListener("click", function () {
    var ici = "";
    document.querySelectorAll("main section[id]").forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight / 2) ici = s.id; });
    if (ici && ici !== "hero") langue.href = langue.getAttribute("href").split("#")[0] + "#" + ici;
  });

  // « En ce moment » : les phrases tournent
  var updates = en ? [
    "I'm leading FlowManage, an app that helps people deal with floods.",
    "I hold the Miss Informatique Côte d'Ivoire 2026 crown.",
    "I'm finishing my bachelor's degree at ESATIC.",
    "I'm looking for a 3 to 6 month final-year internship in Abidjan.",
    "I'm growing N'Zassa, my platform about Ivorian culture."
  ] : [
    "je coordonne FlowManage, une application contre les inondations.",
    "je porte la couronne de Miss Informatique Côte d'Ivoire 2026.",
    "je termine ma Licence 3 à l'ESATIC.",
    "je cherche un stage de fin de cycle de 3 à 6 mois à Abidjan.",
    "je fais grandir N'Zassa, ma plateforme sur la culture ivoirienne."
  ];
  var nowEl = document.getElementById("now-text");
  if (nowEl && !reduce) {
    var i = 0;
    setInterval(function () {
      nowEl.classList.add("is-fading");
      setTimeout(function () {
        i = (i + 1) % updates.length;
        nowEl.textContent = updates[i];
        nowEl.classList.remove("is-fading");
      }, 350);
    }, 4200);
  }

  // Project filters
  var quilt = document.getElementById("quilt");
  var empty = document.getElementById("quilt-empty");
  var buttons = document.querySelectorAll(".filter");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      buttons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var shown = 0;
      quilt.querySelectorAll(".patch").forEach(function (p) {
        var tags = (p.getAttribute("data-tags") || "").split(" ");
        var show = f === "all" || tags.indexOf(f) !== -1;
        p.hidden = !show;
        if (show) shown++;
      });
      quilt.classList.toggle("is-filtered", f !== "all");
      empty.hidden = shown !== 0;
    });
  });

  // Screens gallery
  var galleries = {
    flowmanage: { title: "FlowManage", items: [
      ["fm-bienvenue.jpg", "Bienvenue : la carte des risques près de chez soi"],
      ["fm-connexion.jpg", "Connexion"],
      ["fm-carte.jpg", "Carte des zones à risque, alerte en cours et bouton SOS"],
      ["fm-alertes.jpg", "Alertes triées par niveau, avec lecture vocale"],
      ["fm-conseils.jpg", "Conseils avant, pendant et après, et conseils de l'IA"],
      ["fm-profil.jpg", "Profil : points, badges et meilleur citoyen du mois"],
      ["fm-sos.jpg", "Alerte secours : maintenir le bouton pour envoyer sa position"]
    ]},
    smart: { title: "SmartMetter", items: [["smartmetter-schema.svg", "Le client paie, l'IA valide le paiement, le compteur rétablit le courant à distance"]] },
    ace: { title: "Apotheosis ACE", items: [
      ["ace-accueil.jpg", "Accueil du banquet"],
      ["ace-inscription.jpg", "Inscription d'un invité et choix de la table"],
      ["ace-choix-plat.jpg", "Choix du plat, modifiable pendant 2 minutes"],
      ["ace-tableau-de-bord.jpg", "Tableau de bord de l'administrateur"],
      ["ace-resultats.jpg", "Résultats : les plats commandés, table par table"]
    ]}
  };
  if (en) {
    var legendes = {
      flowmanage: ["Welcome: the risk map near your home", "Sign in", "Map of risk areas, current alert and SOS button", "Alerts sorted by level, read aloud", "Advice for before, during and after, plus AI tips", "Profile: points, badges and citizen of the month", "Emergency: hold the button to send your location"],
      smart: ["The customer pays, AI validates the payment, the meter restores the power remotely"],
      ace: ["Banquet home page", "Guest sign-up and table choice", "Dish choice, can be changed for 2 minutes", "Administrator dashboard", "Results: the dishes ordered, table by table"]
    };
    Object.keys(legendes).forEach(function (k) { galleries[k].items.forEach(function (it, n) { it[1] = legendes[k][n]; }); });
    galleries.smart.items[0][0] = "smartmetter-schema-en.svg";
  }
  var dlg = document.getElementById("gallery");
  var gImg = document.getElementById("gallery-img");
  var gCap = document.getElementById("gallery-cap");
  var gCount = document.getElementById("gallery-count");
  var gTitle = document.getElementById("gallery-title");
  var current = null, idx = 0;
  function show() {
    var it = current.items[idx];
    gImg.src = "assets/img/projets/" + it[0];
    gImg.alt = current.title + (en ? ": " : " : ") + it[1];
    gCap.textContent = it[1];
    gCount.textContent = (idx + 1) + " / " + current.items.length;
  }
  function step(d) { idx = (idx + d + current.items.length) % current.items.length; show(); }
  if (dlg && dlg.showModal) {
    document.querySelectorAll("[data-gallery]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        current = galleries[btn.getAttribute("data-gallery")]; idx = 0;
        gTitle.textContent = current.title;
        document.querySelector(".gallery-nav").hidden = current.items.length < 2;
        document.querySelector(".gallery-note").hidden = current.items.length < 2;
        show(); dlg.showModal();
      });
    });
    document.getElementById("gallery-close").addEventListener("click", function () { dlg.close(); });
    document.getElementById("gallery-prev").addEventListener("click", function () { step(-1); });
    document.getElementById("gallery-next").addEventListener("click", function () { step(1); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  } else {
    document.querySelectorAll("[data-gallery]").forEach(function (b) { b.hidden = true; });
  }

  // Éclats de lumière derrière la photo, et profondeur au passage de la souris
  var hero = document.getElementById("hero"), cv = document.getElementById("eclats");
  if (hero && cv && !reduce) {
    var x = cv.getContext("2d"), pts = [], vu = true, taille = function () {
      cv.width = hero.clientWidth; cv.height = hero.clientHeight;
      pts = Array.from({ length: Math.min(70, cv.width / 14) }, function () {
        return { x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 1.9 + 0.5, v: Math.random() * 0.28 + 0.06, p: Math.random() * 6.3, c: Math.random() < 0.55 ? "#E8A200" : "#E0468F" };
      });
    };
    taille(); window.addEventListener("resize", taille);
    new IntersectionObserver(function (e) { vu = e[0].isIntersecting; }).observe(hero);
    (function image(ms) {
      requestAnimationFrame(image);
      if (!vu) return;
      x.clearRect(0, 0, cv.width, cv.height);
      pts.forEach(function (p) {
        p.y -= p.v; if (p.y < -4) p.y = cv.height + 4;
        x.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(p.p + (ms || 0) / 1400));
        x.fillStyle = p.c; x.beginPath(); x.arc(p.x + Math.sin(p.p + p.y / 60) * 8, p.y, p.r, 0, 6.3); x.fill();
      });
    })();
    if (matchMedia("(hover:hover)").matches) hero.addEventListener("pointermove", function (e) {
      hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3)); hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    });
  }
  if (!reduce && "IntersectionObserver" in window) {
    var oeil = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("la"); oeil.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll("main section:not(.hero) h2, .miss-photo img, .feature").forEach(function (e) { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("monte"); oeil.observe(e); } });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();

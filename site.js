const $ = (s) => document.querySelector(s);

// ---------- Formations
const FORMATIONS = [
  ['Jeux vidéo', '▶', '#ff8a6e', 'Invente ton héros, tes niveaux et tes règles.', ['Déplacer un personnage au clavier', 'Score, vies et collisions', 'Partager le jeu avec tes amis']],
  ['Python', 'Py', '#ffc21f', 'Le langage idéal pour débuter, et utilisé par les pros.', ['Variables, conditions et boucles', 'Quiz, calculatrice, petit robot', 'Lire et corriger ses erreurs']],
  ['Bureautique', 'WXPA', '#c6f432', 'Word, Excel, PowerPoint et Access pour l’école et le travail.', ['Courriers, CV et exposés avec Word', 'Tableaux, formules et graphiques Excel', 'Un PowerPoint qu’on a envie d’écouter', 'Une base de données avec Access']],
  ['Applications', 'App', '#8fb0ff', 'Une appli mobile ou web, de l’idée au téléphone.', ['Dessiner les écrans', 'Programmer les boutons', 'Tester sur un vrai téléphone']],
  ['Algorithmique', '1→2', '#c6f432', 'Apprendre à penser avant de coder.', ['Découper un gros problème', 'Chercher, trier, compter', 'Préparer examens et concours']],
  ['C++', 'C++', '#8fb0ff', 'Un langage puissant, derrière beaucoup de grands jeux.', ['Les bases, pas à pas', 'Fonctions, tableaux et mémoire', 'Des programmes très rapides']],
  ['Logiciels', '{ }', '#ffc21f', 'Des programmes qui règlent un vrai problème.', ['Comprendre le besoin', 'Gérer un stock, une caisse, une école', 'Enregistrer des données']],
  ['GitHub et hébergement', '↑', '#ff8a6e', 'Garder ton code en sécurité et le mettre en ligne.', ['Sauvegarder avec Git et GitHub', 'Travailler à plusieurs', 'Publier un site sur Render ou GitHub Pages']],
  ['Vibe coding', 'IA', '#c6f432', 'Créer avec l’IA, en comprenant ce qu’elle écrit.', ['Bien expliquer ce qu’on veut', 'Relire, tester et corriger le code', 'Protéger ses mots de passe']],
];
$('#grille').innerHTML = FORMATIONS.map(([n, i, c, t, l]) => `<li><label class="carte"><input type="checkbox" name="f" value="${n}"><span class="icone" style="background:${c}${i.length > 3 ? ';font-size:17px' : ''}" aria-hidden="true">${i}</span><h3>${n}</h3><p>${t}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul><b class="des"></b><span class="choisir" aria-hidden="true"></span></label></li>`).join('');

// Les formations cochées partent avec le lien vers la page d'inscription
let auFormulaire = false;
function compter() {
  const c = [...document.querySelectorAll('#grille input:checked')].map((x) => x.value);
  $('#compte').textContent = c.length > 1 ? `${c.length} choisies` : '1 choisie';
  $('#barre').classList.toggle('oui', c.length > 0 && !auFormulaire);
  document.querySelectorAll('.vers').forEach((l) => (l.href = 'inscription.html' + (c.length ? '?f=' + encodeURIComponent(c.join('|')) : '')));
}
$('#grille').onchange = compter;
compter();
new IntersectionObserver(([e]) => { auFormulaire = e.isIntersecting; compter(); }).observe($('#appel'));

// ---------- Prix de départ, les formations au même prix sont regroupées
function montrerPrix() {
  const groupes = new Map();
  for (const [f, p] of Object.entries(PRIX)) groupes.set(p.join(), [...(groupes.get(p.join()) || []), f]);
  $('#prix').replaceChildren(...[...groupes].map(([p, noms]) => {
    const [ligne, maison] = p.split(','), li = document.createElement('li');
    li.innerHTML = '<h3></h3><p class="heure">En ligne, dès<b></b>par mois</p><p class="mois">À domicile, dès<b></b>par mois</p>';
    li.querySelector('h3').textContent = noms.join(', ');
    li.querySelector('.heure b').textContent = francs(ligne);
    li.querySelector('.mois b').textContent = francs(maison);
    return li;
  }));
  document.querySelectorAll('#grille .carte').forEach((c) => { const p = PRIX[c.querySelector('input').value]; if (p) c.querySelector('.des').textContent = `Dès ${francs(Math.min(...p))} par mois`; });
}
$('.enfant b').textContent = '−' + francs(ENFANT);
if (REMISE) document.querySelectorAll('[data-remise]').forEach((x) => { x.hidden = false; x.querySelector('b').textContent = '−' + francs(REMISE); });
montrerPrix();
chargerPrix().then(montrerPrix);

// ---------- Animations (aucune si l'appareil demande moins de mouvement)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const mots = ['ton jeu.', 'ton appli.', 'ton site.', 'ton CV.'];
  (async () => {
    const z = $('#tape'), pause = (ms) => new Promise((r) => setTimeout(r, ms));
    await pause(2600);
    for (let i = 0; ; i = (i + 1) % mots.length) {
      if (i || z.dataset.fait) for (let n = 5; n <= mots[i].length; n++) { z.textContent = mots[i].slice(0, n); await pause(75); }
      z.dataset.fait = 1; await pause(1700);
      for (let n = mots[i].length; n >= 4; n--) { z.textContent = mots[i].slice(0, n); await pause(28); }
    }
  })();
  const vue = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu-la'); vue.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('main h2, .grille > li, .prix > li, .plateau, #exemple, .portrait, .preuves li').forEach((x) => {
    if (x.getBoundingClientRect().top < innerHeight) return;
    x.classList.add('arrive'); x.style.transitionDelay = ([...x.parentNode.children].indexOf(x) % 3) * 80 + 'ms'; vue.observe(x);
  });
  const image = $('.accroche img');
  if (matchMedia('(hover: hover)').matches) $('.haut').onpointermove = (e) => { image.style.translate = `${(e.clientX / innerWidth - 0.5) * -26}px ${(e.clientY / innerHeight - 0.5) * -18}px`; };
}

// ---------- Entrée discrète de l'espace admin : 5 touches rapides sur le { } du bas de page
let touches = [];
$('#signe').onclick = () => { touches = [...touches.filter((t) => Date.now() - t < 2500), Date.now()]; if (touches.length >= 5) location.href = 'admin.html'; };

// ---------- Mini-jeu
const NIVEAUX = [
  { sol: [1, 1, 0, 1, 0, 1], max: 5, aide: 'Avance d’abord, puis saute par-dessus les trous.' },
  { sol: [1, 0, 1, 0, 1, 0, 1], max: 6, aide: 'Niveau 2 : que des trous !' },
];
let niveau = 0, ordres = [], occupe = false;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const milieu = (i) => ((i + 0.5) * 100) / NIVEAUX[niveau].sol.length + '%';
const ROBOT = '<svg viewBox="0 0 54 70" width="100%" height="100%" aria-hidden="true"><path d="M27 12V5" stroke="#071238" stroke-width="3"/><circle cx="27" cy="5" r="4.5" fill="#c6f432"/><rect x="2" y="22" width="8" height="12" rx="4" fill="#ff5a36"/><rect x="44" y="22" width="8" height="12" rx="4" fill="#ff5a36"/><rect x="6" y="11" width="42" height="33" rx="12" fill="#fff"/><rect x="11" y="16" width="32" height="22" rx="8" fill="#071238"/><rect x="18" y="21" width="5" height="8" rx="2.5" fill="#c6f432"/><rect x="31" y="21" width="5" height="8" rx="2.5" fill="#c6f432"/><path d="M22 32q5 4 10 0" stroke="#c6f432" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="13" y="46" width="28" height="15" rx="7" fill="#fff"/><rect x="14" y="60" width="10" height="10" rx="4" fill="#ff5a36"/><rect x="30" y="60" width="10" height="10" rx="4" fill="#ff5a36"/></svg>';
function dessiner() {
  const { sol } = NIVEAUX[niveau];
  $('#piste').innerHTML = sol.map((s, i) => `<div class="case ${s ? '' : 'trou'}" style="left:${(i * 100) / sol.length}%;width:${100 / sol.length}%"></div>`).join('') + `<div class="piece" style="left:${milieu(sol.length - 1)}"></div><div class="robot" style="left:${milieu(0)}">${ROBOT}</div>`;
}
const ecrire = () => ($('#programme').textContent = ordres.length ? ordres.map((o) => `robot.${o}()`).join('\n') : '# Touche un ordre pour commencer');
function recommencer(message = NIVEAUX[niveau].aide) { ordres = []; dessiner(); ecrire(); $('#verdict').textContent = message; }
document.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => {
  if (occupe) return;
  if (ordres.length >= NIVEAUX[niveau].max) return ($('#verdict').textContent = 'Ton programme est assez long : lance-le !');
  if (!ordres.length) dessiner();
  ordres.push(b.dataset.c); ecrire();
}));
$('#effacer').onclick = () => occupe || recommencer();
$('#lancer').onclick = async () => {
  if (occupe) return;
  if (!ordres.length) return ($('#verdict').textContent = 'Le programme est vide. Ajoute un ordre.');
  occupe = true; dessiner(); await attendre(80);
  const { sol } = NIVEAUX[niveau], robot = $('.robot');
  let p = 0, fin = '';
  for (const [i, o] of ordres.entries()) {
    p += o === 'sauter' ? 2 : 1;
    robot.classList.remove('saut'); void robot.offsetWidth;
    if (o === 'sauter') robot.classList.add('saut');
    robot.style.left = milieu(p); await attendre(560);
    if (!sol[p]) { robot.classList.add('chute'); fin = `Oups, un bug à la ligne ${i + 1}. Change cet ordre et relance : tous les développeurs font ça.`; break; }
    if (p === sol.length - 1) { $('.piece').classList.add('prise'); fin = 'gagné'; break; }
  }
  if (fin === 'gagné' && niveau === 0) {
    $('#verdict').textContent = 'Bravo, ton programme marche ! Le niveau 2 arrive…';
    await attendre(1900); niveau = 1; recommencer();
  } else if (fin === 'gagné') {
    $('#programme').textContent = 'for i in range(3):\n    robot.sauter()';
    $('#verdict').textContent = 'Gagné ! Et voici l’astuce des pros : au lieu d’écrire 3 fois le même ordre, on fait une boucle. C’est du vrai Python.';
    ordres = []; niveau = 0;
  } else $('#verdict').textContent = fin || 'Le robot s’est arrêté avant la pièce. Ajoute un ordre.';
  if (fin !== 'gagné') { /* on garde le programme pour le corriger */ if (fin) { await attendre(700); ordres = ordres.slice(0, Math.max(0, ordres.findIndex((_, i) => !sol[ordres.slice(0, i + 1).reduce((a, o) => a + (o === 'sauter' ? 2 : 1), 0)]))); dessiner(); ecrire(); } }
  occupe = false;
};
recommencer();

// ---------- Vibe coding
$('#trouver').onclick = (e) => {
  $('#exemple').classList.add('vu');
  $('#reponse').textContent = 'Le mot de passe est écrit dans le code ! Toute personne qui lit le fichier peut entrer, et tout le monde a le même. Le programme marche, mais il est dangereux. C’est pour ça qu’on apprend à relire.';
  e.target.hidden = true;
};

// ---------- Avis publiés par la formatrice
fetch(BASE + 'avis?select=prenom,formation,texte&publie=eq.true&order=recu_le.desc&limit=6', { headers: { apikey: CLE } })
  .then((r) => (r.ok ? r.json() : []))
  .then((liste) => {
    if (!liste.length) return;
    for (const a of liste) {
      const f = document.createElement('figure'), q = document.createElement('blockquote'), c = document.createElement('figcaption'), s = document.createElement('span');
      q.textContent = a.texte; c.textContent = a.prenom + ' '; s.textContent = a.formation; c.append(s); f.append(q, c); $('#liste-avis').append(f);
    }
    $('#avis').hidden = false;
  })
  .catch(() => {});


const $ = (s) => document.querySelector(s);
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Le clavier qui chante : une note par lettre
let son;
function note(f, duree = 0.35) {
  try {
    son ??= new (window.AudioContext || window.webkitAudioContext)();
    son.resume();
    const o = son.createOscillator(), g = son.createGain(), t = son.currentTime;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(son.destination); o.start(t); o.stop(t + duree);
  } catch {}
}
const GAMME = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784], TEINTES = ['rouge', 'bleu', 'vert', 'rose'];
const touches = [...'CLAVIKIDS'].map((l, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'touche ' + TEINTES[i % 4]; b.textContent = l; b.style.setProperty('--i', i);
  b.onclick = () => { note(GAMME[i]); appuyer(b); };
  return b;
});
$('#clavier').append(...touches);
function appuyer(b) { b.classList.add('bas'); setTimeout(() => b.classList.remove('bas'), 170); }
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = 'CLAVIKDS'.indexOf(e.key.toUpperCase());
  if (e.key.length === 1 && i >= 0) { const b = touches.find((t) => t.textContent === e.key.toUpperCase()); note(GAMME[touches.indexOf(b)]); appuyer(b); }
});
if (!calme) setInterval(async () => { if (!document.hidden && scrollY < innerHeight) for (const b of touches) { appuyer(b); await attendre(90); } }, 6500);

// ---------- Cours
$('#grille').innerHTML = Object.entries(COURS).map(([n, [t, c, a, p, l]]) => `<li><label class="cours ${c}"><input type="checkbox" value="${n}"><span class="touche ${c}" aria-hidden="true">${t}</span><h3>${n}</h3><small>${['0 à 5 ans', 'Dès 6 ans', 'Dès 12 ans'][a[0]]}</small><p>${p}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul><span class="bas-carte"><span class="des"></span><i aria-hidden="true"></i></span></label></li>`).join('');
let enBas = false;
function compter() {
  const c = [...document.querySelectorAll('#grille input:checked')].map((x) => x.value);
  $('#compte').textContent = c.length > 1 ? `${c.length} cours choisis` : '1 cours choisi';
  $('#barre').classList.toggle('oui', c.length > 0 && !enBas);
  document.querySelectorAll('.vers').forEach((l) => (l.href = 'inscription.html' + (c.length ? '?f=' + encodeURIComponent(c.join('|')) : '')));
}
$('#grille').onchange = (e) => { if (e.target.checked) note(659.3); compter(); };
compter();
new IntersectionObserver(([e]) => { enBas = e.isIntersecting; compter(); }).observe($('#appel'));

// ---------- Prix, les cours au même prix sont regroupés
function montrerPrix() {
  const groupes = new Map();
  for (const f of Object.keys(COURS)) { const k = PRIX[f].join(); groupes.set(k, [...(groupes.get(k) || []), f]); }
  $('#prix').replaceChildren(...[...groupes].map(([p, noms]) => {
    const [ligne, maison] = p.split(','), li = document.createElement('li');
    li.innerHTML = '<h3></h3><p>En ligne, dès<b></b></p><p>À domicile, dès<b></b></p>';
    li.querySelector('h3').textContent = noms.join(', ');
    const b = li.querySelectorAll('b'); b[0].textContent = francs(ligne); b[1].textContent = francs(maison);
    return li;
  }));
  document.querySelectorAll('.cours').forEach((c) => (c.querySelector('.des').textContent = `Dès ${francs(Math.min(...PRIX[c.querySelector('input').value]))}`));
}
$('#r-enfant').textContent = '−' + francs(ENFANT);
$('#r-premier').hidden = !REMISE; $('#r-premier b').textContent = '−' + francs(REMISE);
montrerPrix(); chargerPrix().then(montrerPrix);
$('#contact').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Bonjour Clavikids, je voudrais des informations sur les cours pour enfants.')}`;

// ---------- Apparitions au défilement
if (!calme) {
  const vue = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('la'); vue.unobserve(e.target); setTimeout(() => e.target.classList.remove('arrive', 'la'), 1100); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('main h2, .age, .plateau, .grille > li, .parents .photo, .points li, .prix > li, .cadeau').forEach((x) => { if (x.getBoundingClientRect().top > innerHeight) { x.classList.add('arrive'); vue.observe(x); } });
}

// ---------- Espace privé : 5 touches rapides sur le visage du bas de page
let tapes = [];
$('#signe').onclick = () => { tapes = [...tapes.filter((t) => Date.now() - t < 2500), Date.now()]; if (tapes.length >= 5) location.href = 'admin.html'; };

// ---------- Mini-jeu
const NIVEAUX = [
  { sol: [1, 1, 0, 1, 0, 1], max: 5, aide: 'Avance d’abord, puis saute par-dessus les trous.' },
  { sol: [1, 0, 1, 0, 1, 0, 1], max: 6, aide: 'Niveau 2 : que des trous !' },
];
let niveau = 0, ordres = [], occupe = false;
const milieu = (i) => ((i + 0.5) * 100) / NIVEAUX[niveau].sol.length + '%';
const ROBOT = '<svg viewBox="0 0 54 70" width="100%" height="100%" aria-hidden="true"><path d="M27 12V5" stroke="#2b1647" stroke-width="3"/><circle cx="27" cy="5" r="4.5" fill="#ffd02e"/><rect x="2" y="22" width="8" height="12" rx="4" fill="#ff6b4a"/><rect x="44" y="22" width="8" height="12" rx="4" fill="#ff6b4a"/><rect x="6" y="11" width="42" height="33" rx="12" fill="#fff"/><rect x="11" y="16" width="32" height="22" rx="8" fill="#2b1647"/><rect x="18" y="21" width="5" height="8" rx="2.5" fill="#ffd02e"/><rect x="31" y="21" width="5" height="8" rx="2.5" fill="#ffd02e"/><path d="M22 32q5 4 10 0" stroke="#ffd02e" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="13" y="46" width="28" height="15" rx="7" fill="#fff"/><rect x="14" y="60" width="10" height="10" rx="4" fill="#ff6b4a"/><rect x="30" y="60" width="10" height="10" rx="4" fill="#ff6b4a"/></svg>';
function dessiner() {
  const { sol } = NIVEAUX[niveau];
  $('#piste').innerHTML = sol.map((s, i) => `<div class="case ${s ? '' : 'trou'}" style="left:${(i * 100) / sol.length}%;width:${100 / sol.length}%"></div>`).join('') + `<div class="piece" style="left:${milieu(sol.length - 1)}"></div><div class="robot" style="left:${milieu(0)}">${ROBOT}</div>`;
}
const ecrire = () => ($('#programme').innerHTML = ordres.length ? ordres.map((o) => `<i>${o === 'sauter' ? '⤴ Sauter' : '→ Avancer'}</i>`).join('') : '<span>Ton programme est vide.</span>');
const dire = (t) => ($('#verdict').textContent = t);
function recommencer(message = NIVEAUX[niveau].aide) { ordres = []; dessiner(); ecrire(); dire(message); }
document.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => {
  if (occupe) return;
  if (ordres.length >= NIVEAUX[niveau].max) return dire('Ton programme est assez long : appuie sur Partir !');
  if (!ordres.length) dessiner();
  ordres.push(b.dataset.c); ecrire(); note(b.dataset.c === 'sauter' ? 523.3 : 392, 0.18);
}));
$('#effacer').onclick = () => occupe || recommencer();
$('#lancer').onclick = async () => {
  if (occupe) return;
  if (!ordres.length) return dire('Choisis d’abord un ordre.');
  occupe = true; dessiner(); await attendre(80);
  const { sol } = NIVEAUX[niveau], robot = $('.robot');
  let p = 0, fin = '', faute = -1;
  for (const [i, o] of ordres.entries()) {
    p += o === 'sauter' ? 2 : 1;
    robot.classList.remove('saut'); void robot.offsetWidth;
    if (o === 'sauter') robot.classList.add('saut');
    robot.style.left = milieu(p); note(300 + 60 * i, 0.15); await attendre(560);
    if (!sol[p]) { robot.classList.add('chute'); note(130, 0.5); faute = i; fin = `Oups, un trou à l’ordre ${i + 1} ! Change-le et recommence. Tous les codeurs se trompent.`; break; }
    if (p === sol.length - 1) { $('.piece').classList.add('prise'); fin = 'gagné'; break; }
  }
  if (fin === 'gagné') {
    [523.3, 659.3, 784].forEach((f, i) => setTimeout(() => note(f), i * 120)); confettis(30);
    if (!niveau) { dire('Bravo ! Le niveau 2 arrive…'); await attendre(1900); niveau = 1; recommencer(); }
    else { $('#programme').innerHTML = '<pre>for i in range(3):\n    robot.sauter()</pre>'; dire('Gagné ! L’astuce des grands : au lieu d’écrire 3 fois « sauter », on fait une boucle. C’est du vrai Python.'); ordres = []; niveau = 0; }
  } else {
    dire(fin || 'Le robot s’est arrêté avant la pièce. Ajoute un ordre.');
    if (faute >= 0) { await attendre(700); ordres = ordres.slice(0, faute); dessiner(); ecrire(); }
  }
  occupe = false;
};
recommencer();

// ---------- Avis publiés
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


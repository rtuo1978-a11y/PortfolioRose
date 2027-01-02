// Adresse publique de la base des inscriptions. Cette clé est faite pour être visible :
// elle permet seulement d'ajouter une inscription ou un avis, jamais de lire les inscriptions.
const BASE = 'https://bqnssnfzylimgyyxeuaq.supabase.co/rest/v1/';
const CLE = 'sb_publishable_FSysJDV9k-wfGmcy7HVSTg_EHFT0jfA';
// Numéro WhatsApp du site, avec l'indicatif et sans espace, ex. '2250700000000'. Vide = pas de bouton.
const WHATSAPP = '2250700091152';

// Cours proposés aux enfants : [touche, couleur, âges, phrase, ce qu'on y fait]
const AGES = ['0-5 ans', '6-11 ans', '12-15 ans'];
const COURS = {
  'Éveil numérique': ['☺', 'rose', [0], 'Toucher, reconnaître, s’amuser avec un adulte.', ['Couleurs, sons et formes', 'Tenir la souris, trouver les lettres', 'Beaucoup de jeux sans écran']],
  'Algorithmique': ['↑→', 'vert', [1, 2], 'Donner des ordres à un robot, dans le bon ordre.', ['Labyrinthes et énigmes', 'Répéter, choisir, compter', 'Trouver l’erreur et la réparer']],
  'Jeux vidéo': ['▶', 'rouge', [1, 2], 'Inventer un héros, des niveaux et des règles.', ['Faire bouger un personnage', 'Score, vies et pièges', 'Jouer avec ses amis']],
  'Bureautique': ['W', 'bleu', [1, 2], 'Faire de beaux exposés pour l’école.', ['Écrire avec Word', 'Présenter avec PowerPoint', 'Compter avec Excel']],
  'Python': ['Py', 'jaune', [1, 2], 'Un vrai langage, avec des mots faciles.', ['Quiz et calculatrice', 'Dessins faits par le code', 'Lire ses erreurs']],
  'Applications': ['App', 'vert', [2], 'Créer une appli, de l’idée au téléphone.', ['Dessiner les écrans', 'Programmer les boutons', 'L’essayer pour de vrai']],
  'Vibe coding': ['IA', 'rose', [2], 'Créer avec l’IA, et comprendre ce qu’elle écrit.', ['Bien expliquer son idée', 'Relire et corriger', 'Protéger ses secrets']],
};
// Prix de départ par mois, en francs : [en ligne, à domicile]. Ceux de la base (espace privé) les remplacent.
let PRIX = { 'Éveil numérique': [30000, 35000], 'Algorithmique': [30000, 35000], 'Jeux vidéo': [85000, 90000], 'Bureautique': [30000, 35000], 'Python': [30000, 35000], 'Applications': [80000, 85000], 'Vibe coding': [35000, 40000] };
// Remise sur le premier mois de la première inscription, en francs. Mettre 0 pour l'arrêter.
const REMISE = 5000;
// Réduction des moins de 12 ans, par mois et par cours, en francs.
const ENFANT = 10000;
const moinsDe12 = (age) => ['Moins de 12 ans', '0-5 ans', '6-10 ans', '6-11 ans'].includes(age);
const francs = (n) => Number(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + '\u00a0F';
const chargerPrix = () => fetch(BASE + 'prix?select=formation,en_ligne,domicile&order=ordre', { headers: { apikey: CLE } })
  .then((r) => (r.ok ? r.json() : [])).then((l) => { if (l.length) PRIX = Object.assign(PRIX, Object.fromEntries(l.map((p) => [p.formation, [p.en_ligne, p.domicile]]))); }).catch(() => {});

async function envoyer(table, donnees) {
  const r = await fetch(BASE + table, {
    method: 'POST',
    headers: { apikey: CLE, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify(donnees),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}

function confettis(combien = 46) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < combien; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${['#ff6b4a', '#ffd02e', '#4fd18b', '#39b6ff', '#ff9ecf'][i % 5]};animation-delay:${Math.random() * 0.6}s;--x:${Math.random() * 200 - 100}px;--t:${Math.random() * 1000 - 500}deg`;
    c.onanimationend = () => c.remove();
    document.body.append(c);
  }
}

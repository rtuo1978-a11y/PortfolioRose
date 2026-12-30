// Adresse publique de la base des inscriptions. Cette clé est faite pour être visible :
// elle permet seulement d'ajouter une inscription ou un avis, jamais de lire les inscriptions.
const BASE = 'https://bqnssnfzylimgyyxeuaq.supabase.co/rest/v1/';
const CLE = 'sb_publishable_FSysJDV9k-wfGmcy7HVSTg_EHFT0jfA';
// Numéro WhatsApp de la formatrice, avec l'indicatif et sans espace, ex. '2250700000000'. Vide = pas de bouton.
const WHATSAPP = '2250700091152';

// Prix de départ par mois, en francs : [en ligne, à domicile]. Ceux de la base (espace admin) les remplacent.
let PRIX = {
  'Bureautique': [30000, 35000], 'Algorithmique': [30000, 35000], 'Python': [30000, 35000], 'C++': [30000, 35000], 'GitHub et hébergement': [30000, 35000], 'Vibe coding': [30000, 35000],
  'Applications': [80000, 85000], 'Logiciels': [80000, 85000], 'Jeux vidéo': [85000, 90000],
};
// Remise offerte sur le premier mois de la première inscription, en francs. Mettre 0 pour l'arrêter.
const REMISE = 5000;
// Réduction des moins de 12 ans, par mois et par formation, en francs.
const ENFANT = 10000;
const AGE_ENFANT = 'Moins de 12 ans';
const francs = (n) => Number(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + '\u00a0F';
const chargerPrix = () => fetch(BASE + 'prix?select=formation,en_ligne,domicile&order=ordre', { headers: { apikey: CLE } })
  .then((r) => (r.ok ? r.json() : [])).then((l) => { if (l.length) PRIX = Object.fromEntries(l.map((p) => [p.formation, [p.en_ligne, p.domicile]])); }).catch(() => {});

async function envoyer(table, donnees) {
  const r = await fetch(BASE + table, {
    method: 'POST',
    headers: { apikey: CLE, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify(donnees),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}

// Adresse publique de la base des inscriptions. Cette clé est faite pour être visible :
// elle permet seulement d'ajouter une inscription ou un avis, jamais de lire les inscriptions.
const BASE = 'https://bqnssnfzylimgyyxeuaq.supabase.co/rest/v1/';
const CLE = 'sb_publishable_FSysJDV9k-wfGmcy7HVSTg_EHFT0jfA';
// Numéro WhatsApp de la formatrice, avec l'indicatif et sans espace, ex. '2250700000000'. Vide = pas de bouton.
const WHATSAPP = '';

async function envoyer(table, donnees) {
  const r = await fetch(BASE + table, {
    method: 'POST',
    headers: { apikey: CLE, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify(donnees),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}

const $ = (s) => document.querySelector(s);
const PHOTOS = ['18797675/pexels-photo-18797675.jpeg', '11025020/pexels-photo-11025020.jpeg', '5896689/pexels-photo-5896689.jpeg'], CADRE = ['80%', '62%', '78%'];
const params = new URLSearchParams(location.search), deja = (params.get('f') || '').split('|');
const puces = (zone, nom, type, liste, avant = () => '', apres = () => '') => ($(zone).innerHTML = liste.map((v, i) => `<label class="puce">${avant(i)}<input type="${type}" name="${nom}" value="${v}"${deja.includes(v) ? ' checked' : ''}><span>${apres(v) ? `<b>${v}</b><small>${apres(v)}</small>` : v}</span></label>`).join(''));
puces('#ages', 'tranche_age', 'radio', AGES, (i) => `<span class="photo"><img src="https://images.pexels.com/photos/${PHOTOS[i]}?auto=compress&cs=tinysrgb&w=500" alt="" style="object-position:${CADRE[i]} 50%"></span>`);
puces('#puces', 'formation', 'checkbox', Object.keys(COURS), undefined, (v) => COURS[v][3]);
puces('#lieux', 'cours', 'radio', ['À domicile', 'En ligne', 'Je ne sais pas encore']);
const age = () => document.querySelector('#ages input:checked')?.value;
// On montre seulement les cours faits pour l'âge choisi
function trier() {
  const n = AGES.indexOf(age());
  $('#choix-cours').hidden = n < 0;
  document.querySelectorAll('#puces .puce').forEach((p) => { const c = p.querySelector('input'); p.hidden = n >= 0 && !COURS[c.value][2].includes(n); if (p.hidden) c.checked = false; });
  const vus = [...document.querySelectorAll('#puces .puce:not([hidden]) input')];
  if (n >= 0 && vus.length === 1) vus[0].checked = true;
}
const a0 = document.querySelectorAll('#ages input')[params.get('a') ?? -1];
if (a0) a0.checked = true;
trier();
const choisies = () => [...document.querySelectorAll('#puces input:checked')].map((x) => x.value);

// Le formulaire avance en trois étapes
const ETAPES = ['l’âge et le cours', 'le lieu et le prix', 'vos coordonnées'];
let etape = 0;
function aller(n, defiler = true) {
  etape = n;
  document.querySelectorAll('.etape').forEach((e, i) => (e.hidden = i !== n));
  document.querySelectorAll('.traits i').forEach((e, i) => e.classList.toggle('fait', i <= n));
  $('#titre-etape').textContent = `Étape ${n + 1} sur 3 : ${ETAPES[n]}`;
  $('#retour').hidden = !n;
  $('#form [type=submit]').textContent = n < 2 ? 'Continuer' : 'Envoyer l’inscription';
  $('#erreur').textContent = '';
  if (defiler) { $('#zone-form').scrollIntoView({ block: 'start' }); $('#titre-etape').focus({ preventScroll: true }); }
}
$('#retour').onclick = () => aller(etape - 1);
aller(0, false);

// Prix de départ des formations choisies, puis le montant proposé par l'élève
const montant = () => Number(($('[name=budget]').value || '').replace(/\D/g, ''));
function devis() {
  const f = choisies().filter((x) => PRIX[x]), lieu = document.querySelector('#lieux input:checked')?.value, z = $('#devis');
  const enfant = moinsDe12(age());
  const tarif = (x) => PRIX[x].map((p) => Math.max(0, p - (enfant ? ENFANT : 0)));
  const somme = (i) => f.reduce((t, x) => t + tarif(x)[i], 0);
  const texte = (a, b) => (lieu === 'En ligne' ? francs(a) : lieu === 'À domicile' ? francs(b) : `${francs(a)} en ligne, ${francs(b)} à domicile`);
  z.innerHTML = '';
  if (!f.length) { z.innerHTML = '<p class="vide">Choisissez un cours pour voir son prix.</p>'; $('#conseil').textContent = ''; return; }
  const ul = document.createElement('ul');
  for (const x of f) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = 'dès ' + texte(...tarif(x)); li.append(x, b); ul.append(li); }
  z.append(ul);
  const t = document.createElement('p'); t.className = 'total';
  t.textContent = f.length > 1 ? `Ensemble, à partir de ${texte(somme(0), somme(1))} par mois` : 'Prix de départ, par mois';
  z.append(t);
  const autocollant = (classe, montant, mots) => {
    const c = document.createElement('div'), s = document.createElement('b'), p = document.createElement('p');
    c.className = classe; s.textContent = '−' + francs(montant); p.textContent = mots; c.append(s, p); z.append(c);
  };
  if (enfant) autocollant('cadeau un', ENFANT, `Déjà compté : ${francs(ENFANT)} de moins par mois et par cours avant 12 ans.`);
  const nego = document.querySelector('[name=accordprix]:checked')?.value === 'non';
  if (REMISE && !nego) autocollant('cadeau', REMISE, `Première inscription : le premier mois passe à ${texte(somme(0) - REMISE, somme(1) - REMISE)}.`);
  const m = montant(), depart = somme(lieu === 'À domicile' ? 1 : 0);
  $('#conseil').textContent = m >= 1000 && m < depart ? `C’est moins que le prix de départ (${francs(depart)}). Vous pouvez quand même envoyer, on en parlera.` : '';
}
$('[name=budget]').addEventListener('input', (e) => { const n = montant(); e.target.value = n ? n.toLocaleString('fr-FR').replace(/\s/g, ' ') : ''; });
$('#form').addEventListener('input', (e) => {
  $('#erreur').textContent = '';
  if (e.target.name === 'tranche_age') trier();
  if (e.target.name === 'accordprix') { $('#nego').hidden = e.target.value !== 'non'; if (e.target.value === 'non') $('[name=budget]').focus(); }
  if (['formation', 'cours', 'tranche_age', 'accordprix', 'budget'].includes(e.target.name)) devis();
});
devis();
chargerPrix().then(devis);

// Le message WhatsApp que le parent envoie après l'inscription
function messageWhatsApp({ nom, age, formations, cours, habitation, propose }) {
  const lignes = [
    'Bonjour Clavikids,',
    `Je vous contacte pour une formation en informatique. Je viens d’inscrire mon enfant, ${nom} (${age}), sur votre site.`,
    `Cours : ${formations.join(', ')}\nLieu : ${cours === 'Je ne sais pas encore' ? 'à décider ensemble' : cours.toLowerCase()}\nLieu d’habitation : ${habitation}${propose ? `\nPrix proposé : ${francs(propose)} par mois` : ''}`,
    'Quand pouvons-nous en parler ? Merci.',
  ];
  return lignes.join('\n\n');
}

$('#form').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), formations = choisies(), v = (k) => (d[k] || '').trim();
  const probleme = [
    () => (
    !d.tranche_age ? ['Choisissez l’âge de l’enfant.', '#ages input'] :
    !formations.length ? ['Choisissez au moins un cours.', '#puces .puce:not([hidden]) input'] :
    null),
    () => (
    !d.cours ? ['Choisissez où auront lieu les cours.', '#lieux input'] :
    !d.accordprix ? ['Dites-nous si le prix vous va, ou si vous voulez négocier.', '[name=accordprix]'] :
    d.accordprix === 'non' && (montant() < 1000 || montant() > 5000000) ? ['Écrivez le montant que vous proposez par mois, ex. 30 000.', '[name=budget]'] :
    null),
    () => (
    v('nom').length < 2 ? ['Écrivez le prénom et le nom de l’enfant.', '[name=nom]'] :
    v('habitation').length < 2 ? ['Écrivez la commune ou le quartier.', '[name=habitation]'] :
    !/^[0-9+ ().-]{8,20}$/.test(v('telephone')) ? ['Vérifiez le numéro de téléphone.', '[name=telephone]'] :
    !d.accord ? ['Cochez la case d’accord pour que nous puissions vous contacter.', '[name=accord]'] : null),
  ][etape]();
  $('#erreur').textContent = probleme ? probleme[0] : '';
  if (probleme) return f.querySelector(probleme[1]).focus();
  if (etape < 2) return aller(etape + 1);
  const b = f.querySelector('[type=submit]');
  const nego = d.accordprix === 'non', montantEnvoye = montant();
  b.disabled = true; b.textContent = 'Envoi…';
  try {
    if (!d.site) await envoyer('inscriptions', { nom: v('nom'), habitation: v('habitation'), telephone: v('telephone'), tranche_age: d.tranche_age, formations, cours: d.cours, negocie: nego, budget: nego ? montantEnvoye : null, negociation: nego ? v('negociation') || null : null, remise: nego ? 0 : REMISE, message: v('message') || null, accord: true });
    const m = document.createElement('div');
    m.className = 'merci'; m.tabIndex = -1;
    m.innerHTML = '<h2></h2><p></p>';
    m.querySelector('h2').textContent = `Bienvenue, ${v('nom').split(/\s+/)[0]} !`;
    m.querySelector('p').textContent = `Nous vous rappelons bientôt au ${v('telephone')} pour : ${formations.join(', ')}. ${nego ? `Vous proposez ${francs(montantEnvoye)} par mois : on en parle au téléphone.` : REMISE ? `La remise de ${francs(REMISE)} est notée pour le premier mois.` : ''}`;
    const a = document.createElement('a');
    a.className = 'touche vert';
    if (WHATSAPP) {
      const texte = messageWhatsApp({ nom: v('nom'), age: d.tranche_age, formations, cours: d.cours, habitation: v('habitation'), propose: nego && montantEnvoye });
      const aide = document.createElement('p'), bulle = document.createElement('div');
      aide.textContent = 'Votre message WhatsApp est déjà écrit. Appuyez sur le bouton, puis sur envoyer.';
      bulle.className = 'bulle'; bulle.textContent = texte;
      m.append(aide, bulle);
      a.textContent = 'Envoyer sur WhatsApp'; a.target = '_blank'; a.rel = 'noopener';
      a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texte)}`;
    } else { a.textContent = 'Jouer avec le robot'; a.href = 'index.html#jeu'; }
    m.append(a);
    $("#zone-form").replaceChildren(m); $('#zone-form').scrollIntoView({ block: 'start' }); m.focus({ preventScroll: true }); confettis();
  } catch {
    $('#erreur').textContent = 'L’envoi n’a pas marché. Vérifiez votre connexion et réessayez.';
    b.disabled = false; b.textContent = 'Envoyer l’inscription';
  }
};

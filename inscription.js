const $ = (s) => document.querySelector(s);
const FORMATIONS = {
  'Bureautique': 'Word, Excel, PowerPoint, Access', 'Jeux vidéo': 'Crée ton propre jeu', 'Python': 'Le langage idéal pour débuter',
  'Applications': 'Crée une appli pour téléphone', 'Algorithmique': 'Apprends la logique des programmes', 'C++': 'Un langage rapide et puissant',
  'Logiciels': 'Crée un programme pour ordinateur', 'GitHub et hébergement': 'Mets tes projets en ligne', 'Vibe coding': 'Crée avec l’aide de l’IA',
};
const deja = (new URLSearchParams(location.search).get('f') || '').split('|');
const puces = (zone, nom, type, liste) => ($(zone).innerHTML = liste.map((v) => `<label class="puce"><input type="${type}" name="${nom}" value="${v}"${deja.includes(v) ? ' checked' : ''}><span><b>${v}</b>${FORMATIONS[v] ? `<small>${FORMATIONS[v]}</small>` : ''}</span></label>`).join(''));
puces('#puces', 'formation', 'checkbox', Object.keys(FORMATIONS));
puces('#ages', 'tranche_age', 'radio', [AGE_ENFANT, '12-14 ans', '15-17 ans', '18 ans et plus']);
puces('#lieux', 'cours', 'radio', ['À domicile', 'En ligne', 'Je ne sais pas encore']);
const choisies = () => [...document.querySelectorAll('#puces input:checked')].map((x) => x.value);

// Le formulaire avance en trois étapes
const ETAPES = ['ta formation', 'l’élève et le prix', 'tes coordonnées'];
let etape = 0;
function aller(n, defiler = true) {
  etape = n;
  document.querySelectorAll('.etape').forEach((e, i) => (e.hidden = i !== n));
  document.querySelectorAll('.traits i').forEach((e, i) => e.classList.toggle('fait', i <= n));
  $('#titre-etape').textContent = `Étape ${n + 1} sur 3 : ${ETAPES[n]}`;
  $('#retour').hidden = !n;
  $('#form [type=submit]').textContent = n < 2 ? 'Continuer' : 'Envoyer mon inscription';
  $('#erreur').textContent = '';
  if (defiler) { $('#zone-form').scrollIntoView({ block: 'start' }); $('#titre-etape').focus({ preventScroll: true }); }
}
$('#retour').onclick = () => aller(etape - 1);
aller(0, false);

// Prix de départ des formations choisies, puis le montant proposé par l'élève
const montant = () => Number(($('[name=budget]').value || '').replace(/\D/g, ''));
function devis() {
  const f = choisies().filter((x) => PRIX[x]), lieu = document.querySelector('#lieux input:checked')?.value, z = $('#devis');
  const enfant = document.querySelector('#ages input:checked')?.value === AGE_ENFANT;
  const tarif = (x) => PRIX[x].map((p) => Math.max(0, p - (enfant ? ENFANT : 0)));
  const somme = (i) => f.reduce((t, x) => t + tarif(x)[i], 0);
  const texte = (a, b) => (lieu === 'En ligne' ? francs(a) : lieu === 'À domicile' ? francs(b) : `${francs(a)} en ligne, ${francs(b)} à domicile`);
  z.innerHTML = '';
  if (!f.length) { z.innerHTML = '<p class="vide">Choisis une formation pour voir son prix.</p>'; $('#conseil').textContent = ''; return; }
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
  if (enfant) autocollant('remise enfant', ENFANT, `Tarif enfant déjà compté : ${francs(ENFANT)} de moins par mois et par formation.`);
  const nego = document.querySelector('[name=accordprix]:checked')?.value === 'non';
  if (REMISE && !nego) autocollant('remise', REMISE, `Première inscription : ton premier mois passe à ${texte(somme(0) - REMISE, somme(1) - REMISE)}.`);
  const m = montant(), depart = somme(lieu === 'À domicile' ? 1 : 0);
  $('#conseil').textContent = m >= 1000 && m < depart ? `C’est moins que le prix de départ (${francs(depart)}). Tu peux quand même envoyer, on en parlera.` : '';
}
$('[name=budget]').addEventListener('input', (e) => { const n = montant(); e.target.value = n ? n.toLocaleString('fr-FR').replace(/\s/g, ' ') : ''; });
$('#form').addEventListener('input', (e) => {
  $('#erreur').textContent = '';
  if (e.target.name === 'accordprix') { $('#nego').hidden = e.target.value !== 'non'; if (e.target.value === 'non') $('[name=budget]').focus(); }
  if (['formation', 'cours', 'tranche_age', 'accordprix', 'budget'].includes(e.target.name)) devis();
});
devis();
chargerPrix().then(devis);

function confettis() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${['#19e68c', '#c6f432', '#ffc21f', '#ff5a36', '#8fb0ff'][i % 5]};animation-delay:${Math.random() * 0.6}s;--x:${Math.random() * 200 - 100}px;--t:${Math.random() * 1000 - 500}deg`;
    c.onanimationend = () => c.remove();
    document.body.append(c);
  }
}

// Le message que l'élève (ou son parent) envoie à la formatrice après l'inscription
function messageWhatsApp({ nom, adulte, age, formations, cours, habitation, propose }) {
  const lignes = [
    'Bonjour Goyéli Rose,',
    `Je vous contacte pour une formation en informatique. ${adulte ? `Je m’appelle ${nom} et je viens de m’inscrire sur votre site.` : `Je viens d’inscrire ${nom} (${age.toLowerCase()}) sur votre site.`}`,
    `${formations.length > 1 ? 'Formations' : 'Formation'} : ${formations.join(', ')}\nCours : ${cours === 'Je ne sais pas encore' ? 'à décider ensemble' : cours.toLowerCase()}\nLieu d’habitation : ${habitation}${propose ? `\nPrix proposé : ${francs(propose)} par mois` : ''}`,
    'Quand pouvons-nous en parler ? Merci.',
  ];
  return lignes.join('\n\n');
}

$('#form').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), formations = choisies(), v = (k) => (d[k] || '').trim();
  const probleme = [
    () => (
    !formations.length ? ['Choisis au moins une formation.', '#puces input'] :
    null),
    () => (
    !d.tranche_age ? ['Choisis l’âge de l’élève.', '#ages input'] :
    !d.cours ? ['Dis-moi où tu veux suivre les cours.', '#lieux input'] :
    !d.accordprix ? ['Dis-moi si le prix te va, ou si tu veux négocier.', '[name=accordprix]'] :
    d.accordprix === 'non' && (montant() < 1000 || montant() > 5000000) ? ['Écris le montant que tu proposes par mois, ex. 30 000.', '[name=budget]'] :
    null),
    () => (
    v('nom').length < 2 ? ['Écris le nom de l’élève.', '[name=nom]'] :
    v('habitation').length < 2 ? ['Écris la commune ou le quartier.', '[name=habitation]'] :
    !/^[0-9+ ().-]{8,20}$/.test(v('telephone')) ? ['Vérifie le numéro de téléphone.', '[name=telephone]'] :
    !d.accord ? ['Coche la case d’accord pour que je puisse te contacter.', '[name=accord]'] : null),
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
    m.innerHTML = '<h3>C’est noté, <em></em></h3><p></p>';
    m.querySelector('em').textContent = v('nom').split(/\s+/)[0] + ' !';
    m.querySelector('p').textContent = `Je te rappelle bientôt au ${v('telephone')} pour ${formations.join(', ')}. ${nego ? `Tu proposes ${francs(montantEnvoye)} par mois : on négocie au téléphone.` : REMISE ? `Ta remise de ${francs(REMISE)} est notée pour le premier mois.` : ''}`;
    const a = document.createElement('a');
    a.className = 'bouton';
    if (WHATSAPP) {
      const texte = messageWhatsApp({ nom: v('nom'), adulte: d.tranche_age === '18 ans et plus', age: d.tranche_age, formations, cours: d.cours, habitation: v('habitation'), propose: nego && montantEnvoye });
      const aide = document.createElement('p'), bulle = document.createElement('div');
      aide.textContent = 'Ton message WhatsApp est déjà écrit. Appuie sur le bouton, puis sur envoyer.';
      bulle.className = 'bulle'; bulle.textContent = texte;
      m.append(aide, bulle);
      a.textContent = 'Envoyer sur WhatsApp'; a.target = '_blank'; a.rel = 'noopener';
      a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texte)}`;
    } else { a.textContent = 'Essayer le mini-jeu'; a.href = 'index.html#jeu'; }
    m.append(a);
    $("#zone-form").replaceChildren(m); $('#zone-form').scrollIntoView({ block: 'start' }); m.focus({ preventScroll: true }); confettis();
  } catch {
    $('#erreur').textContent = 'L’envoi n’a pas marché. Vérifie ta connexion et réessaie, ou écris à rtuo1978@gmail.com.';
    b.disabled = false; b.textContent = 'Envoyer mon inscription';
  }
};

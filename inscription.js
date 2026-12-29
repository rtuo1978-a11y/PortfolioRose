const $ = (s) => document.querySelector(s);
const NOMS = ['Bureautique', 'Jeux vidéo', 'Python', 'Applications', 'Algorithmique', 'C++', 'Logiciels', 'GitHub et hébergement', 'Vibe coding'];
const deja = (new URLSearchParams(location.search).get('f') || '').split('|');
const puces = (zone, nom, type, liste) => ($(zone).innerHTML = liste.map((v) => `<label class="puce"><input type="${type}" name="${nom}" value="${v}"${deja.includes(v) ? ' checked' : ''}>${v}</label>`).join(''));
puces('#puces', 'formation', 'checkbox', NOMS);
puces('#ages', 'tranche_age', 'radio', ['6-10 ans', '11-14 ans', '15-17 ans', '18 ans et plus']);
puces('#lieux', 'cours', 'radio', ['À domicile', 'En ligne', 'Je ne sais pas encore']);
const choisies = () => [...document.querySelectorAll('#puces input:checked')].map((x) => x.value);

// Le programme s'écrit pendant que l'élève remplit le formulaire
function programme() {
  const d = Object.fromEntries(new FormData($('#form'))), f = choisies(), zone = $('#console');
  const lignes = [['formations', f.length ? '[' + f.map((x) => `"${x}"`).join(', ') + ']' : ''], ['eleve', d.nom && `"${d.nom.trim()}"`], ['habite', d.habitation && `"${d.habitation.trim()}"`], ['telephone', d.telephone && '"•••"'], ['age', d.tranche_age && `"${d.tranche_age}"`], ['cours', d.cours && `"${d.cours}"`]];
  zone.replaceChildren(...lignes.map(([k, v]) => {
    const l = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i');
    b.textContent = k; i.textContent = v || '…'; l.append(b, ' = ', i); return l;
  }));
  [...zone.children].findLast((l, n) => n === 0 || lignes[n][1]).className = 'derniere';
  $('#jauge').style.width = (lignes.filter((l) => l[1]).length / lignes.length) * 100 + '%';
}
$('#form').addEventListener('input', programme);
programme();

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

$('#form').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), formations = choisies(), v = (k) => (d[k] || '').trim();
  const probleme =
    !formations.length ? ['Choisis au moins une formation.', '#puces input'] :
    v('nom').length < 2 ? ['Écris le nom de l’élève.', '[name=nom]'] :
    v('habitation').length < 2 ? ['Écris la commune ou le quartier.', '[name=habitation]'] :
    !/^[0-9+ ().-]{8,20}$/.test(v('telephone')) ? ['Vérifie le numéro de téléphone.', '[name=telephone]'] :
    !d.tranche_age ? ['Choisis l’âge de l’élève.', '#ages input'] :
    !d.cours ? ['Dis-moi où tu veux suivre les cours.', '#lieux input'] :
    !d.accord ? ['Coche la case d’accord pour que je puisse te contacter.', '[name=accord]'] : null;
  $('#erreur').textContent = probleme ? probleme[0] : '';
  if (probleme) return f.querySelector(probleme[1]).focus();
  const b = f.querySelector('[type=submit]');
  b.disabled = true; b.textContent = 'Envoi…';
  try {
    if (!d.site) await envoyer('inscriptions', { nom: v('nom'), habitation: v('habitation'), telephone: v('telephone'), tranche_age: d.tranche_age, formations, cours: d.cours, message: v('message') || null, accord: true });
    const m = document.createElement('div');
    m.className = 'merci'; m.tabIndex = -1;
    m.innerHTML = '<h3>C’est noté, <em></em></h3><p></p>';
    m.querySelector('em').textContent = v('nom').split(/\s+/)[0] + ' !';
    m.querySelector('p').textContent = `Je te rappelle bientôt au ${v('telephone')} pour : ${formations.join(', ')}.`;
    const a = document.createElement('a');
    a.className = 'bouton';
    if (WHATSAPP) { a.textContent = 'M’écrire sur WhatsApp'; a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Bonjour, je viens de m’inscrire sur le site des formations.')}`; }
    else { a.textContent = 'Essayer le mini-jeu'; a.href = 'index.html#jeu'; }
    m.append(a);
    $('#zone-form').replaceChildren(m); m.focus(); confettis();
  } catch {
    $('#erreur').textContent = 'L’envoi n’a pas marché. Vérifie ta connexion et réessaie, ou écris à rtuo1978@gmail.com.';
    b.disabled = false; b.textContent = 'Envoyer mon inscription';
  }
};

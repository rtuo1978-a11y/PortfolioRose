const $ = (s) => document.querySelector(s);
const RACINE = BASE.replace('/rest/v1/', '');
const lireSession = () => { try { return JSON.parse(localStorage.getItem('session-formatrice')); } catch { return null; } };
const garder = (s) => { session = s; try { s ? localStorage.setItem('session-formatrice', JSON.stringify(s)) : localStorage.removeItem('session-formatrice'); } catch {} };
let session = lireSession(), onglet = 'inscriptions';

async function jeton(type, corps) {
  const r = await fetch(`${RACINE}/auth/v1/token?grant_type=${type}`, { method: 'POST', headers: { apikey: CLE, 'content-type': 'application/json' }, body: JSON.stringify(corps) });
  if (!r.ok) throw Object.assign(new Error('auth'), { statut: r.status });
  const s = await r.json();
  garder({ acces: s.access_token, suite: s.refresh_token, fin: Date.now() + s.expires_in * 1000 });
}
let enCours = null;
async function api(chemin, options = {}) {
  if (!session) throw Object.assign(new Error('auth'), { statut: 401 });
  if (session.fin < Date.now() + 60000) await (enCours ??= jeton('refresh_token', { refresh_token: session.suite }).finally(() => (enCours = null)));
  const r = await fetch(RACINE + chemin, { ...options, headers: { apikey: CLE, authorization: 'Bearer ' + session.acces, 'content-type': 'application/json', ...options.headers } });
  if (!r.ok) throw Object.assign(new Error('api'), { statut: r.status });
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const table = (chemin, methode = 'GET', corps, entetes) => api('/rest/v1/' + chemin, { method: methode, body: corps && JSON.stringify(corps), headers: entetes });

const el = (balise, classe, texte, props = {}) => { const e = document.createElement(balise); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return Object.assign(e, props); };
const quand = (d) => new Date(d).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const international = (t) => { const n = t.replace(/\D/g, '').replace(/^00/, ''); return t.trim().startsWith('+') || t.trim().startsWith('00') || n.length > 10 ? n : '225' + n; };
const numero = (i) => i.telephone.replace(/\D/g, '').slice(-8);
const ligne = (titre, texte) => { const p = el('p'); p.append(el('b', '', titre + ' : '), texte); return p; };
const effacer = (nom, qui, fiche, id) => el('button', 'mini rouge', 'Supprimer', { type: 'button', onclick: async () => { if (confirm(`Supprimer ${qui} ? On ne pourra pas revenir en arrière.`)) await agir(() => table(`${nom}?id=eq.${id}`, 'DELETE'), () => fiche.remove()); } });
async function agir(f, apres) { try { await f(); apres?.(); } catch (e) { probleme(e); } }
function probleme(e) {
  if (e.statut === 400 || e.statut === 401 || e.statut === 403) { garder(null); montrer(); $('#refus').textContent = 'Reconnecte-toi, ta session est finie.'; }
  else alert('Ça n’a pas marché. Vérifie ta connexion et réessaie.');
}

const VUES = {
  async inscriptions(z) {
    const l = await table('inscriptions?select=*&order=recue_le.desc&limit=300');
    await chargerPrix();
    const depart = (i) => { const s = (k) => francs(i.formations.reduce((t, f) => t + Math.max(0, (PRIX[f]?.[k] || 0) - (i.tranche_age === AGE_ENFANT ? ENFANT : 0)), 0)); return i.cours === 'En ligne' ? s(0) : i.cours === 'À domicile' ? s(1) : `${s(0)} en ligne, ${s(1)} à domicile`; };
    const n = l.filter((x) => x.suivi === 'À rappeler').length;
    $('#titre').textContent = n ? `${n} à rappeler` : 'Inscriptions'; document.title = n ? `(${n}) Mes inscriptions` : 'Mes inscriptions';
    z.replaceChildren(...l.map((i) => {
      const f = el('article', 'fiche' + (i.suivi === 'À rappeler' ? ' neuve' : '')), g = el('div', 'gestes');
      const s = el('select', '', null, { ariaLabel: 'Suivi', onchange: () => agir(() => table(`inscriptions?id=eq.${i.id}`, 'PATCH', { suivi: s.value }), rafraichir) });
      for (const v of ['À rappeler', 'Appelé', 'Inscrit', 'Pas de suite']) s.append(new Option(v, v, false, v === i.suivi));
      g.append(el('a', 'mini vert', 'Appeler', { href: 'tel:' + i.telephone.replace(/[^\d+]/g, '') }),
        el('a', 'mini', 'WhatsApp', { href: `https://wa.me/${international(i.telephone)}?text=${encodeURIComponent('Bonjour, c’est Goyéli Rose. Merci pour l’inscription à la formation ' + i.formations.join(', ') + '. Quand peut-on en parler ?')}`, target: '_blank', rel: 'noopener' }), s, effacer('inscriptions', i.nom, f, i.id));
      f.append(el('h2', '', i.nom), el('time', '', quand(i.recue_le)), ligne('Veut apprendre', i.formations.join(', ')), ligne('Habite', i.habitation), ligne('Âge', i.tranche_age), ligne('Cours', i.cours), ligne(i.negocie ? 'Veut négocier' : 'Prix', i.negocie ? `propose ${francs(i.budget)} par mois (départ : ${depart(i)})` : `accepte le prix de départ, ${depart(i)} par mois`), ligne('Téléphone', i.telephone));
      if (i.negociation) f.append(ligne('Son argument', i.negociation));
      if (i.remise) f.append(ligne('Remise', l.some((x) => x.id < i.id && numero(x) === numero(i)) ? 'à refuser, ce numéro est déjà inscrit' : `−${francs(i.remise)} à enlever du premier mois`));
      if (i.message) f.append(ligne('Message', i.message));
      f.append(g); return f;
    }));
    if (!l.length) z.append(el('p', 'vide', 'Personne pour le moment. Partage ton affiche : les inscriptions arriveront ici.'));
  },
  async avis(z) {
    $('#titre').textContent = 'Avis';
    const l = await table('avis?select=*&order=recu_le.desc');
    z.replaceChildren(...l.map((a) => {
      const f = el('article', 'fiche' + (a.publie ? '' : ' neuve')), g = el('div', 'gestes');
      g.append(el('button', 'mini vert', a.publie ? 'Retirer du site' : 'Publier sur le site', { type: 'button', onclick: () => agir(() => table(`avis?id=eq.${a.id}`, 'PATCH', { publie: !a.publie }), rafraichir) }), effacer('avis', 'l’avis de ' + a.prenom, f, a.id));
      f.append(el('h2', '', a.prenom), el('time', '', a.formation + (a.publie ? ', visible sur le site' : ', pas encore publié')), el('p', '', a.texte), g); return f;
    }));
    if (!l.length) z.append(el('p', 'vide', 'Aucun avis. Envoie la page « avis » à tes élèves.'));
  },
  async tarifs(z) {
    $('#titre').textContent = 'Tarifs';
    const l = await table('prix?select=*&order=ordre');
    z.replaceChildren(el('p', 'vide', 'Prix de départ, par mois. Le site change dès que tu enregistres.'), ...l.map((t) => {
      const f = el('form', 'fiche tarif'), g = el('div', 'gestes'), ok = el('button', 'mini vert', 'Enregistrer', { type: 'submit' });
      const champ = (nom, n) => { const c = el('label', 'champ', nom); c.append(el('input', '', null, { name: n, value: t[n], required: true, type: 'number', min: 0, max: 5000000, inputMode: 'numeric' })); return c; };
      g.append(ok);
      f.append(el('h2', '', t.formation), champ('En ligne', 'en_ligne'), champ('À domicile', 'domicile'), g);
      f.oninput = () => (ok.textContent = 'Enregistrer');
      f.onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); agir(() => table(`prix?formation=eq.${encodeURIComponent(t.formation)}`, 'PATCH', { en_ligne: +d.en_ligne, domicile: +d.domicile }), () => (ok.textContent = 'Enregistré ✓')); };
      return f;
    }));
  },
};
async function rafraichir() {
  document.querySelectorAll('[data-o]').forEach((b) => b.classList.toggle('ici', b.dataset.o === onglet));
  await agir(() => VUES[onglet]($('#contenu')));
}
document.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => { onglet = b.dataset.o; rafraichir(); }));
const auto = () => session && !document.hidden && onglet === 'inscriptions' && document.activeElement?.tagName !== 'SELECT' && VUES.inscriptions($('#contenu')).catch(() => {});
setInterval(auto, 45000); document.addEventListener('visibilitychange', auto);

// ---------- Alertes sur le téléphone
const possible = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const abonnement = async () => (possible ? (await navigator.serviceWorker.register('sw.js'), (await navigator.serviceWorker.ready).pushManager.getSubscription()) : null);
async function etatAlertes(message) {
  const a = await abonnement().catch(() => null), b = $('#activer');
  b.hidden = !possible || (Notification.permission === 'denied');
  b.textContent = a ? 'Tester' : 'Activer les alertes';
  $('#etat-alerte').textContent = message || (!possible ? 'Sur iPhone : touche Partager, puis « Sur l’écran d’accueil », et ouvre cet espace depuis l’icône pour avoir les alertes.' : Notification.permission === 'denied' ? 'Les alertes sont bloquées. Autorise les notifications de ce site dans les réglages du navigateur.' : a ? 'Alertes activées sur cet appareil.' : 'Reçois une alerte sur ce téléphone à chaque inscription.');
}
$('#activer').onclick = async (e) => {
  e.target.disabled = true;
  try {
    if (await abonnement()) {
      const r = await api('/functions/v1/alerte', { method: 'POST', body: '{"test":true}' });
      await etatAlertes(r.envoyees ? 'Alerte envoyée. Elle arrive dans quelques secondes.' : 'L’alerte n’est pas partie. Recharge la page et active-la à nouveau.');
    } else if ((await Notification.requestPermission()) === 'granted') {
      const { cle } = await api('/functions/v1/alerte');
      const octets = Uint8Array.from(atob(cle.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      const s = await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets });
      try { await table('abonnements', 'POST', { endpoint: s.endpoint, sub: s.toJSON() }, { prefer: 'resolution=ignore-duplicates,return=minimal' }); }
      catch (err) { await s.unsubscribe(); throw err; }
      await etatAlertes('C’est activé. Touche « Tester » pour vérifier.');
    } else await etatAlertes();
  } catch { await etatAlertes('Ça n’a pas marché. Vérifie ta connexion et réessaie.'); }
  e.target.disabled = false;
};

// ---------- Entrée et sortie
function montrer() {
  $('#connexion').hidden = !!session; $('#espace').hidden = !session;
  if (session) { rafraichir(); etatAlertes(); } else $('#contenu').replaceChildren();
}
$('#entrer').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button'); b.disabled = true; $('#refus').textContent = '';
  try { await jeton('password', { email: f.email.value.trim(), password: f.passe.value }); f.reset(); montrer(); }
  catch (err) { $('#refus').textContent = err.statut === 429 ? 'Trop d’essais. Attends quelques minutes.' : err.statut ? 'E-mail ou mot de passe incorrect.' : 'Pas de connexion internet.'; }
  b.disabled = false;
};
$('#sortir').onclick = async () => {
  const a = await abonnement().catch(() => null);
  if (a) { await table('abonnements?endpoint=eq.' + encodeURIComponent(a.endpoint), 'DELETE').catch(() => {}); await a.unsubscribe().catch(() => {}); }
  await api('/auth/v1/logout?scope=local', { method: 'POST' }).catch(() => {}); garder(null); montrer();
};
montrer();

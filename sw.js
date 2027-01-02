// Affiche l'alerte d'une nouvelle inscription, même quand le site est fermé.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.titre || 'Nouvelle inscription', { body: d.texte || '', icon: 'icone-192.png', badge: 'icone-192.png', vibrate: [120, 60, 120] }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => { const c = l.find((x) => x.url.includes('admin.html')); return c ? c.focus() : self.clients.openWindow('admin.html'); }));
});

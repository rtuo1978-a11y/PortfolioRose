# Formations en informatique

Site statique : `index.html` (accueil), `inscription.html` (formulaire), `avis.html` (avis des élèves), `admin.html` (espace de la formatrice).

- Inscriptions, avis et tarifs sont dans Supabase, projet `formations-informatique`. Le public peut seulement ajouter une inscription ou un avis, et lire les tarifs et les avis publiés.
- L'espace admin s'ouvre avec le compte Supabase de la formatrice. On y arrive par `admin.html` ou en touchant 5 fois vite le `{ }` en bas de l'accueil.
- La fonction Supabase `alerte` envoie une notification au téléphone à chaque inscription.
- Le numéro WhatsApp se règle dans `config.js`.
- Après un envoi sur GitHub, lancer « Manual Deploy » dans Render si le site ne change pas.

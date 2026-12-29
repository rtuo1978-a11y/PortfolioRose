# Site des formations de Goyéli Rose Tuo

Site statique (HTML, CSS, JavaScript), hébergé gratuitement sur Render. Les inscriptions arrivent dans la base Supabase `formations-informatique`.

- **Voir les inscriptions :** Supabase, projet `formations-informatique`, Table Editor, table `inscriptions`. La colonne `suivi` sert à noter où tu en es.
- **Publier un avis :** les élèves écrivent sur `/avis.html`. Dans la table `avis`, passer `publie` à `true`. La rubrique apparaît sur le site dès le premier avis publié.
- **Bouton WhatsApp :** mettre le numéro dans `config.js`, ligne `WHATSAPP`.
- **Changer les formations :** liste `FORMATIONS` au début de `site.js`. Un nouveau nom doit aussi être ajouté à la règle de la table `inscriptions`.

Déploiement backend + frontend (production)

But
- Faire communiquer le backend Express avec l'application Vite (frontend) en production.

Étapes rapides

1. Build du frontend

   Ouvrir le dossier `vite_entreprise - version 1.0` et exécuter :

   ```bash
   npm install
   npm run build
   ```

   Le build sera généré dans `dist/` (par défaut pour Vite).

2. Copier le build dans le backend

   Copier le dossier `dist` généré vers le backend et renommer en `vite_dist` :

   - chemin source (ex.): `../vite_entreprise - version 1.0/dist`
   - chemin destination (ex.): `backend-lyspi-entreprise 1.0.0/vite_dist`

   Exemple (PowerShell) :

   ```powershell
   Remove-Item -Recurse -Force "..\backend-lyspi-entreprise 1.0.0\vite_dist" -ErrorAction SilentlyContinue
   Copy-Item -Recurse "..\vite_entreprise - version 1.0\dist" "..\backend-lyspi-entreprise 1.0.0\vite_dist"
   ```

3. Configurer les variables d'environnement

   Dans le backend, définir :

   - `NODE_ENV=production`
   - `PORT=80` (ou le port public souhaité)
   - `FRONTEND_URL=https://mon-domaine.com` (URL publique du frontend/du site)

   - IMPORTANT (SSL DB) : si vous utilisez Render Postgres (ou un autre provider qui exige TLS), ajoutez `DB_SSL=true` aux variables d'environnement backend. Le code active aussi SSL automatiquement en production quand le host ressemble à `render.com`, mais définir explicitement `DB_SSL=true` est recommandé.

   Dans le frontend (Vite) — sur Render ou autre hébergeur static — définir ces variables d'environnement pour la build :

   - `VITE_API_URL=https://backend-entreprise.onrender.com/api`
   - `VITE_SOCKET_URL=https://backend-entreprise.onrender.com`

   Ces variables sont utilisées par l'application pour pointer vers votre API Render et pour la connexion Socket.IO.

   `FRONTEND_URL` est utilisé pour restreindre l'accès CORS et Socket.IO en production.

4. Démarrer le serveur backend

   Dans le dossier `backend-lyspi-entreprise 1.0.0` :

   ```bash
   npm install
   npm start
   ```

   L'API sera disponible sur `http(s)://<host>:<PORT>` et l'application frontend sera servie par Express.

Notes socket.io
- Le serveur Socket.IO accepte maintenant uniquement l'origine définie par `FRONTEND_URL` (ou `*` si non fourni).
- Dans le client (frontend), créez le socket en pointant vers l'URL du backend (ex. `const socket = io("https://mon-domaine.com");`).

Alternatives
- Vous pouvez aussi déployer frontend et backend séparément (ex : Netlify/Vercel pour frontend, Heroku/VPS pour backend) ; dans ce cas, configurez `FRONTEND_URL` avec l'URL du frontend et assurez-vous que le client se connecte au backend pour l'API et Socket.IO.

Dépannage
- Si vous voyez des erreurs CORS, vérifiez `FRONTEND_URL` et que la requête provient bien de cette origine.
- Si l'application frontend charge mais les API échouent, vérifier `API_BASE` et les chemins d'API utilisés dans le frontend.

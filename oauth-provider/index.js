// Minimaler self-hosted OAuth-Proxy für Decap CMS + GitHub.
// Vermittelt den GitHub-Login, damit Redakteure sich unter /admin
// einloggen und Änderungen als Commits ins Repo schreiben können.
//
// Setup auf dem Server:
//   1. GitHub OAuth App anlegen (Settings -> Developer settings -> OAuth Apps)
//      Homepage URL:      https://eureseite.de
//      Callback URL:      https://oauth.eureseite.de/callback
//   2. .env mit CLIENT_ID, CLIENT_SECRET, PORT anlegen (siehe .env.example)
//   3. npm install && npm start (dauerhaft z.B. via PM2: `pm2 start index.js --name decap-oauth`)
//   4. Reverse Proxy (nginx) auf oauth.eureseite.de -> localhost:PORT

import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8123;
const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

app.get('/auth', (req, res) => {
  const redirect = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=repo,user`;
  res.redirect(redirect);
});

app.get('/callback', async (req, res) => {
  const { code } = req.query;

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code }),
  });
  const { access_token: token, error } = await tokenRes.json();

  if (error || !token) {
    return res.status(400).send(`Auth-Fehler: ${error || 'kein Token erhalten'}`);
  }

  // Übergibt den Token per postMessage an das Decap-CMS-Fenster (/admin)
  const script = `
    <script>
      (function() {
        function receiveMessage(e) {
          window.opener.postMessage(
            'authorization:github:success:${JSON.stringify({ token, provider: 'github' })}',
            e.origin
          );
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>`;
  res.send(script);
});

app.listen(PORT, () => console.log(`OAuth-Proxy läuft auf Port ${PORT}`));

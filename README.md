# website-repo

Statische Website (Astro) mit Decap CMS für die News-Seite. Deploy erfolgt
direkt per Git: der Server hat einen Git-Checkout dieses Repos, GitHub
Actions stößt dort bei jedem Push auf `main` ein `git pull` + Build an.

## Lokal starten

```
npm install
npm run dev
```

## 1. GitHub-Repo anlegen

```
git remote add origin git@github.com:DEIN-USER/website-repo.git
git branch -M main
git push -u origin main
```

## 2. Server vorbereiten

```
# einmalig auf dem Server:
apt install -y nginx nodejs npm git
adduser deploy                      # eigener Deploy-User, kein Root-Login
mkdir -p /var/www/website
chown deploy:deploy /var/www/website
su - deploy
git clone git@github.com:DEIN-USER/website-repo.git /var/www/website
```

SSH-Key für den Deploy-User erzeugen und den **privaten** Schlüssel als
GitHub-Secret `DEPLOY_SSH_KEY` hinterlegen, den öffentlichen in
`~deploy/.ssh/authorized_keys` auf dem Server.

## 3. GitHub Secrets setzen

Repo -> Settings -> Secrets and variables -> Actions:

| Secret | Wert |
|---|---|
| `DEPLOY_SSH_KEY` | privater SSH-Key des Deploy-Users |
| `DEPLOY_HOST` | Server-IP/Hostname |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_PATH` | `/var/www/website` |

Push auf `main` deployed danach automatisch (`.github/workflows/deploy.yml`).

## 4. nginx + SSL

`config/nginx.conf.example` nach `/etc/nginx/sites-available/website` kopieren,
Domainnamen anpassen, aktivieren, dann SSL per Certbot einrichten
(siehe Kommentar in der Datei).

## 5. Decap CMS (Redaktions-Interface für /news)

1. GitHub OAuth App anlegen, Callback `https://oauth.eureseite.de/callback`
2. `oauth-provider/.env` aus `.env.example` erstellen, Client-ID/-Secret eintragen
3. `cd oauth-provider && npm install && pm2 start index.js --name decap-oauth`
4. `public/admin/config.yml`: `repo` und `base_url` auf eure Domain anpassen
5. Login unter `https://eureseite.de/admin`

## 6. Domain umstellen

DNS-TTL vorher senken, A-Record auf Server-IP setzen, Propagation abwarten,
danach TTL wieder erhöhen. Details siehe Strategie-Dokument
(`website-strategie.md`).

## Rollback

```
git revert <commit>   # oder: git reset --hard <alter-commit>
git push
```

Der nächste automatische Deploy zieht den vorherigen Stand.

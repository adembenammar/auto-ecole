# Mettre l'application en ligne (GitHub + Vercel + Neon)

Ce guide suit le TP « Déploiement d'une plateforme Web Full Stack avec Next.js », adapté à ce projet.

```
Navigateur ──► Vercel (Next.js : pages + Server Actions + API) ──► Neon (PostgreSQL)
                         │
                         └──► Render (service ML Python, facultatif)
```

C'est l'**option A** du cours : un seul projet Next.js contient l'interface et le backend.

Durée : environ 45 minutes. Toutes les commandes se tapent dans **PowerShell**, dans le dossier du projet :

```powershell
cd C:\Users\HP\Desktop\auto-ecole
```

---

## 0. Ce qui est déjà prêt dans le projet

| Point du cours | Dans ce projet |
| --- | --- |
| `npm run build` sans erreur | ✅ vérifié |
| `DATABASE_URL` lue dans les variables d'environnement, jamais écrite dans le code | ✅ `lib/prisma.ts` |
| `.gitignore` protège `.env` | ✅ `.env`, `.postgres/`, `stockage/`, `m1/.venv/` sont ignorés |
| `.env.example` avec des valeurs fictives | ✅ |
| Fichiers déposés par les élèves | ✅ enregistrés **dans la base** (le disque de Vercel n'est pas conservé) |
| Rappels de la veille | ✅ tâche planifiée Vercel (`vercel.json`, tous les jours à 18:00, heure de Paris en hiver) |
| Service ML | ✅ dépendances minimales prêtes pour Render (`m1/service/requirements.txt`) |

**Différence avec le cours** : le TP utilise `@neondatabase/serverless` et du SQL tapé à la main. Ce projet utilise
**Prisma** : les tables sont créées par les **migrations** (`prisma/migrations/`) et les données de démo par le
**seed**. Il n'y a donc rien à installer ni de SQL à écrire dans Neon.

---

## 1. Vérifier le build de production

```powershell
npm.cmd run build
```

Le build doit se terminer sans erreur. La base locale doit être lancée (`npm.cmd run db:local`), car certaines pages
publiques lisent la base pendant le build.

---

## 2. Créer la base PostgreSQL sur Neon

1. Créer un compte sur **neon.com**, puis se connecter.
2. **Create project** :
   - nom : `auto-ecole` ;
   - version PostgreSQL : la plus récente ;
   - région : **Europe (Frankfurt)**, au plus près des utilisateurs.
3. Dans le tableau de bord, cliquer sur **Connect**.
4. **Désactiver « Connection pooling »**. Les migrations Prisma ont besoin de la connexion directe.
5. Copier la chaîne de connexion. Elle ressemble à :
   ```
   postgresql://neondb_owner:MOT_DE_PASSE@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   Elle contient un mot de passe : **ne la publiez nulle part** (ni GitHub, ni capture d'écran).

---

## 3. Créer les tables et les données de démo sur Neon

Dans PowerShell, on donne temporairement l'URL Neon à la place de la base locale. Elle ne vaut que pour cette
fenêtre et n'est écrite dans aucun fichier.

```powershell
$env:DATABASE_URL = "postgresql://…coller l'URL Neon…?sslmode=require"
```

Choisir un **mot de passe pour les comptes de démo en ligne**. Le mot de passe local `AutoEcole2026` est écrit dans
le code : il ne faut pas l'utiliser sur Internet.

```powershell
$env:SEED_MOT_DE_PASSE = "UnMotDePasseLongEtSecret"
```

Créer les tables (toutes les migrations), puis remplir la base :

```powershell
npm.cmd run db:deploy
```
```powershell
npm.cmd run db:seed
```

Résultat attendu : `Base remplie : 12 élèves, … leçons` et `Comptes : 16`. Dans Neon, l'onglet **Tables** affiche
maintenant `Eleve`, `Lecon`, `Utilisateur`…

Fermer ensuite cette fenêtre PowerShell, pour ne pas lancer par erreur une commande locale sur la base en ligne.

---

## 4. Préparer Git et GitHub

1. Sur **github.com**, créer un dépôt **vide** (sans README) nommé `auto-ecole`. Le dépôt peut être **privé**.
2. Avant le premier envoi, vérifier ce qui va partir :
   ```powershell
   git status
   ```
   - `.env` **ne doit pas** apparaître : il contient les secrets.
   - Le dossier `captures/` contient des notes personnelles : retirez-le si vous ne voulez pas le publier.
3. Envoyer le code (étapes du cours) :
   ```powershell
   git add .
   ```
   ```powershell
   git commit -m "Application auto-école prête pour le déploiement"
   ```
   ```powershell
   git branch -M main
   ```
   ```powershell
   git remote add origin https://github.com/VOTRE-COMPTE/auto-ecole.git
   ```
   ```powershell
   git push -u origin main
   ```
4. Vérifier sur GitHub que le code apparaît et que **`.env` n'y est pas**.

Si un secret a été publié par erreur, il faut le **changer** (nouveau mot de passe Neon, nouvelle clé), car le
supprimer du dépôt ne suffit pas.

---

## 5. Importer le projet dans Vercel

1. Se connecter sur **vercel.com** avec le compte GitHub.
2. **Add New → Project**, puis importer le dépôt `auto-ecole`.
3. Vercel détecte **Next.js**. Laisser les commandes par défaut :
   - Install : `npm install`. Elle lance aussi `prisma generate`.
   - Build : `npm run build`.
4. **Ne pas encore cliquer sur Deploy** : ajouter d'abord les variables ci-dessous.

### Variables d'environnement (Settings → Environment Variables)

| Nom | Valeur | Obligatoire |
| --- | --- | --- |
| `DATABASE_URL` | l'URL Neon de l'étape 2 | ✅ |
| `SESSION_SECRET` | une clé aléatoire d'au moins 32 caractères (voir ci-dessous) | ✅ |
| `CRON_SECRET` | une autre clé aléatoire | ✅ |
| `APP_URL` | l'adresse du site, par ex. `https://auto-ecole.vercel.app` (connue après le 1er déploiement) | ✅ |
| `ML_URL` | l'adresse du service ML (étape 8), par ex. `https://auto-ecole-ml.onrender.com` | facultatif |
| `ML_CLE` | une clé aléatoire, **la même** que sur Render | facultatif |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | un fournisseur d'e-mails (voir étape 9) | facultatif |

Pour générer une clé aléatoire (à faire une fois par clé) :

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Règles du cours :
- jamais de préfixe `NEXT_PUBLIC_` pour un secret ;
- cocher l'environnement **Production**, et **Preview** si demandé ;
- après toute modification d'une variable, il faut **redéployer**.

---

## 6. Déployer et vérifier

1. Cliquer sur **Deploy**, puis attendre le statut **Ready**.
2. Copier l'adresse fournie, par exemple `https://auto-ecole-xxxx.vercel.app`.
3. Mettre cette adresse dans `APP_URL`, puis **Deployments → ⋯ → Redeploy**. Elle sert aux liens des e-mails
   (invitation, mot de passe oublié).
4. Tests à faire sur l'adresse publique :
   - la page d'accueil s'affiche ;
   - **Se connecter** avec `admin@auto-ecole.fr` et le mot de passe choisi à l'étape 3 : le tableau de bord
     s'affiche avec les données de Neon ;
   - même test avec `karim.m@auto-ecole.fr` (moniteur) et `yanis.h@email.fr` (élève) ;
   - en élève : **Documents → déposer un PDF ou une image** (4 Mo max.), puis vérifier en administrateur que la pièce
     s'ouvre depuis la fiche de Yanis ;
   - en administrateur : **Paramètres → modifier le nom → Enregistrer**, puis recharger : le nom est conservé.
5. Dans Vercel, **Settings → Cron Jobs** : la tâche `/api/taches/rappels` est listée.

Résultat attendu : l'application en ligne lit et écrit dans la base **Neon**, et non dans la base locale.

---

## 7. Mise à jour automatique

```
modifier le code → git add / commit / push → GitHub → Vercel reconstruit et redéploie
```

À essayer : changer le titre de la page d'accueil (`app/(public)/page.tsx`), pousser le commit, puis vérifier le
changement sur l'adresse publique.

**Si le schéma de la base change** (nouvelle migration dans `prisma/migrations/`), il faut aussi l'appliquer à Neon,
comme à l'étape 3 :

```powershell
$env:DATABASE_URL = "postgresql://…URL Neon…"
```
```powershell
npm.cmd run db:deploy
```

---

## 8. (Facultatif) Mettre en ligne le service ML sur Render

Vercel n'exécute pas le Python du modèle. Sans ce service, l'application fonctionne : les scores de préparation
gardent leur dernière valeur, et « Recalculer les scores » affiche « Service ML injoignable ».

1. Créer un compte sur **render.com** avec GitHub.
2. **New → Web Service**, puis choisir le dépôt `auto-ecole`.
3. Réglages :

   | Champ | Valeur |
   | --- | --- |
   | Name | `auto-ecole-ml` |
   | Root Directory | *(laisser vide)* |
   | Runtime / Language | Python 3 |
   | Build Command | `pip install -r m1/service/requirements.txt` |
   | Start Command | `uvicorn app:app --app-dir m1/service --host 0.0.0.0 --port $PORT` |
   | Instance type | Free |

4. Variables d'environnement Render :

   | Nom | Valeur |
   | --- | --- |
   | `DATABASE_URL` | la même URL Neon |
   | `ML_CLE` | la même clé que dans Vercel |
   | `PYTHON_VERSION` | `3.13.1` |

5. Une fois le service lancé, ouvrir `https://auto-ecole-ml.onrender.com/sante`. La réponse attendue contient
   `"base": "ok"`.
6. Dans Vercel, renseigner `ML_URL` et `ML_CLE`, puis **Redeploy**.
7. Test : en administrateur, **Modèle ML → Recalculer les scores** affiche « 12 élèves · modèle M2 v1.0.0 ».

Le service gratuit de Render **s'endort** après 15 minutes sans visite, et son réveil prend environ une minute.
Avant une démonstration, ouvrez `/sante` pour le réveiller.

---

## 9. (Facultatif) Envoi réel des e-mails

Sans SMTP, les messages ne sont pas envoyés : ils sont seulement tracés dans le journal des envois
(Notifications). En ligne, le fichier de la « boîte d'envoi locale » est temporaire.

Conséquence : **l'e-mail d'invitation d'un nouvel élève ou moniteur n'arrive pas**. Pour une vraie utilisation,
renseignez un fournisseur SMTP dans Vercel, par exemple **Brevo** (offre gratuite) ou un **mot de passe
d'application Gmail** :

```
SMTP_HOST=smtp-relay.brevo.com   SMTP_PORT=587
SMTP_USER=…                      SMTP_PASS=…
SMTP_FROM="Auto-école <adresse-verifiee@exemple.fr>"
```

---

## 10. Dépannage

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Build échoué : `DATABASE_URL manquante` ou `Can't reach database server` | Certaines pages publiques lisent la base pendant le build | Vérifier `DATABASE_URL` dans Vercel et que l'étape 3 (tables + données) a bien été faite **avant** de déployer |
| Build échoué : erreur TypeScript | Code non compilable | Lire les logs Vercel, corriger, puis relancer `npm.cmd run build` en local et pousser |
| Erreur 500 dès qu'on se connecte | `SESSION_SECRET` absente ou de moins de 32 caractères | Corriger la variable puis **Redeploy** |
| « Adresse e-mail ou mot de passe incorrect » | Le seed en ligne a utilisé `SEED_MOT_DE_PASSE` | Utiliser le mot de passe choisi à l'étape 3 |
| Tout le monde est déconnecté | `SESSION_SECRET` a été changée | Normal : se reconnecter |
| Pages vides ou erreur 500 sur les données | Tables absentes sur Neon | Refaire l'étape 3 (`db:deploy` puis `db:seed`) |
| `P1001` ou connexion refusée en local avec l'URL Neon | URL incomplète, sans `?sslmode=require`, ou projet Neon en pause | Recopier l'URL depuis **Connect**, attendre le réveil du projet |
| Migration bloquée sur Neon | URL « pooler » utilisée | Désactiver *Connection pooling* au moment de copier l'URL |
| « Service ML injoignable » | Service Render endormi ou `ML_URL` absente | Ouvrir `/sante`, vérifier `ML_URL` / `ML_CLE` des deux côtés |
| Dépôt d'un document refusé | Fichier de plus de 4 Mo (Vercel limite les envois à 4,5 Mo) | Compresser le PDF ou l'image |
| Variable modifiée sans effet | Pas de nouveau déploiement | **Deployments → Redeploy** |

---

## À retenir

- **Code** sur GitHub, **application** (interface + backend) sur Vercel, **données** sur Neon, **modèle ML** sur Render.
- Les secrets (`DATABASE_URL`, `SESSION_SECRET`, clés) vivent **uniquement** dans les variables d'environnement des
  hébergeurs et dans le `.env` local, jamais dans le code ni sur GitHub.
- Les comptes de démo en ligne utilisent le mot de passe choisi à l'étape 3, et non celui du code.
- L'application est une démonstration : sa date de référence est figée au **vendredi 16 octobre 2026**
  (`MAINTENANT` dans `lib/donnees/referentiel.ts`).

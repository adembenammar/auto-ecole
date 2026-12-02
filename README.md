# Auto-école

Application de gestion d'auto-école avec indicateurs prédictifs (cahier des charges v2.0).
Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, shadcn/ui, police Manrope.

## État actuel : fondations

- Mise en page avec menu latéral (repliable en tiroir sur mobile) et barre de navigation élève.
- Groupes de routes et écrans reproduits depuis les maquettes :

| Groupe | URL | Écran |
| --- | --- | --- |
| `(public)` | `/`, `/connexion` | Accueil, connexion (non branchée) |
| `(admin)` | `/admin` | Tableau de bord |
| | `/admin/planning` | Planning hebdomadaire par moniteur, détection des conflits |
| | `/admin/eleves`, `/admin/eleves/[id]` | Liste et fiche élève |
| | `/admin/modeles` | Suivi des modèles ML |
| `(moniteur)` | `/moniteur` | Leçons du jour et validation |
| `(eleve)` | `/eleve` | Espace élève et réservation |

- Logique métier testable à part dans `lib/services/` (compteur d'heures F-33, conflits F-23).
- Pastilles de risque (`components/pastilles.tsx`) : toujours un symbole et un texte, seuils réglables.

## Backend : Next.js + Prisma + PostgreSQL

| Élément | Rôle |
| --- | --- |
| `prisma/schema.prisma` | Schéma de la base (élèves, moniteurs, véhicules, leçons, compétences, paiements, documents, prédictions, notifications…) |
| `prisma/migrations/` | Migrations SQL versionnées |
| `prisma/seed.ts` | Remplit la base avec les données d'exemple des maquettes (`lib/donnees/*.ts`) |
| `lib/prisma.ts` | Client Prisma unique (adaptateur `pg`) |
| `lib/donnees/depuis-base.ts` | Lectures en base, mises en cache par Next.js (`"use cache"` + `cacheTag`) |
| `lib/donnees/requetes.ts` | Seule couche lue par les écrans |
| `lib/actions/lecons.ts` | Réservation, création, déplacement, annulation, validation, rappel, liste d'attente, proposition à l'examen |
| `lib/actions/gestion.ts` | Paiements, relances, modèles de messages, notifications lues |
| `lib/actions/parametres.ts` | Paramètres de l'auto-école, seuils et module prédictif |
| `lib/actions/moniteurs.ts` | Semaine type, absences, coordonnées et préférences du moniteur |
| `lib/actions/documents.ts` | Dépôt des pièces du dossier (fichiers rangés dans `stockage/`, ignoré par git) |
| `lib/actions/predictions.ts` | Retour « utile / pas utile » sur une prédiction |
| `app/api/export/statistiques` | Export CSV / Excel des statistiques |
| `app/api/factures/[id]` | Facture imprimable d'un paiement |

Règles vérifiées côté serveur à la réservation : créneau futur et dans les horaires, heures restantes au forfait,
aucun chevauchement pour le moniteur, son véhicule ou l'élève, indisponibilités du moniteur (transaction sérialisable).
À la validation : leçon commencée, statut décompté du forfait, niveaux de compétences (1 à 4) enregistrés.
Après chaque écriture, `updateTag` invalide le cache concerné et l'écran se met à jour.

Les séries historiques des graphiques (`lib/donnees/statistiques.ts`) restent des données d'exemple :
elles seront calculées une fois l'historique accumulé en base.

Un seul modèle ML : **M2, réussite à l'examen**. Sa fiche (écran Modèle ML) reprend les vrais résultats du
notebook (`m1/modeles/*.json`). Les « élèves à relancer » du tableau de bord suivent une règle simple
(14 jours sans leçon, aucune leçon planifiée), sans ML.

## Connexion et rôles

- Comptes en base (table `Utilisateur`), mots de passe hachés avec **scrypt** (`lib/mots-de-passe.ts`).
- Session dans un cookie `httpOnly` **signé (HMAC-SHA256)** avec `SESSION_SECRET` (`lib/jeton.ts`) : 8 h, ou 30 jours avec « Se souvenir de moi ».
- `proxy.ts` bloque `/admin` (administrateur), `/moniteur` et `/eleve` avant tout rendu ; chaque page, Server Action et
  route d'API revérifie la session (`lib/auth.ts`) et prend l'identité de l'élève ou du moniteur **dans la session**, jamais
  dans la requête (un élève ne voit que ses factures et documents, un moniteur ne valide que ses leçons).
- Mot de passe oublié : lien à usage unique valable 1 h (seule l'empreinte SHA-256 du jeton est stockée).

Comptes de démonstration (créés par `npm run db:seed`, mot de passe commun défini dans `prisma/seed.ts`) :

| Rôle | E-mail |
| --- | --- |
| Administrateur | `admin@auto-ecole.fr` |
| Moniteur | `karim.m@auto-ecole.fr` (et un compte par moniteur) |
| Élève | `yanis.h@email.fr` (et un compte par élève) |


## E-mails et SMS

`lib/messagerie.ts` envoie réellement les e-mails (SMTP, Nodemailer) et les SMS (API Twilio) : rappels de leçon,
relances de paiement, refus de document, réinitialisation du mot de passe. Il suffit de renseigner `SMTP_*` et `TWILIO_*`
dans `.env` (voir `.env.example`). **Sans ces identifiants**, rien n'est présenté comme envoyé : le message est écrit dans
`stockage/boite-envoi/` et journalisé avec le statut « Boîte locale » (un bandeau le signale dans l'écran Notifications).

Rappels automatiques de la veille : `GET /api/taches/rappels` avec l'en-tête `Authorization: Bearer <CRON_SECRET>`, à
planifier chaque jour vers 18:00 (cron Vercel, planificateur de tâches Windows…). L'administrateur peut aussi les déclencher
depuis l'écran Notifications.

## Service ML (FastAPI)

`m1/service/` charge le modèle entraîné (`m1/modeles/m2_reussite_examen_v1.0.0.joblib`) et calcule le score « réussite à
l'examen » de chaque élève à partir des données de l'application, puis l'écrit dans la table `ScorePreparation`.

- `GET /sante`, `POST /predire`, `POST /recalculer` (clé `ML_CLE` dans l'en-tête `X-Cle-Service`).
- Recalcul : bouton « Recalculer les scores » (écran Modèle ML), et automatiquement après chaque leçon validée avec évaluation.
- Pont entre l'application et le jeu d'entraînement (documenté dans `m1/service/preparation.py`) : niveaux de compétence 1 à 4
  → 10e, 35e, 65e, 90e percentile des scores Kaggle ; heures effectuées → niveau de formation ; examen du code réussi → score code.
  C'est une hypothèse : le modèle devra être réentraîné sur les résultats réels saisis dans la table `Examen`.

## Dossier de l'élève (administration)

Fiche élève : pièces déposées à **valider ou refuser** (motif envoyé à l'élève ; fichier enregistré en base, consultable via `/api/documents/[id]`),
**examens** (code, conduite ; le permis obtenu clôt le dossier), messages envoyés, et planification d'une leçon.

Pas encore fait : paiement en ligne.

## Mise en ligne

GitHub + Vercel (application) + Neon (PostgreSQL) + Render (service ML, facultatif) : voir **[DEPLOIEMENT.md](DEPLOIEMENT.md)**.

## Lancer le projet

Trois terminaux (dans le dossier du projet ; sous PowerShell, écrire `npm.cmd` au lieu de `npm`) :

```bash
npm run db:local
```

```bash
npm run ml
```

```bash
npm run dev
```

La première fois seulement :

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npm run db:seed
m1\.venv\Scripts\python -m pip install -r m1/requirements.txt
```

Puis ouvrir http://localhost:3000/connexion.

`npm run build` lit aussi la base (pages pré-rendues) : PostgreSQL doit être lancé.
`npm run db:studio` ouvre Prisma Studio pour consulter les tables ; `npm run db:seed` remet les données d'exemple.
Avec un PostgreSQL hébergé (Neon, Supabase…), il suffit de changer `DATABASE_URL` dans `.env`.

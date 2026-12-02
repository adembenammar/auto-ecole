 Projet auto-école – choix techniques pour le backend et la base de données

Bonjour Madame,

Je vous écris pour faire un point sur mon projet d'application de gestion d'auto-école avec intelligence prédictive, et pour vous demander votre avis sur deux choix techniques avant d'attaquer la partie serveur.

Où en est le projet :

La partie interface est terminée, en Next.js 16 (App Router), TypeScript, Tailwind CSS et shadcn/ui. Elle comprend une trentaine d'écrans répartis en quatre espaces : public, gérant/secrétariat, moniteur et élève. Pour l'instant, elle fonctionne avec des données d'exemple : il n'y a encore ni base de données, ni authentification, ni module de machine learning. Toutes les lectures de données passent par une seule couche, ce qui facilitera le branchement du backend. Vous trouverez quelques captures d'écran en pièces jointes.
Question 1 : le backend doit-il rester en Next.js ?

- Option A – tout en Next.js : Server Actions et Route Handlers, avec un service Python (FastAPI) séparé uniquement pour les modèles de ML, comme le prévoit le cahier des charges. Un seul projet à maintenir, typé de bout en bout.
- Option B – une API séparée(par exemple NestJS, Express ou Spring Boot) consommée par le front Next.js. L'architecture est plus classique et le découpage front/back plus visible, mais il y a deux projets à maintenir.

Je pencherais pour l'option A, mais je voudrais savoir si une API séparée est attendue pour l'évaluation du projet.

Question 2 : quelle base de données et quel ORM ?
Est-ce que PostgreSQL avec Prisma vous convient, ou préférez-vous une autre base (MySQL, par exemple) ou un autre outil ?

Je vous remercie par avance pour votre retour, et je reste disponible si vous souhaitez une démonstration.

Cordialement

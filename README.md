# L'Envolée — site vitrine + boutique

Site et boutique en ligne pour une exploitation apicole (miels de crû, élevage de
reines, formations) : catalogue, panier, paiement, expédition et un espace
d'administration autonome pour l'apiculteur (produits, stocks, commandes,
contenu, photos).

## Stack

| Couche | Choix | Pourquoi |
| --- | --- | --- |
| Application | **SvelteKit 3 + Svelte 5** (adapter-node), un seul processus | un langage, un déploiement, ~180 Mo de RAM |
| Base de données | **PostgreSQL 17 + Drizzle ORM** | migrations SQL lisibles, typage strict |
| Interface | **Tailwind CSS 4 + shadcn-svelte** | UI sobre et rapide à faire évoluer |
| Direction artistique | **« Étiquette »** : papier, encre, aquarelle ; Archivo / Inter / Caveat ; motifs générés (`$lib/domain` → `$lib/design`) | reprend l'identité des étiquettes peintes (nuée, gribouillis, taches de couleur par miel) |
| Images | **Sharp** → WebP + 3 tailles, stockage disque | aucune dépendance SaaS, nommage généré |
| Paiement | adaptateur **`PaymentProvider`** (`manual` en dev, `stripe` en prod) | changer de prestataire = un fichier |
| Emails | adaptateur **`MailProvider`** (`log` en dev, `brevo` en prod) | idem |
| Livraison | adaptateur **`Carrier`** + grilles tarifaires en base | changer de transporteur sans code |
| Serveur | **Docker Compose** (app + postgres + Caddy) sur VPS | ~4 €/mois, isolé et reproductible |

## Développement local

Prérequis : Node 24 et Docker.

### Option A — tout dans Docker avec hot reload (le plus simple)

```bash
cp .env.example .env          # puis adapter les valeurs (voir plus bas)
docker compose up
```

`docker-compose.override.yml` est fusionné automatiquement par Docker Compose :
l'image de production est remplacée par `vite dev` (code source monté depuis
l'hôte → hot reload), les médias sont dans `./data/media`, PostgreSQL est
exposé sur le port 5434 et Caddy n'est pas démarré (profil `production`).

Au premier lancement, amorcer la base depuis le conteneur :

```bash
docker compose exec app npm run db:seed
```

Si le port 5173 est déjà occupé (c'est le cas sur cette machine), définir
`DEV_PORT` et `DEV_APP_URL` dans `.env` (la valeur locale actuelle est
`DEV_PORT=5180`, `DEV_APP_URL=http://localhost:5180`).

### Option B — application sur l'hôte + base dans Docker

```bash
cp .env.example .env
docker compose up -d db       # DB seule (override fusionné → port 5434)
npm install
npm run db:migrate
npm run db:seed               # contenu, catalogue, tarifs, compte admin
npm run dev                   # http://localhost:5173 (ou --port 5180)
```

`npm run dev` applique aussi les migrations au démarrage (hook `init`).

### Commandes utiles

| Commande | Effet |
| --- | --- |
| `npm run dev` | serveur de développement (HMR) |
| `npm run build` | build de production + `build/seed.mjs` |
| `npm run check` | vérification TypeScript / Svelte |
| `npm test` | tests unitaires du domaine (Vitest) |
| `npm run db:generate` | génère une migration depuis `src/lib/server/db/schema.ts` |
| `npm run db:migrate` | applique les migrations (hors serveur) |
| `npm run db:seed` | amorce contenu, catalogue, livraison, admin (idempotent) |
| `npm run format` | Prettier |

Compte d'administration par défaut en développement : `admin@envolee.local` /
`envolee-dev` (créé depuis `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Variables d'environnement

Toutes les variables sont **déclarées et typées dans `src/env.ts`** (SvelteKit
génère les types de `$app/env/private` à partir de ce fichier). Voir
`.env.example` pour la liste complète et commentée.

Points à ne pas oublier en production :

- `POSTGRES_PASSWORD` : obligatoire, différent de l'exemple
- `APP_URL` : URL publique en `https://` (redirections de paiement + liens dans
  les emails, et cookies `Secure` activés automatiquement)
- `DOMAIN`, `ACME_EMAIL` : pour Caddy (HTTPS Let's Encrypt)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` : premier compte admin (base vide au premier
  démarrage) — à supprimer ensuite du `.env` si souhaité
- `PAYMENT_PROVIDER`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `MAIL_PROVIDER=brevo`, `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `SHOP_EMAIL`

## Déploiement (VPS, Docker Compose)

Cible conseillée : Hetzner CX22 (2 vCPU / 4 Go / 40 Go, ~3,79 € HT/mois),
domaine pointé sur l'IP du VPS.

```bash
git clone <repo> envolee && cd envolee
cp .env.example .env             # remplir les valeurs de production
# -f explicite : on ignore docker-compose.override.yml (mode développement)
docker compose -f docker-compose.yml up -d --build
docker compose -f docker-compose.yml exec app node build/seed.mjs   # amorce la base vierge (une seule fois)
```

Le démarrage du conteneur `app` applique automatiquement les migrations SQL
(`RUN_MIGRATIONS=true`), attend que PostgreSQL soit prêt (`service_healthy`),
puis Caddy obtient le certificat TLS et sert le site en HTTPS.

### Déploiement reproductible (recommandé) : build hors VPS

Le build Next/Vite consomme ~1 Go de RAM ; pour garder le VPS confortable et ne
jamais le mettre en difficulté :

```yaml
# GitHub Actions : build → push de l'image → le VPS ne fait que « pull »
docker build -t ghcr.io/<owner>/envolee:latest .
docker push ghcr.io/<owner>/envolee:latest
# sur le VPS : docker compose -f docker-compose.yml pull && docker compose -f docker-compose.yml up -d
```

> Sur le VPS, penser à toujours passer `-f docker-compose.yml` (ou à définir
> `COMPOSE_FILE=docker-compose.yml` dans l'environnement du serveur) pour ne
> jamais charger `docker-compose.override.yml`.

Le `Dockerfile` est multi-étapes : l'image finale ne contient ni toolchain ni
dépendances de développement (seulement `node_modules` de production, `build/`,
`drizzle/`), et tourne avec l'utilisateur non privilégié `node`.

### Exploitation sereine

- **Limites mémoire** déjà posées dans `docker-compose.yml` (app 768 Mo, db 384 Mo)
- **Sauvegardes** : `docker compose exec -T db pg_dump -U envolee envolee | gzip > backup-$(date +%F).sql.gz`
  et sauvegarde du volume `media` ; à automatiser (cron) et **à tester en
  restauration** régulièrement, avec une copie hors site
- **Supervision** : endpoint `GET /api/health` (base incluse) pour Uptime Kuma
  ou équivalent
- **TLS / en-têtes** : gérés par `Caddyfile` (HSTS non forcé pour rester simple)

## Architecture

```
src/
  env.ts                     déclaration typée des variables d'environnement
  hooks.server.ts            migrations + admin initial + session (guard /admin)
  lib/
    domain/                  logique pure, testée sans base
      money.ts               centimes, formatage fr-FR
      cart.ts                panier (ids + quantités uniquement)
      shipping.ts            grilles de poids → devis
      orders.ts              statuts, transitions, numéro de commande
      content.ts             schémas de contenu éditorial (champs typés + Zod)
      slug.ts
    content/pages/           schémas des pages (ce que l'apiculteur peut éditer)
    server/                  logique serveur
      db/schema.ts           tables Drizzle + relations
      db/index.ts            client unique (pool postgres.js)
      db/migrate.ts          application des migrations au démarrage
      catalog.ts             produits, variantes, stock, livraison
      orders.ts              panier → commande, paiement, expédition, remboursement
      content.ts             lecture/écriture du contenu éditorial
      media.ts               upload, conversions WebP, bibliothèque
      auth.ts                scrypt, sessions en base, cookies HttpOnly
      notify.ts              emails métier
      payments/              provider.ts (interface), stripe.ts, manual.ts, index.ts
      mail/                  provider.ts (interface), brevo.ts, log.ts, templates.ts
      shipping/index.ts      interface Carrier + transporteur manuel
    components/              UI (ui/ shadcn, admin/, composants métier)
  routes/
    (site)/                  vitrine, catalogue, panier, commande, pages légales
    admin/                   espace apiculteur (auth requise)
    api/health               sonde de santé
    api/webhooks/payments/[provider]   webhook de paiement (idempotent)
    media/[file]             service des images téléversées (cache immutable)
```

### Principes de fonctionnement

- **Le panier ne contient que des identifiants et des quantités** (cookie).
  Prix, poids et stocks sont toujours relus depuis la base au moment du
  checkout ; les commandes figent des instantanés (titre, prix unitaire, poids).
- **Le stock n'est décrémenté qu'au paiement**, dans une transaction et avec
  `UPDATE … WHERE stock >= quantité`. Un webhook rejoué ne double jamais une
  commande (`markOrderPaid` est idempotent).
- **Le contenu éditorial est structuré** : la mise en page vit dans les
  composants Svelte, l'apiculteur ne remplit que des champs déclarés dans
  `src/lib/content/pages/*.ts`. Ajouter un champ = une ligne dans le schéma +
  une ligne dans le composant.
- **Pas de comptes clients** : commande invité, suivi par lien public
  (`/commande/confirmation/<token>`).

## Direction artistique

Le site est construit comme une étiquette de pot :

- **Papier & encre** : fond papier (`--paper`), texte encre (`--ink`), filets fins, grain très léger. CTA ambre miel, accents menthe (reprise de la barre du logo).
- **Typographie** : `Archivo` (capitales grasses, titres), `Inter` (texte), `Caveat` (annotations manuscrites, clin d'œil à la signature du logo).
- **Motifs maison** générés en SVG, sans images externes :
  - `LabelArt.svelte` : tache d'aquarelle + gribouillis à l'encre, un par miel (`$lib/design/accents.ts`, `$lib/design/scribble.ts`) — utilisé sur les fiches produit et les cartes du catalogue ;
  - `Swarm.svelte` / `nuee.png` : la « nuée » de points (essaim), animée avec parcimonie (`prefers-reduced-motion` respecté) ;
  - `InkUnderline` : trait à main levée sous les titres.
- **Photos** : `brand/photos/` (fichiers sources) alimentent la médiathèque via `npm run db:seed` ; le logo et la nuée sont dans `static/brand/`.
- **Couleur par miel** : colonne `products.accent` (choisie dans l'admin, voir `ACCENTS`). C'est la couleur de l'étiquette du pot qui colore le titre et la tache de la fiche.
- **Mouvement** : apparitions au défilement (`$lib/actions/reveal.ts`), tracé des gribouillis au survol / à l'ouverture, nuée qui « s'envole » à l'arrivée sur l'accueil.

## Brancher les prestataires

### Paiement

1. `PAYMENT_PROVIDER=stripe`, puis `STRIPE_SECRET_KEY` et
   `STRIPE_WEBHOOK_SECRET` (Stripe Dashboard → Developers → Webhooks).
2. Endpoint webhook : `https://<domaine>/api/webhooks/payments/stripe`,
   événements `checkout.session.completed` (et `checkout.session.expired`).
3. En développement : `PAYMENT_PROVIDER=manual` redirige vers une page de
   paiement simulée (`/commande/simuler/<token>`) qui déroule tout le tunnel
   sans clé.

Pour un autre prestataire : implémenter `PaymentProvider`
(`src/lib/server/payments/provider.ts`) dans un nouveau fichier et l'ajouter au
registre de `src/lib/server/payments/index.ts`.

### Emails

- `MAIL_PROVIDER=log` écrit les emails dans les logs (développement).
- `MAIL_PROVIDER=brevo` : renseigner `BREVO_API_KEY`, `MAIL_FROM_EMAIL`
  (domaine validé SPF/DKIM), `SHOP_EMAIL` (adresse de réception des commandes
  et messages).
- Autre fournisseur : implémenter `MailProvider`
  (`src/lib/server/mail/provider.ts`) et l'enregistrer dans `mail/index.ts`.

### Livraison / transporteurs

- Les services proposés et leurs tarifs par tranche de poids sont gérés dans
  **Admin → Livraison** (aucun déploiement nécessaire pour changer de livreur).
- Le transporteur par défaut est `manual` : le bordereau est édité chez le
  transporteur, le numéro de suivi est saisi dans la commande, le client reçoit
  un email d'expédition.
- Pour automatiser (Boxtal, Sendcloud, Colissimo…), implémenter `Carrier` dans
  `src/lib/server/shipping/` et l'ajouter au registre ; les services créés en
  admin avec cet `carrierId` bénéficieront de la génération de bordereau.

## Espace apiculteur (`/admin`)

| Écran | Rôle |
| --- | --- |
| Tableau de bord | commandes à expédier, paiements en attente, messages non lus, stocks bas |
| Produits | créer/modifier un miel, ses pots (libellé, prix, poids d'expédition, stock), stock ajustable en un clic |
| Commandes | détail, expédition (n° de suivi), annulation, remboursement (stock restauré) |
| Contenu | textes et photos des pages du site, mise en page figée |
| Photos | bibliothèque, upload (WebP + tailles générées), description obligatoire, suppression bloquée si utilisée |
| Livraison | services et tranches de poids/prix |
| Messages | messages du formulaire de contact |

## À faire avant l'ouverture

- [ ] Remplir les mentions légales, CGV et politique de confidentialité
      (Admin → Contenu → Pages légales) : SIRET, hébergeur, assurance,
      médiateur de la consommation
- [ ] Activer Stripe en production + configurer le webhook
- [ ] Valider le domaine d'envoi Brevo (SPF/DKIM) et tester un email réel
- [ ] Remplacer les photos de `brand/photos/` par les photos définitives (mêmes noms de fichiers) puis relancer l'import
- [ ] Vérifier les tarifs Colissimo / Mondial Relay et le poids réel des colis
- [ ] Mettre en place les sauvegardes hors site et tester une restauration
- [ ] Passer `ADMIN_PASSWORD` à un mot de passe fort, sauvegardé hors du dépôt

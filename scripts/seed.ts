/**
 * Seed data: site identity, editable page content, media library (real photos
 * from brand/photos), honey catalogue, shipping grid and admin account.
 *
 *   npm run db:seed
 *
 * Idempotent: only fills what is empty (content already edited in the admin is
 * never overwritten).
 */
import { randomUUID, randomBytes, scryptSync } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { eq } from 'drizzle-orm';
import * as schema from '../src/lib/server/db/schema';

const {
	products,
	productVariants,
	media,
	pages,
	shippingServices,
	shippingRates,
	users
} = schema;

const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://envolee:envolee@localhost:5434/envolee';
const MEDIA_DIR = path.resolve(process.cwd(), process.env.MEDIA_DIR ?? './data/media');
const PHOTOS_DIR = path.resolve(process.cwd(), 'brand/photos');
const SIZES = [640, 1200, 2000];

const sql = postgres(DATABASE_URL, { max: 1, onnotice: () => {} });
const db = drizzle(sql, { schema });

/* ------------------------------------------------------------------ */
/* Photos                                                              */
/* ------------------------------------------------------------------ */

async function createMediaFromPhoto(photo: string, alt: string): Promise<number> {
	const filename = randomUUID();
	await fs.mkdir(MEDIA_DIR, { recursive: true });
	const input = await fs.readFile(path.join(PHOTOS_DIR, photo));

	let width = 0;
	let height = 0;
	let sizeBytes = 0;

	for (const size of SIZES) {
		const target = path.join(MEDIA_DIR, `${filename}-${size}.webp`);
		const info = await sharp(input)
			.rotate()
			.resize({ width: size, withoutEnlargement: true })
			.webp({ quality: 80 })
			.toFile(target);
		sizeBytes += info.size;
		if (size === SIZES[SIZES.length - 1]) {
			width = info.width;
			height = info.height;
		}
	}

	const [row] = await db
		.insert(media)
		.values({ filename, mime: 'image/webp', width, height, sizeBytes, alt })
		.returning();
	return row.id;
}

/* ------------------------------------------------------------------ */
/* Default content                                                     */
/* ------------------------------------------------------------------ */

async function seedContent(ids: Record<string, number>) {
	const site = {
		brandName: "L'Envolée",
		tagline: 'Miels, élevage et sélection',
		contactEmail: 'lenvolee.api@gmail.com',
		phone: '',
		location: 'Parc Naturel Régional des Pyrénées Ariégeoises',
		footerNote: 'Élevage de reines · Miels de crû · Agriculture biologique'
	};

	const home = {
		hero: {
			title: 'Le miel des Pyrénées',
			subtitle:
				'Miels de crû récoltés en Ariège, élevage de reines et formations. Une apiculture biologique, à taille humaine.',
			image: ids.hero
		},
		intro:
			"**L'Envolée** est née en 2021 d'une envie simple : faire de la passion des abeilles son métier.\n\nÉlevage de reines, sélection de colonies rustiques et adaptées à leur environnement, production de miels de crû : chaque pot raconte le même terroir, entre montagne et prairies fleuries.",
		figures: [
			{ value: '2021', label: 'Naissance de l’exploitation' },
			{ value: '100 %', label: 'Miel d’agriculture biologique' },
			{ value: '6', label: 'Miels de crû dans l’année' }
		],
		productsTitle: 'Nos miels',
		productsIntro:
			'Six cuvées, six couleurs, une même montagne. Récoltées au fil des floraisons, d’avril à septembre.',
		story: {
			title: 'Être apiculteur, ici',
			body: "Les pollinisateurs sont en danger : dégradation des paysages, nouveaux parasites et prédateurs, maladies, pesticides.\n\nLe but de mon activité est de **mettre en valeur et sélectionner des colonies plus rustiques**, résistantes et adaptatives, sans oublier leur capacité à produire du miel. Mes colonies sont situées au sein du **Parc Naturel Régional des Pyrénées Ariégeoises** où les abeilles butinent d'avril à septembre des plantes sauvages.\n\nDans un désir d'être le plus respectueux possible avec les abeilles et l'environnement, l'exploitation est labélisée **Agriculture Biologique**.",
			image: ids.rucher
		}
	};

	const honeys = {
		hero: {
			title: 'Les miels',
			subtitle:
				'Six miels de crû, récoltés pot par pot dans les Pyrénées Ariégeoises, en agriculture biologique.',
			image: ids.prairie
		},
		intro:
			'Chaque miel est récolté séparément, sans mélange ni chauffage. Le poids indiqué est celui du pot ; la livraison se fait par colis suivi, calé et protégé.'
	};

	const farming = {
		hero: {
			title: 'Élevage',
			subtitle: 'Reines sélectionnées pour leur rusticité et leur adaptabilité au territoire.',
			image: ids.cadres
		},
		sections: [
			{
				title: 'Sélection des colonies',
				body: "Je sélectionne les colonies les plus **rustiques, résistantes et adaptatives** à l'environnement local. L'objectif n'est pas seulement de produire du miel, mais de faire vivre des abeilles capables de faire face aux aléas du climat de montagne et aux pressions sanitaires.\n\nLes reines sont élevées directement sur l'exploitation, à partir des souches les plus prometteuses.",
				image: ids.cadres
			},
			{
				title: 'Un élevage respectueux',
				body: "L'exploitation est **labélisée Agriculture Biologique**. Les colonies sont suivies tout au long de l'année, avec des soins minimaux et une attention constante portée au bien-être des abeilles.\n\nLes ruches sont réparties sur plusieurs sites du Parc Naturel Régional des Pyrénées Ariégeoises, pour suivre les floraisons et éviter la concentration.",
				image: ids.prairie
			}
		]
	};

	const courses = {
		hero: {
			title: 'Formations',
			subtitle: 'S’initier ou se perfectionner auprès d’un apiculteur professionnel.',
			image: ids.formation
		},
		intro:
			"Des journées de formation en petit groupe, sur l'exploitation, pour découvrir ou approfondir la conduite d'un rucher.",
		courses: [
			{
				title: "Initiation à l'apiculture",
				body: "Une journée pour découvrir le monde des abeilles : biologie de la colonie, rôle de l'apiculteur, ouverture de ruche et observation. Repartez avec les bases pour installer sereinement vos premières ruches.\n\nMatériel fourni, tenue adaptée demandée.",
				image: ids.formation,
				price: '80 € la journée'
			},
			{
				title: 'Élevage de reines',
				body: "Pour les apiculteurs déjà installés : méthode de greffage, élevage de cellules royales, sélection et marquage des reines.\n\nDeux jours en saison, en petit comité.",
				image: ids.formationSalle,
				price: '160 € les deux jours'
			}
		],
		contactNote:
			"Les places sont limitées. Pour réserver ou poser une question, utilisez la [page contact](/contact)."
	};

	const contact = {
		hero: {
			title: 'Contact',
			subtitle: 'Une question sur les miels, une commande particulière ou une formation ?',
			image: ids.rucher
		},
		intro:
			"Écrivez-moi directement, je réponds dès que possible entre deux ouvertures de ruches. Vous pouvez aussi m'écrire au marché ou par email."
	};

	const legal = {
		mentionsLegales:
			'## Éditeur du site\n\n**L’Envolée** — exploitation apicole individuelle, Parc Naturel Régional des Pyrénées Ariégeoises.\n\nEmail : lenvolee.api@gmail.com\n\nNuméro de siret et de TVA à compléter.\n\n## Hébergement\n\nHébergement : à compléter (nom et adresse de l’hébergeur).',
		cgv:
			'## Conditions générales de vente\n\nLes présentes conditions générales de vente régissent la vente en ligne des miels et prestations de formation proposés sur ce site.\n\n### Prix\n\nLes prix sont indiqués en euros toutes taxes comprises. TVA non applicable, art. 293 B du CGI (franchise en base). Les frais de livraison sont précisés avant la validation de la commande.\n\n### Paiement\n\nLe paiement s’effectue par carte bancaire auprès de notre prestataire de paiement sécurisé.\n\n### Livraison\n\nLes commandes sont expédiées par colis (tarifs et délais indiqués au moment de la commande) à l’adresse fournie.\n\n### Droit de rétractation\n\nConformément aux articles L.221-18 et suivants du code de la consommation, vous disposez de quatorze (14) jours à compter de la réception du colis pour exercer votre droit de rétractation, sans avoir à justifier de motif. Les produits doivent être retournés dans leur emballage d’origine, en bon état.\n\n### Litiges\n\nEn cas de litige, une solution amiable sera recherchée avant toute action judiciaire.',
		confidentialite:
			'## Politique de confidentialité\n\nCe site utilise uniquement des cookies techniques strictement nécessaires à son fonctionnement (panier et session d’administration), sans traceur publicitaire ni outil de mesure d’audience.\n\n### Données collectées\n\nLes informations demandées lors d’une commande (nom, adresse, email) sont utilisées uniquement pour traiter et livrer la commande. Elles ne sont ni vendues ni transmises à des tiers, hors prestataires nécessaires à l’exécution du service (transporteur, prestataire de paiement).\n\n### Vos droits\n\nConformément au RGPD, vous disposez d’un droit d’accès, de rectification et d’effacement de vos données en nous écrivant à lenvolee.api@gmail.com.\n\n### Durée de conservation\n\nLes données de commande sont conservées pendant la durée légale obligatoire (10 ans pour les documents comptables).'
	};

	const all: Array<[string, unknown]> = [
		['site', site],
		['home', home],
		['honeys', honeys],
		['farming', farming],
		['courses', courses],
		['contact', contact],
		['legal', legal]
	];

	for (const [key, content] of all) {
		const existing = await db.select().from(pages).where(eq(pages.key, key)).limit(1);
		if (existing.length > 0) continue;
		await db.insert(pages).values({ key, content });
	}
}

/* ------------------------------------------------------------------ */
/* Catalogue, livraison, admin                                         */
/* ------------------------------------------------------------------ */

async function seedCatalog(ids: Record<string, number>) {
	const existing = await db.select().from(products).limit(1);
	if (existing.length > 0) return;

	const catalogue = [
		{
			slug: 'printemps',
			title: 'Printemps',
			accent: 'printemps',
			imageId: null,
			description:
				'Le premier miel de la saison : clair, doux et floral, butiné sur les fruitiers et les fleurs des prés.',
			variants: [
				{ label: 'Pot de 250 g', priceCents: 700, stock: 20, weightG: 400 },
				{ label: 'Pot de 500 g', priceCents: 1250, stock: 14, weightG: 750 }
			]
		},
		{
			slug: 'acacia',
			title: 'Acacia',
			accent: 'acacia',
			imageId: ids.potAcacia,
			description:
				'Or clair, texture soyeuse et goût très doux. Le miel que tout le monde aime, à la récolte fragile.',
			variants: [
				{ label: 'Pot de 250 g', priceCents: 900, stock: 16, weightG: 400 },
				{ label: 'Pot de 500 g', priceCents: 1600, stock: 12, weightG: 750 }
			]
		},
		{
			slug: 'foret',
			title: 'Forêt',
			accent: 'foret',
			imageId: null,
			description:
				'Un miel de sous-bois, ambré et boisé, aux notes de ronce et de résineux. Parfait en tartine ou en cuisine.',
			variants: [
				{ label: 'Pot de 250 g', priceCents: 850, stock: 14, weightG: 400 },
				{ label: 'Pot de 500 g', priceCents: 1500, stock: 10, weightG: 750 }
			]
		},
		{
			slug: 'montagne',
			title: 'Montagne',
			accent: 'montagne',
			imageId: ids.potMontagne,
			description:
				"Un miel d'été, doux et floral, récolté sur les prairies d'altitude. Le classique de la maison, à la texture fondante.",
			variants: [
				{ label: 'Pot de 250 g', priceCents: 750, stock: 24, weightG: 400 },
				{ label: 'Pot de 500 g', priceCents: 1350, stock: 18, weightG: 750 },
				{ label: 'Pot de 1 kg', priceCents: 2500, stock: 8, weightG: 1400 }
			]
		},
		{
			slug: 'haute-montagne',
			title: 'Haute montagne',
			accent: 'haute-montagne',
			imageId: ids.potHaute,
			description:
				'Récolté plus haut, plus tard : un miel plus puissant, aux notes de thym et de génépi.',
			variants: [
				{ label: 'Pot de 250 g', priceCents: 800, stock: 12, weightG: 400 },
				{ label: 'Pot de 500 g', priceCents: 1450, stock: 8, weightG: 750 }
			]
		},
		{
			slug: 'bruyere',
			title: 'Bruyère',
			accent: 'bruyere',
			imageId: null,
			description:
				'Rare, récolté tard en saison : couleur caramel, texture gélifiante et parfum intense. Idéal sur un plateau de fromages.',
			variants: [
				{ label: 'Pot de 250 g', priceCents: 1100, stock: 6, weightG: 400 },
				{ label: 'Pot de 500 g', priceCents: 1950, stock: 3, weightG: 750 }
			]
		}
	];

	for (const [index, entry] of catalogue.entries()) {
		const [product] = await db
			.insert(products)
			.values({
				slug: entry.slug,
				title: entry.title,
				description: entry.description,
				accent: entry.accent,
				imageId: entry.imageId,
				active: true,
				position: index
			})
			.returning();

		await db.insert(productVariants).values(
			entry.variants.map((variant, i) => ({
				productId: product.id,
				label: variant.label,
				priceCents: variant.priceCents,
				stock: variant.stock,
				weightG: variant.weightG,
				sku: null,
				position: i,
				active: true
			}))
		);
	}
}

async function seedShipping() {
	const existing = await db.select().from(shippingServices).limit(1);
	if (existing.length > 0) return;

	const [colissimo] = await db
		.insert(shippingServices)
		.values({
			carrierId: 'manual',
			serviceId: 'colissimo-home',
			label: 'Colissimo à domicile',
			description: 'Livraison en 2 à 3 jours ouvrés, remise sans signature.',
			active: true,
			position: 0
		})
		.returning();

	const [relay] = await db
		.insert(shippingServices)
		.values({
			carrierId: 'manual',
			serviceId: 'mondial-relay-pickup',
			label: 'Mondial Relay — point relais',
			description: 'Retrait en point relais sous 3 à 5 jours. Écologique et économique.',
			active: true,
			position: 1
		})
		.returning();

	const colissimoRates = [
		{ min: 0, max: 500, price: 590 },
		{ min: 501, max: 1000, price: 790 },
		{ min: 1001, max: 2000, price: 990 },
		{ min: 2001, max: 5000, price: 1290 }
	];
	const relayRates = [
		{ min: 0, max: 500, price: 450 },
		{ min: 501, max: 1000, price: 590 },
		{ min: 1001, max: 3000, price: 790 }
	];

	await db.insert(shippingRates).values([
		...colissimoRates.map((r) => ({
			servicePk: colissimo.id,
			minWeightG: r.min,
			maxWeightG: r.max,
			priceCents: r.price
		})),
		...relayRates.map((r) => ({
			servicePk: relay.id,
			minWeightG: r.min,
			maxWeightG: r.max,
			priceCents: r.price
		}))
	]);
}

async function seedAdmin() {
	const existing = await db.select().from(users).limit(1);
	if (existing.length > 0) return;
	const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
	const password = process.env.ADMIN_PASSWORD ?? '';
	if (!email || !password) {
		console.warn('ADMIN_EMAIL / ADMIN_PASSWORD absents : compte admin non créé.');
		return;
	}
	const salt = randomBytes(16).toString('hex');
	const hash = scryptSync(password, salt, 64).toString('hex');
	await db.insert(users).values({ email, passwordHash: `scrypt$${salt}$${hash}` });
	console.info(`Compte administrateur créé : ${email}`);
}

/* ------------------------------------------------------------------ */

async function main() {
	console.info('→ Médias');
	const ids: Record<string, number> = {};
	const existingMedia = await db.select().from(media).limit(1);
	if (existingMedia.length === 0) {
		const photos: Array<[string, string, string]> = [
			['hero', 'hero.jpg', 'Les six miels de l’Envolée alignés sur une table de bois'],
			['rucher', 'rucher.jpg', 'Ruches au pied des Pyrénées'],
			['prairie', 'rucher-prairie.jpg', 'Rucher dans une prairie fleurie'],
			['cadres', 'cadres.jpg', 'Cadres de miel et abeilles'],
			['formation', 'formation.jpg', 'Formation au rucher'],
			['formationSalle', 'formation-salle.jpg', 'Formation en salle'],
			['potMontagne', 'pot-montagne.jpg', 'Pot de miel de montagne'],
			['potAcacia', 'pot-acacia.jpg', 'Pot de miel d’acacia'],
			['potHaute', 'pot-haute-montagne.jpg', 'Pot de miel de haute montagne']
		];
		for (const [key, file, alt] of photos) {
			ids[key] = await createMediaFromPhoto(file, alt);
		}
	} else {
		const rows = await db.select().from(media);
		for (const row of rows) {
			if (row.alt.includes('alignés')) ids.hero = row.id;
			if (row.alt.includes('pied des Pyrénées')) ids.rucher = row.id;
			if (row.alt.includes('prairie')) ids.prairie = row.id;
			if (row.alt.includes('Cadres')) ids.cadres = row.id;
			if (row.alt === 'Formation au rucher') ids.formation = row.id;
			if (row.alt.includes('salle')) ids.formationSalle = row.id;
			if (row.alt.includes('montagne') && row.alt.includes('Pot')) ids.potMontagne = row.id;
			if (row.alt.includes('acacia')) ids.potAcacia = row.id;
			if (row.alt.includes('haute')) ids.potHaute = row.id;
		}
	}

	console.info('→ Contenu des pages');
	await seedContent(ids);
	console.info('→ Catalogue');
	await seedCatalog(ids);
	console.info('→ Livraison');
	await seedShipping();
	console.info('→ Administrateur');
	await seedAdmin();

	console.info('✓ Terminé');
	await sql.end();
}

main().catch(async (error) => {
	console.error(error);
	await sql.end();
	process.exit(1);
});

<script lang="ts">
	import { ArrowRight, ArrowUpRight } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import Media from '$lib/components/Media.svelte';
	import Markdown from '$lib/components/Markdown.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import SectionHeading from '$lib/components/SectionHeading.svelte';
	import Swarm from '$lib/components/Swarm.svelte';
	import LabelArt from '$lib/components/LabelArt.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { ACCENTS, ACCENT_ORDER } from '$lib/design/accents';
	import type { MediaInfo } from '$lib/media';

	type HomeContent = {
		hero: { title: string; subtitle: string; image: number | null };
		intro: string;
		figures: Array<{ value: string; label: string }>;
		productsTitle: string;
		productsIntro: string;
		story: { title: string; body: string; image: number | null };
	};

	type HomeProduct = {
		id: number;
		slug: string;
		title: string;
		description: string;
		accent?: string | null;
		image?: MediaInfo | null;
		variants: Array<{ id: number; label: string; priceCents: number; stock: number; active: boolean }>;
	};

	let {
		content,
		media,
		products
	}: {
		content: HomeContent;
		media: Record<number, MediaInfo>;
		products: HomeProduct[];
	} = $props();

	const titleWords = $derived(content.hero.title.trim().split(/\s+/).filter(Boolean));
	const titleLead = $derived(titleWords.slice(0, -1).join(' '));
	const titleLast = $derived(
		titleWords.length > 0 ? titleWords[titleWords.length - 1] : content.hero.title
	);

	const engagements = [
		{
			n: '01',
			title: 'Élevage de reines',
			text: 'Colonies rustiques et adaptatives, reines élevées directement sur l’exploitation.',
			href: '/elevage',
			accent: 'foret'
		},
		{
			n: '02',
			title: 'Miels de crû',
			text: 'Six cuvées récoltées séparément, sans mélange ni chauffage.',
			href: '/miels',
			accent: 'montagne'
		},
		{
			n: '03',
			title: 'Formations',
			text: 'Initiation et perfectionnement, en petit groupe, sur le rucher.',
			href: '/formations',
			accent: 'bruyere'
		}
	];
</script>

<!-- Bandeau d'accueil -->
<section class="grain relative overflow-hidden">
	<div class="container-site pt-8 pb-12 sm:pt-10 sm:pb-16">
		<div
			class="eyebrow flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-ink/15 pb-4"
		>
			<span>Agriculture biologique</span>
			<span class="text-mint">✺</span>
			<span>Pyrénées Ariégeoises</span>
			<span class="text-mint">✺</span>
			<span>Depuis 2021</span>
			<span class="ml-auto hidden text-ink-soft sm:inline">Apiculteur récoltant</span>
		</div>

		<div class="grid items-center gap-12 pt-10 lg:grid-cols-[1.06fr_1fr] lg:gap-14 lg:pt-14">
			<div>
				<h1 class="text-[3rem] leading-[0.86] uppercase sm:text-[4.4rem] lg:text-[5.2rem]">
					{#if titleLead}
						{titleLead}<br />
					{/if}
					<span class="relative inline-block">
						{titleLast}
						<LabelArt
							accent="montagne"
							plain
							class="absolute top-1/2 left-1/2 -z-10 h-[135%] w-[124%] -translate-x-1/2 -translate-y-1/2 opacity-95"
						/>
					</span>
				</h1>

				<p class="script mt-5 text-3xl text-ink-soft">récolté à la main, en Ariège</p>

				<p class="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
					{content.hero.subtitle}
				</p>

				<div class="mt-8 flex flex-wrap items-center gap-3">
					<Button href="/miels" size="lg" class="h-12 rounded-full px-7 text-[0.95rem] font-semibold">
						Découvrir les miels
						<ArrowRight class="ml-1 size-4" />
					</Button>
					<Button
						href="/elevage"
						variant="outline"
						size="lg"
						class="h-12 rounded-full border-ink/25 bg-transparent px-7 text-[0.95rem]"
					>
						L’élevage
					</Button>
				</div>

				<div class="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-ink/12 pt-5">
					{#each ACCENT_ORDER as key (key)}
						<a
							href="/miels"
							class="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-ink-soft uppercase transition-colors hover:text-ink"
						>
							<span
								class="inline-block size-3 rounded-full ring-1 ring-ink/10 transition-transform group-hover:scale-125"
								style={`background: ${ACCENTS[key].blob}`}
							></span>
							{ACCENTS[key].label}
						</a>
					{/each}
				</div>
			</div>

			<div class="relative mx-auto w-full max-w-xl lg:max-w-none">
				<Swarm variant="fly" delay={250} class="absolute -top-10 -right-4 z-0 w-44 opacity-75 sm:w-60" />
				<div class="photo-mat relative -rotate-[1.4deg] rounded-2xl">
					<Media
						media={media[content.hero.image ?? -1]}
						class="aspect-[4/3] w-full rounded-xl object-cover"
						sizes="(min-width: 1024px) 46vw, 100vw"
						loading="eager"
						fetchpriority="high"
					/>
				</div>
				<div
					class="absolute -bottom-5 -left-3 rotate-[-3deg] rounded-xl border border-ink/15 bg-paper-light px-4 py-2 shadow-soft sm:-left-6"
				>
					<p class="script text-2xl leading-none">six miels de crû</p>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Les miels -->
<section class="container-site py-16 sm:py-20">
	<div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
		<SectionHeading
			eyebrow="Récoltes de l’année"
			title={content.productsTitle}
			intro={content.productsIntro}
			underline
		/>
		<Button href="/miels" variant="ghost" class="rounded-full text-ink hover:bg-secondary">
			Tous les miels
			<ArrowRight class="ml-1 size-4" />
		</Button>
	</div>

	{#if products.length > 0}
		<div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each products as product, i (product.id)}
				<div use:reveal={{ delay: (i % 3) * 90 }}>
					<ProductCard {product} />
				</div>
			{/each}
		</div>
	{:else}
		<p
			class="mt-10 rounded-2xl border border-dashed border-ink/25 p-10 text-center text-sm text-ink-soft"
		>
			Le catalogue est en préparation. Revenez bientôt !
		</p>
	{/if}
</section>

<!-- Manifeste -->
<section class="grain relative overflow-hidden border-y border-ink/10 bg-paper-deep py-16 sm:py-24">
	<Swarm class="absolute -top-16 -left-16 w-64 opacity-25 sm:w-80" />
	<div class="container-site relative">
		<div class="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
			<div>
				<p class="eyebrow flex items-center gap-2.5">
					<span class="inline-block h-[2px] w-6 rounded-full bg-mint"></span>
					L’exploitation
				</p>
				<h2 class="mt-4 text-4xl leading-[0.94] uppercase sm:text-5xl lg:text-6xl">
					Des colonies rustiques,<br />
					un miel
					<span class="ink-underline" style="--tint: var(--honey)">vrai</span>.
				</h2>
				<p class="script mt-4 text-3xl text-ink-soft">— à taille humaine, depuis 2021</p>
			</div>

			<div class="flex flex-col justify-center">
				<Markdown source={content.intro} class="text-[1.02rem]" />
			</div>
		</div>

		{#if content.figures.length > 0}
			<dl class="mt-12 grid gap-6 border-t border-ink/15 pt-8 sm:grid-cols-3 sm:gap-10">
				{#each content.figures as figure, i (i)}
					<div use:reveal={{ delay: i * 100 }}>
						<dt class="font-display text-5xl font-extrabold sm:text-6xl">{figure.value}</dt>
						<dd class="mt-2 max-w-[16rem] text-sm text-ink-soft">{figure.label}</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</div>
</section>

<!-- Histoire -->
<section class="container-site py-16 sm:py-24">
	<div class="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
		<div class="relative mx-auto w-full max-w-xl lg:max-w-none">
			<div class="photo-mat relative rotate-[1.2deg] rounded-2xl">
				<Media
					media={media[content.story.image ?? -1]}
					class="aspect-[4/3] w-full rounded-xl object-cover"
					sizes="(min-width: 1024px) 46vw, 100vw"
				/>
			</div>
			<LabelArt
				accent="foret"
				class="absolute -right-8 -bottom-10 -z-10 w-40 opacity-70 sm:w-52"
			/>
		</div>

		<div>
			<SectionHeading
				eyebrow="Notre histoire"
				title={content.story.title}
				script="un rucher au cœur des Pyrénées"
				underline
			/>
			<Markdown source={content.story.body} class="mt-6" />
		</div>
	</div>
</section>

<!-- Engagements -->
<section class="container-site pb-16 sm:pb-20">
	<div class="grid gap-0 border-t border-ink/15 sm:grid-cols-3">
		{#each engagements as item, i (item.n)}
			<a
				href={item.href}
				class="group relative flex flex-col gap-3 border-b border-ink/15 px-0 py-8 transition-colors sm:border-b-0 sm:px-6 sm:py-10 sm:first:pl-0 sm:last:pr-0 {i >
				0
					? 'sm:border-l'
					: ''}"
				use:reveal={{ delay: i * 90 }}
			>
				<div class="flex items-center justify-between">
					<span class="font-display text-sm font-extrabold tracking-[0.2em] text-ink-soft">
						{item.n}
					</span>
					<span
						class="inline-flex size-9 items-center justify-center rounded-full border border-ink/15 text-ink transition-all group-hover:border-ink/40 group-hover:bg-primary"
					>
						<ArrowUpRight class="size-4" />
					</span>
				</div>
				<h3 class="mt-2 text-2xl uppercase">{item.title}</h3>
				<p class="max-w-xs text-sm leading-relaxed text-ink-soft">{item.text}</p>
				<span class="mt-2 inline-flex items-center gap-2">
					<span
						class="inline-block h-[3px] w-8 rounded-full"
						style={`background: ${ACCENTS[item.accent as keyof typeof ACCENTS].blob}`}
					></span>
				</span>
			</a>
		{/each}
	</div>
</section>

<!-- Appel à l'action -->
<section class="container-site pb-4">
	<div
		class="grain relative overflow-hidden rounded-3xl border border-ink/12 bg-paper-deep px-6 py-14 text-center sm:px-12 sm:py-20"
	>
		<Swarm class="absolute -top-10 -right-10 w-56 opacity-30 sm:w-72" />
		<p class="eyebrow">Une envie, une question ?</p>
		<h2 class="mx-auto mt-4 max-w-2xl text-4xl leading-[0.94] uppercase sm:text-5xl">
			Écrivez-moi, je réponds entre deux ruches
		</h2>
		<p class="script mt-4 text-3xl text-ink-soft">commande particulière, coffret, formation…</p>
		<Button href="/contact" size="lg" class="mt-8 h-12 rounded-full px-7 text-[0.95rem] font-semibold">
			Me contacter
			<ArrowRight class="ml-1 size-4" />
		</Button>
	</div>
</section>

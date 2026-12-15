<script lang="ts">
	import { Check, Mail, MapPin, Send } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import PageHero from '$lib/components/PageHero.svelte';
	import Markdown from '$lib/components/Markdown.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { absoluteUrl, breadcrumbJsonLd, metaDescription } from '$lib/seo';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let sending = $state(false);
	const content = $derived(data.content);
	const title = $derived(`Contact — ${data.site.brandName}`);
	const description = $derived(metaDescription(content.hero.subtitle));
	const jsonLd = $derived([
		{
			'@context': 'https://schema.org',
			'@type': 'ContactPage',
			name: title,
			description,
			url: absoluteUrl(data.siteUrl, '/contact'),
			isPartOf: { '@id': `${data.siteUrl}/#website` },
			about: { '@id': `${data.siteUrl}/#business` }
		},
		breadcrumbJsonLd(data.siteUrl, [
			{ name: 'Accueil', path: '/' },
			{ name: 'Contact', path: '/contact' }
		])
	]);
</script>

<Seo
	{title}
	{description}
	image={data.media[content.hero.image ?? -1]}
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
	{jsonLd}
/>

<PageHero
	title={content.hero.title}
	subtitle={content.hero.subtitle}
	media={data.media[content.hero.image ?? -1]}
/>

<section class="container-site py-14 sm:py-20">
	<div class="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
		<div>
			<Markdown source={content.intro} />
			<div class="mt-8 space-y-4 text-sm">
				{#if data.site.contactEmail}
					<a
						class="flex items-center gap-3 text-foreground transition-colors hover:text-primary"
						href={`mailto:${data.site.contactEmail}`}
					>
						<span class="inline-flex size-10 items-center justify-center rounded-xl bg-honey-soft text-amber-800">
							<Mail class="size-[18px]" />
						</span>
						<span class="break-all">{data.site.contactEmail}</span>
					</a>
				{/if}
				{#if data.site.location}
					<div class="flex items-center gap-3 text-muted-foreground">
						<span class="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
							<MapPin class="size-[18px]" />
						</span>
						<span>{data.site.location}</span>
					</div>
				{/if}
			</div>
		</div>

		<div class="rounded-3xl border border-border/80 bg-card p-6 shadow-soft sm:p-8">
			{#if form?.sent}
				<div class="py-8 text-center">
					<span class="inline-flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
						<Check class="size-6" />
					</span>
					<h2 class="mt-4 font-display text-2xl">Message envoyé</h2>
					<p class="mt-2 text-sm text-muted-foreground">
						Merci ! Je vous réponds dès que possible.
					</p>
				</div>
			{:else}
				{#if form?.errors?.length}
					<div class="mb-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
						{#each form.errors as error}
							<p>{error}</p>
						{/each}
					</div>
				{/if}

				<form
					method="POST"
					action="?/send"
					class="space-y-5"
					use:enhance={() => {
						sending = true;
						return async ({ update }) => {
							await update();
							sending = false;
						};
					}}
				>
					<div class="grid gap-5 sm:grid-cols-2">
						<div class="grid gap-2">
							<Label for="name">Votre nom</Label>
							<Input id="name" name="name" required autocomplete="name" value={form?.values?.name ?? ''} />
						</div>
						<div class="grid gap-2">
							<Label for="email">Votre email</Label>
							<Input
								id="email"
								name="email"
								type="email"
								required
								autocomplete="email"
								value={form?.values?.email ?? ''}
							/>
						</div>
					</div>
					<div class="grid gap-2">
						<Label for="message">Votre message</Label>
						<Textarea
							id="message"
							name="message"
							rows={6}
							required
							placeholder="Bonjour, je souhaiterais…"
							value={form?.values?.message ?? ''}
						/>
					</div>
					<Button type="submit" size="lg" class="h-12 rounded-full px-7" disabled={sending}>
						<Send class="size-4" />
						{sending ? 'Envoi…' : 'Envoyer le message'}
					</Button>
				</form>
			{/if}
		</div>
	</div>
</section>

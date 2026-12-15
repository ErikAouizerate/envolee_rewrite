<script lang="ts">
	import { ArrowRight, Lock, Truck } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import Seo from '$lib/components/Seo.svelte';
	import { formatPrice, formatWeight } from '$lib/domain/money';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let submitting = $state(false);
	let selectedService = $state('');
	const activeService = $derived(selectedService || (data.quotes[0]?.serviceId ?? ''));

	const selectedQuote = $derived(data.quotes.find((q) => q.serviceId === activeService));
	const total: number | undefined = $derived(
		selectedQuote ? data.subtotalCents + selectedQuote.priceCents : undefined
	);
</script>

<Seo
	title={`Commande — ${data.site.brandName}`}
	description="Finalisez votre commande de miels : coordonnées, livraison et paiement sécurisé."
	noindex
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
/>

<section class="container-site py-10 sm:py-14">
	<h1 class="text-4xl leading-[0.92] uppercase sm:text-5xl">Finaliser la commande</h1>
	<p class="mt-2 text-sm text-muted-foreground">
		Livraison en France métropolitaine uniquement. Paiement sécurisé par carte bancaire.
	</p>

	{#if form?.errors?.length}
		<div class="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
			{#each form.errors as error}
				<p>{error}</p>
			{/each}
		</div>
	{/if}

	<form
		method="POST"
		action="?/submit"
		class="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update();
				submitting = false;
			};
		}}
	>
		<div class="space-y-8">
			<!-- Coordonnées -->
			<fieldset class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<legend class="sr-only">Coordonnées</legend>
				<h2 class="text-lg uppercase">Vos coordonnées</h2>
				<div class="mt-4 grid gap-4">
					<div class="grid gap-2">
						<Label for="email">Email</Label>
						<Input
							id="email"
							name="email"
							type="email"
							required
							autocomplete="email"
							placeholder="vous@exemple.fr"
							value={form?.values?.email ?? ''}
						/>
						<p class="text-xs text-muted-foreground">
							Vous recevrez la confirmation de commande et le suivi du colis à cette adresse.
						</p>
					</div>
					<div class="grid gap-2">
						<Label for="customerName">Nom et prénom</Label>
						<Input
							id="customerName"
							name="customerName"
							required
							autocomplete="name"
							value={form?.values?.customerName ?? ''}
						/>
					</div>
				</div>
			</fieldset>

			<!-- Adresse -->
			<fieldset class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<legend class="sr-only">Adresse de livraison</legend>
				<h2 class="text-lg uppercase">Adresse de livraison</h2>
				<div class="mt-4 grid gap-4">
					<div class="grid gap-2">
						<Label for="line1">Adresse</Label>
						<Input
							id="line1"
							name="line1"
							required
							autocomplete="address-line1"
							value={form?.values?.line1 ?? ''}
						/>
					</div>
					<div class="grid gap-2">
						<Label for="line2">Complément (optionnel)</Label>
						<Input id="line2" name="line2" autocomplete="address-line2" value={form?.values?.line2 ?? ''} />
					</div>
					<div class="grid gap-4 sm:grid-cols-[1fr_2fr]">
						<div class="grid gap-2">
							<Label for="postalCode">Code postal</Label>
							<Input
								id="postalCode"
								name="postalCode"
								required
								inputmode="numeric"
								autocomplete="postal-code"
								pattern="[0-9]{5}"
								value={form?.values?.postalCode ?? ''}
							/>
						</div>
						<div class="grid gap-2">
							<Label for="city">Ville</Label>
							<Input
								id="city"
								name="city"
								required
								autocomplete="address-level2"
								value={form?.values?.city ?? ''}
							/>
						</div>
					</div>
					<div class="grid gap-2">
						<Label for="note">Message (optionnel)</Label>
						<Textarea
							id="note"
							name="note"
							rows={3}
							placeholder="Une demande particulière pour votre commande…"
							value={form?.values?.note ?? ''}
						/>
					</div>
				</div>
			</fieldset>

			<!-- Livraison -->
			<fieldset class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<legend class="sr-only">Mode de livraison</legend>
				<div class="flex items-center gap-2">
					<Truck class="size-5 text-primary" />
					<h2 class="text-lg uppercase">Mode de livraison</h2>
				</div>
				<p class="mt-1 text-xs text-muted-foreground">
					Poids du colis : {formatWeight(data.totalWeightG)}
				</p>

				{#if data.quotes.length === 0}
					<p class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
						Ce colis dépasse nos tranches de livraison habituelles. Contactez-nous pour organiser l’envoi.
					</p>
				{:else}
					<div class="mt-4 grid gap-2.5">
						{#each data.quotes as quote (quote.serviceId)}
							<label
								class="has-[:checked]:border-primary has-[:checked]:bg-honey-soft/60 relative flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors hover:border-primary/50"
							>
								<input
									type="radio"
									name="serviceId"
									value={quote.serviceId}
									class="sr-only"
									bind:group={selectedService}
									checked={activeService === quote.serviceId}
								/>
								<span class="flex flex-col">
									<span class="text-sm font-medium">{quote.label}</span>
									<span class="mt-0.5 text-xs text-muted-foreground">{quote.description}</span>
								</span>
								<span class="font-display text-base font-semibold">
									{formatPrice(quote.priceCents)}
								</span>
							</label>
						{/each}
					</div>
				{/if}
			</fieldset>
		</div>

		<!-- Récapitulatif -->
		<aside class="h-fit rounded-2xl border border-border/80 bg-card p-6 shadow-soft lg:sticky lg:top-24">
			<h2 class="text-lg uppercase">Votre commande</h2>
			<ul class="mt-4 space-y-3 text-sm">
				{#each data.lines as line (line.variantId)}
					<li class="flex justify-between gap-3">
						<span class="text-muted-foreground">
							<span class="text-foreground">{line.productTitle}</span><br />
							{line.variantLabel} × {line.qty}
						</span>
						<span class="shrink-0 font-medium">{formatPrice(line.unitPriceCents * line.qty)}</span>
					</li>
				{/each}
			</ul>

			<dl class="mt-5 space-y-2 border-t border-border pt-4 text-sm">
				<div class="flex justify-between">
					<dt class="text-muted-foreground">Sous-total</dt>
					<dd>{formatPrice(data.subtotalCents)}</dd>
				</div>
				<div class="flex justify-between">
					<dt class="text-muted-foreground">Livraison</dt>
					<dd>{selectedQuote ? formatPrice(selectedQuote.priceCents) : '—'}</dd>
				</div>
				<div class="flex justify-between border-t border-border pt-2 font-display text-lg font-semibold">
					<dt>Total</dt>
					<dd>{total !== undefined ? formatPrice(total) : '—'}</dd>
				</div>
			</dl>

			<Button
				type="submit"
				size="lg"
				class="mt-6 h-12 w-full rounded-full text-[0.95rem]"
				disabled={submitting || data.quotes.length === 0}
			>
				<Lock class="size-4" />
				{submitting ? 'Redirection…' : 'Payer en toute sécurité'}
				{#if !submitting}<ArrowRight class="ml-1 size-4" />{/if}
			</Button>
			<p class="mt-3 text-center text-xs text-muted-foreground">
				Vous serez redirigé vers la page de paiement sécurisée.
			</p>
		</aside>
	</form>
</section>

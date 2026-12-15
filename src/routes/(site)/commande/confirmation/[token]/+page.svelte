<script lang="ts">
	import { CheckCircle2, Clock, Package } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import Seo from '$lib/components/Seo.svelte';
	import { formatPrice } from '$lib/domain/money';
	import { ORDER_STATUS_LABELS } from '$lib/domain/orders';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const order = $derived(data.order.order);
	const items = $derived(data.order.items);
	const isPaid = $derived(['paid', 'shipped'].includes(order.status));
	const isPending = $derived(order.status === 'pending_payment');
</script>

<Seo
	title={`Commande ${data.number} — ${data.site.brandName}`}
	description={`Suivi et confirmation de votre commande ${data.number}.`}
	noindex
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
/>

<section class="container-site py-12 sm:py-16">
	<div class="mx-auto max-w-2xl">
		{#if isPaid}
			<div class="text-center">
				<span class="inline-flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
					<CheckCircle2 class="size-7" />
				</span>
				<h1 class="mt-5 text-4xl leading-[0.92] uppercase">Merci pour votre commande !</h1>
				<p class="mt-3 text-muted-foreground">
					Votre commande <strong>{data.number}</strong> a bien été enregistrée. Un email de
					confirmation vous a été envoyé. Elle sera expédiée sous 2 à 4 jours ouvrés.
				</p>
			</div>
		{:else if isPending}
			<div class="text-center">
				<span class="inline-flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70">
					<Clock class="size-7" />
				</span>
				<h1 class="mt-5 text-4xl leading-[0.92] uppercase">Paiement en cours de validation</h1>
				<p class="mt-3 text-muted-foreground">
					Nous n’avons pas encore reçu la confirmation du paiement pour la commande
					<strong>{data.number}</strong>. Si vous venez de payer, patientez quelques secondes puis
					actualisez cette page.
				</p>
				<Button href={`/commande/confirmation/${data.order.order.publicToken}`} variant="outline" class="mt-6 h-11 rounded-full px-6">
					Actualiser
				</Button>
			</div>
		{:else}
			<div class="text-center">
				<h1 class="text-3xl uppercase">Commande {data.number}</h1>
				<p class="mt-3 text-muted-foreground">
					Statut : <strong>{ORDER_STATUS_LABELS[order.status]}</strong>
				</p>
			</div>
		{/if}

		<div class="mt-10 rounded-2xl border border-border/80 bg-card p-6 shadow-soft">
			<div class="flex items-center gap-2 text-sm font-medium">
				<Package class="size-4 text-primary" />
				Récapitulatif
			</div>
			<ul class="mt-4 space-y-3 text-sm">
				{#each items as item (item.id)}
					<li class="flex justify-between gap-3">
						<span class="text-muted-foreground">
							<span class="text-foreground">{item.productTitle}</span><br />
							{item.variantLabel} × {item.qty}
						</span>
						<span class="shrink-0 font-medium">{formatPrice(item.unitPriceCents * item.qty)}</span>
					</li>
				{/each}
			</ul>
			<dl class="mt-5 space-y-2 border-t border-border pt-4 text-sm">
				<div class="flex justify-between">
					<dt class="text-muted-foreground">Sous-total</dt>
					<dd>{formatPrice(order.subtotalCents)}</dd>
				</div>
				<div class="flex justify-between">
					<dt class="text-muted-foreground">{order.serviceLabel}</dt>
					<dd>{formatPrice(order.shippingCents)}</dd>
				</div>
				<div class="flex justify-between border-t border-border pt-2 font-display text-lg font-semibold">
					<dt>Total</dt>
					<dd>{formatPrice(order.totalCents)}</dd>
				</div>
			</dl>
			<div class="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
				<p class="font-medium text-foreground">Livraison</p>
				<p class="mt-1">
					{order.shippingAddress.name}<br />
					{order.shippingAddress.line1}<br />
					{#if order.shippingAddress.line2}{order.shippingAddress.line2}<br />{/if}
					{order.shippingAddress.postalCode} {order.shippingAddress.city}
				</p>
			</div>
			{#if order.trackingNumber}
				<div class="mt-5 rounded-xl bg-muted p-4 text-sm">
					<p class="font-medium">Suivi du colis</p>
					<p class="mt-1">
						{#if order.trackingUrl}
							<a class="text-primary underline underline-offset-4" href={order.trackingUrl} target="_blank" rel="noopener">
								{order.trackingNumber}
							</a>
						{:else}
							{order.trackingNumber}
						{/if}
					</p>
				</div>
			{/if}
		</div>

		<div class="mt-8 text-center">
			<Button href="/miels" variant="outline" class="h-11 rounded-full px-6">Retour aux miels</Button>
		</div>
	</div>
</section>

<script lang="ts">
	import { ArrowLeft, Ban, Printer, RotateCcw, Truck } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		ORDER_STATUS_LABELS,
		ORDER_STATUS_TONES,
		canCancel,
		canMarkShipped,
		canRefund
	} from '$lib/domain/orders';
	import { formatPrice } from '$lib/domain/money';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const order = $derived(data.entry.order);
	const items = $derived(data.entry.items);
	const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
		dateStyle: 'long',
		timeStyle: 'short'
	});
</script>

<svelte:head>
	<title>Commande {data.number} — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<a
	href="/admin/commandes"
	class="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
>
	<ArrowLeft class="size-4" />
	Retour aux commandes
</a>

<div class="mt-3 flex flex-wrap items-center gap-3">
	<h1 class="font-display text-3xl">{data.number}</h1>
	<span class="rounded-full px-2.5 py-1 text-xs font-medium {ORDER_STATUS_TONES[order.status]}">
		{ORDER_STATUS_LABELS[order.status]}
	</span>
</div>
<p class="mt-1 text-sm text-muted-foreground">Reçue le {dateFormatter.format(order.createdAt)}</p>

{#if form?.error}
	<div class="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
		{form.error}
	</div>
{/if}
{#if form?.shipped}
	<div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
		Commande marquée comme expédiée. Le client a été prévenu par email.
	</div>
{/if}
{#if form?.refunded}
	<div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
		Commande remboursée et stock restauré.
	</div>
{/if}

<div class="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
	<div class="space-y-6">
		<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
			<h2 class="font-display text-xl">Articles</h2>
			<ul class="mt-4 divide-y divide-border">
				{#each items as item (item.id)}
					<li class="flex justify-between gap-3 py-3 text-sm">
						<span>
							<span class="font-medium">{item.productTitle}</span><br />
							<span class="text-muted-foreground">{item.variantLabel} × {item.qty}</span>
						</span>
						<span class="shrink-0 font-medium">{formatPrice(item.unitPriceCents * item.qty)}</span>
					</li>
				{/each}
			</ul>
			<dl class="mt-4 space-y-2 border-t border-border pt-4 text-sm">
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
		</section>

		<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
			<h2 class="font-display text-xl">Livraison</h2>
			<div class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
				<div>
					<p class="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Adresse</p>
					<p class="mt-2 leading-relaxed">
						{order.shippingAddress.name}<br />
						{order.shippingAddress.line1}<br />
						{#if order.shippingAddress.line2}{order.shippingAddress.line2}<br />{/if}
						{order.shippingAddress.postalCode} {order.shippingAddress.city}<br />
						{order.shippingAddress.country}
					</p>
				</div>
				<div>
					<p class="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Contact</p>
					<p class="mt-2 leading-relaxed">
						{order.customerName}<br />
						<a class="text-primary underline underline-offset-4" href={`mailto:${order.email}`}>
							{order.email}
						</a>
					</p>
					{#if order.customerNote}
						<p class="mt-3 rounded-xl bg-honey-soft/70 p-3 text-xs text-amber-950">
							<strong>Note du client :</strong> {order.customerNote}
						</p>
					{/if}
				</div>
			</div>

			{#if order.trackingNumber}
				<p class="mt-5 border-t border-border pt-4 text-sm">
					<span class="text-muted-foreground">Suivi :</span>
					{#if order.trackingUrl}
						<a class="text-primary underline underline-offset-4" href={order.trackingUrl} target="_blank" rel="noopener">
							{order.trackingNumber}
						</a>
					{:else}
						{order.trackingNumber}
					{/if}
				</p>
			{/if}
		</section>
	</div>

	<div class="space-y-6">
		{#if canMarkShipped(order.status)}
			<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<h2 class="flex items-center gap-2 font-display text-xl">
					<Truck class="size-5 text-primary" />
					Expédier
				</h2>
				<p class="mt-1 text-xs text-muted-foreground">
					Imprimez le bordereau chez le transporteur, puis saisissez le numéro de suivi.
				</p>
				<form method="POST" action="?/ship" class="mt-4 space-y-4">
					<div class="grid gap-2">
						<Label for="trackingNumber">Numéro de suivi</Label>
						<Input id="trackingNumber" name="trackingNumber" placeholder="Ex. 6A12345678901" />
					</div>
					<div class="grid gap-2">
						<Label for="trackingUrl">Lien de suivi (optionnel)</Label>
						<Input id="trackingUrl" name="trackingUrl" placeholder="https://…" />
					</div>
					<Button type="submit" class="h-10 w-full rounded-full">
						<Printer class="size-4" />
						Marquer comme expédiée
					</Button>
				</form>
			</section>
		{/if}

		{#if canCancel(order.status)}
			<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<h2 class="font-display text-xl">Annuler</h2>
				<p class="mt-1 text-xs text-muted-foreground">Aucun paiement n’a été encaissé.</p>
				<form method="POST" action="?/cancel" class="mt-4">
					<Button type="submit" variant="outline" class="h-10 w-full rounded-full">
						<Ban class="size-4" />
						Annuler la commande
					</Button>
				</form>
			</section>
		{/if}

		{#if canRefund(order.status)}
			<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
				<h2 class="font-display text-xl">Rembourser</h2>
				<p class="mt-1 text-xs text-muted-foreground">
					Rembourse le montant total, restaure le stock et prévient le client.
				</p>
				<form
					method="POST"
					action="?/refund"
					class="mt-4"
					onsubmit={(e) => {
						if (!confirm('Rembourser entièrement cette commande ?')) e.preventDefault();
					}}
				>
					<Button type="submit" variant="destructive" class="h-10 w-full rounded-full">
						<RotateCcw class="size-4" />
						Rembourser {formatPrice(order.totalCents)}
					</Button>
				</form>
			</section>
		{/if}

		<section class="rounded-2xl border border-border/80 bg-card p-5 text-sm shadow-soft sm:p-6">
			<h2 class="font-display text-xl">Paiement</h2>
			<dl class="mt-3 space-y-1.5 text-xs">
				<div class="flex justify-between gap-3">
					<dt class="text-muted-foreground">Prestataire</dt>
					<dd class="font-medium">{order.paymentProvider}</dd>
				</div>
				<div class="flex justify-between gap-3">
					<dt class="text-muted-foreground">Référence</dt>
					<dd class="truncate font-mono">{order.paymentRef ?? '—'}</dd>
				</div>
				{#if order.paidAt}
					<div class="flex justify-between gap-3">
						<dt class="text-muted-foreground">Payée le</dt>
						<dd>{dateFormatter.format(order.paidAt)}</dd>
					</div>
				{/if}
			</dl>
		</section>
	</div>
</div>

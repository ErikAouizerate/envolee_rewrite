<script lang="ts">
	import { AlertTriangle, ArrowRight, Inbox, Minus, Package, Plus } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { enhance } from '$app/forms';
	import { formatPrice } from '$lib/domain/money';
	import { ORDER_STATUS_LABELS, orderNumber } from '$lib/domain/orders';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Tableau de bord — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1 class="font-display text-3xl">Bonjour 👋</h1>
<p class="mt-1 text-sm text-muted-foreground">Voici ce qui demande votre attention aujourd’hui.</p>

<div class="mt-6 grid gap-4 sm:grid-cols-3">
	<a
		href="/admin/commandes?status=paid"
		class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40"
	>
		<div class="flex items-center justify-between">
			<p class="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">À expédier</p>
			<Package class="size-4 text-primary" />
		</div>
		<p class="mt-2 font-display text-4xl">{data.stats.toShip}</p>
	</a>

	<a
		href="/admin/commandes?status=pending_payment"
		class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40"
	>
		<div class="flex items-center justify-between">
			<p class="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
				En attente de paiement
			</p>
			<AlertTriangle class="size-4 text-amber-600" />
		</div>
		<p class="mt-2 font-display text-4xl">{data.stats.pendingPayment}</p>
	</a>

	<a
		href="/admin/messages"
		class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40"
	>
		<div class="flex items-center justify-between">
			<p class="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
				Messages non lus
			</p>
			<Inbox class="size-4 text-primary" />
		</div>
		<p class="mt-2 font-display text-4xl">{data.stats.unreadMessages}</p>
	</a>
</div>

<div class="mt-8 grid gap-6 lg:grid-cols-2">
	<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
		<div class="flex items-center justify-between gap-3">
			<h2 class="font-display text-xl">Commandes à expédier</h2>
			<Button href="/admin/commandes" variant="ghost" size="sm" class="rounded-full text-primary">
				Tout voir
				<ArrowRight class="ml-1 size-4" />
			</Button>
		</div>

		{#if data.toShip.length === 0}
			<p class="mt-4 rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
				Aucune commande en attente d’expédition. C’est le calme plat. 🍯
			</p>
		{:else}
			<ul class="mt-4 divide-y divide-border">
				{#each data.toShip as entry (entry.order.id)}
					<li class="flex items-center justify-between gap-3 py-3">
						<div class="min-w-0">
							<a
								href={`/admin/commandes/${entry.order.id}`}
								class="font-medium underline-offset-4 hover:text-primary hover:underline"
							>
								{orderNumber(entry.order)}
							</a>
							<p class="truncate text-xs text-muted-foreground">
								{entry.order.customerName} · {entry.order.serviceLabel}
							</p>
						</div>
						<span class="shrink-0 font-display text-base font-semibold">
							{formatPrice(entry.order.totalCents)}
						</span>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
		<div class="flex items-center justify-between gap-3">
			<h2 class="font-display text-xl">Stocks à surveiller</h2>
			<Button href="/admin/produits" variant="ghost" size="sm" class="rounded-full text-primary">
				Tous les produits
				<ArrowRight class="ml-1 size-4" />
			</Button>
		</div>

		{#if data.lowStock.length === 0}
			<p class="mt-4 rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">
				Tous les stocks sont confortables.
			</p>
		{:else}
			<ul class="mt-4 divide-y divide-border">
				{#each data.lowStock as item (item.variantId)}
					<li class="flex items-center justify-between gap-3 py-3">
						<div class="min-w-0">
							<p class="truncate text-sm font-medium">{item.productTitle}</p>
							<p class="text-xs text-muted-foreground">{item.label}</p>
						</div>
						<form method="POST" action="?/adjustStock" class="flex items-center gap-1.5" use:enhance>
							<input type="hidden" name="variantId" value={item.variantId} />
							<input type="hidden" name="delta" value="-1" />
							<button
								type="submit"
								class="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted"
								aria-label="Retirer un pot du stock"
							>
								<Minus class="size-3.5" />
							</button>
						</form>
						<span
							class="min-w-10 rounded-full px-2 py-1 text-center text-sm font-semibold {item.stock <= 0
								? 'bg-destructive/10 text-destructive'
								: 'bg-amber-100 text-amber-900'}"
						>
							{item.stock}
						</span>
						<form method="POST" action="?/adjustStock" class="flex items-center gap-1.5" use:enhance>
							<input type="hidden" name="variantId" value={item.variantId} />
							<input type="hidden" name="delta" value="1" />
							<button
								type="submit"
								class="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted"
								aria-label="Ajouter un pot au stock"
							>
								<Plus class="size-3.5" />
							</button>
						</form>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>

<section class="mt-8 rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
	<h2 class="font-display text-xl">Raccourcis</h2>
	<div class="mt-4 flex flex-wrap gap-3">
		<Button href="/admin/produits/nouveau" size="sm" class="h-9 rounded-full">
			<Plus class="size-4" />
			Nouveau produit
		</Button>
		<Button href="/admin/contenu" variant="outline" size="sm" class="h-9 rounded-full">
			Modifier le contenu du site
		</Button>
		<Button href="/admin/medias" variant="outline" size="sm" class="h-9 rounded-full">
			Ajouter une photo
		</Button>
		<Button href="/admin/livraison" variant="outline" size="sm" class="h-9 rounded-full">
			Tarifs de livraison
		</Button>
	</div>
</section>

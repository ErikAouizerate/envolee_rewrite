<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import {
		ORDER_STATUSES,
		ORDER_STATUS_LABELS,
		ORDER_STATUS_TONES,
		orderNumber
	} from '$lib/domain/orders';
	import { formatPrice } from '$lib/domain/money';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});
</script>

<svelte:head>
	<title>Commandes — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1 class="font-display text-3xl">Commandes</h1>

<div class="mt-5 flex flex-wrap gap-1.5">
	<a
		href="/admin/commandes"
		class="rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors {data.status ===
		null
			? 'bg-primary text-primary-foreground'
			: 'bg-card text-muted-foreground hover:bg-muted'}"
	>
		Toutes
	</a>
	{#each ORDER_STATUSES as status}
		<a
			href={`/admin/commandes?status=${status}`}
			class="rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors {data.status === status
				? 'bg-primary text-primary-foreground'
				: 'bg-card text-muted-foreground hover:bg-muted'}"
		>
			{ORDER_STATUS_LABELS[status]}
		</a>
	{/each}
</div>

{#if data.orders.length === 0}
	<div class="mt-6 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
		Aucune commande dans cette catégorie.
	</div>
{:else}
	<div class="mt-5 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
		<ul class="divide-y divide-border">
			{#each data.orders as entry (entry.order.id)}
				<li>
					<a
						href={`/admin/commandes/${entry.order.id}`}
						class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/50"
					>
						<div class="min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<span class="font-medium">{orderNumber(entry.order)}</span>
								<span
									class="rounded-full px-2 py-0.5 text-[11px] font-medium {ORDER_STATUS_TONES[entry.order.status]}"
								>
									{ORDER_STATUS_LABELS[entry.order.status]}
								</span>
							</div>
							<p class="mt-0.5 truncate text-xs text-muted-foreground">
								{dateFormatter.format(entry.order.createdAt)} · {entry.order.customerName} ·
								{entry.items.reduce((sum, i) => sum + i.qty, 0)} pot(s)
							</p>
						</div>
						<div class="flex items-center gap-3">
							<span class="font-display text-base font-semibold">
								{formatPrice(entry.order.totalCents)}
							</span>
							<ArrowRight class="size-4 text-muted-foreground" />
						</div>
					</a>
				</li>
			{/each}
		</ul>
	</div>
{/if}

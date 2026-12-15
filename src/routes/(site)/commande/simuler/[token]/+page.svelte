<script lang="ts">
	import { CreditCard, X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import Seo from '$lib/components/Seo.svelte';
	import { formatPrice } from '$lib/domain/money';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	title={`Paiement simulé — ${data.site.brandName}`}
	description="Page de paiement simulé réservée aux tests de commande."
	noindex
	siteName={data.site.brandName}
	siteUrl={data.siteUrl}
/>

<section class="container-site flex min-h-[60vh] items-center justify-center py-14">
	<div class="w-full max-w-md rounded-3xl border border-border/80 bg-card p-8 text-center shadow-soft">
		<span class="inline-flex size-12 items-center justify-center rounded-2xl bg-honey-soft text-amber-800">
			<CreditCard class="size-6" />
		</span>
		<h1 class="mt-5 text-2xl uppercase">Paiement simulé</h1>
		<p class="mt-2 text-sm text-muted-foreground">
			Le mode de paiement réel (Stripe) n’est pas encore configuré. Cette page reproduit le parcours
			de paiement pour tester la commande <strong>{data.number}</strong>.
		</p>
		<p class="mt-4 font-display text-3xl font-semibold">{formatPrice(data.order.order.totalCents)}</p>

		<form method="POST" action="?/pay" class="mt-7">
			<Button type="submit" size="lg" class="h-12 w-full rounded-full">Payer {formatPrice(data.order.order.totalCents)}</Button>
		</form>
		<form method="POST" action="?/cancel" class="mt-3">
			<Button type="submit" variant="ghost" size="lg" class="h-11 w-full rounded-full text-muted-foreground">
				<X class="size-4" />
				Annuler la commande
			</Button>
		</form>
	</div>
</section>

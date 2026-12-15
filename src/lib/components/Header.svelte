<script lang="ts">
	import { page } from '$app/state';
	import { Menu, ShoppingBag, X } from '@lucide/svelte';
	import Logo from '$lib/components/Logo.svelte';
	import { cn } from '$lib/utils';

	let {
		brandName,
		tagline,
		cartCount
	}: { brandName: string; tagline: string; cartCount: number } = $props();

	let open = $state(false);

	const links = [
		{ href: '/miels', label: 'Les miels' },
		{ href: '/elevage', label: 'Élevage' },
		{ href: '/formations', label: 'Formations' },
		{ href: '/contact', label: 'Contact' }
	];

	const isActive = (href: string) => page.url.pathname.startsWith(href);

	$effect(() => {
		page.url.pathname;
		open = false;
	});
</script>

<header class="sticky top-0 z-40 border-b border-ink/10 bg-paper/92 backdrop-blur-md">
	<div class="container-site flex h-[68px] items-center justify-between gap-4">
		<a href="/" class="flex items-center" aria-label={`${brandName} — accueil`}>
			<Logo height={34} />
		</a>

		<nav class="hidden items-center gap-7 md:flex" aria-label="Navigation principale">
			{#each links as link}
				<a
					href={link.href}
					class={cn(
						'relative py-1 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors',
						isActive(link.href) ? 'text-ink' : 'text-ink-soft hover:text-ink'
					)}
					aria-current={isActive(link.href) ? 'page' : undefined}
				>
					{link.label}
					{#if isActive(link.href)}
						<span class="absolute -bottom-1.5 right-0 left-0 h-[3px] rounded-full bg-mint"></span>
					{/if}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-2">
			<a
				href="/panier"
				class="relative inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-paper-light px-3.5 text-ink transition-colors hover:border-ink/40"
				aria-label={`Panier${cartCount > 0 ? ` (${cartCount} article${cartCount > 1 ? 's' : ''})` : ' vide'}`}
			>
				<ShoppingBag class="size-[17px]" />
				{#if cartCount > 0}
					<span
						class="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground"
					>
						{cartCount}
					</span>
				{:else}
					<span class="text-[11px] font-semibold tracking-[0.18em] uppercase">Panier</span>
				{/if}
			</a>

			<button
				type="button"
				class="inline-flex size-10 items-center justify-center rounded-full border border-ink/15 bg-paper-light text-ink transition-colors hover:border-ink/40 md:hidden"
				aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
				aria-expanded={open}
				onclick={() => (open = !open)}
			>
				{#if open}
					<X class="size-[18px]" />
				{:else}
					<Menu class="size-[18px]" />
				{/if}
			</button>
		</div>
	</div>

	{#if open}
		<nav class="border-t border-ink/10 bg-paper md:hidden" aria-label="Navigation mobile">
			<div class="container-site flex flex-col divide-y divide-ink/10 py-2">
				{#each links as link}
					<a
						href={link.href}
						class={cn(
							'flex items-center justify-between py-4 text-xl font-extrabold tracking-tight uppercase',
							isActive(link.href) ? 'text-ink' : 'text-ink-soft'
						)}
					>
						{link.label}
						<span class="script text-mint">→</span>
					</a>
				{/each}
			</div>
		</nav>
	{/if}
</header>

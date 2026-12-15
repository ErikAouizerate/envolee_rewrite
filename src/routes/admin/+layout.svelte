<script lang="ts">
	import { page } from '$app/state';
	import { LogOut } from '@lucide/svelte';
	import Logo from '$lib/components/Logo.svelte';
	import { cn } from '$lib/utils';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const links = [
		{ href: '/admin', label: 'Tableau de bord' },
		{ href: '/admin/commandes', label: 'Commandes' },
		{ href: '/admin/produits', label: 'Produits' },
		{ href: '/admin/contenu', label: 'Contenu' },
		{ href: '/admin/medias', label: 'Photos' },
		{ href: '/admin/livraison', label: 'Livraison' },
		{ href: '/admin/messages', label: 'Messages' }
	];

	const isActive = (href: string) =>
		href === '/admin' ? page.url.pathname === '/admin' : page.url.pathname.startsWith(href);

	const showChrome = $derived(data.user !== null);
</script>

{#if !showChrome}
	<div class="flex min-h-screen items-center justify-center bg-muted/40 px-5 py-12">
		{@render children()}
	</div>
{:else}
	<div class="min-h-screen bg-muted/30">
		<header class="border-b border-border bg-background">
			<div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
				<a href="/admin" class="flex items-center gap-2 text-foreground">
					<Logo height={26} />
					<span class="hidden rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground sm:inline">
						Admin
					</span>
				</a>
				<div class="flex items-center gap-2">
					<a
						href="/"
						class="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
					>
						Voir le site
					</a>
					<form method="POST" action="/admin/logout">
						<button
							type="submit"
							class="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							<LogOut class="size-4" />
							<span class="hidden sm:inline">Déconnexion</span>
						</button>
					</form>
				</div>
			</div>

			<nav class="mx-auto max-w-7xl px-4 pb-3 sm:px-6" aria-label="Administration">
				<ul class="scrollbar-none flex gap-1.5 overflow-x-auto">
					{#each links as link}
						<li class="shrink-0">
							<a
								href={link.href}
								class={cn(
									'block rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
									isActive(link.href)
										? 'bg-primary text-primary-foreground'
										: 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
								)}
								aria-current={isActive(link.href) ? 'page' : undefined}
							>
								{link.label}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		</header>

		<main class="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
			{@render children()}
		</main>
	</div>
{/if}

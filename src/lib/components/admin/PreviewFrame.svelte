<script lang="ts">
	import { ExternalLink, Eye } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	let {
		title = 'Aperçu en direct',
		href,
		children
	}: {
		title?: string;
		href?: string;
		children: Snippet;
	} = $props();

	const BASE_WIDTH = 1024;
	let paneWidth = $state(0);
	let contentHeight = $state(0);
	const scale = $derived(paneWidth > 0 ? Math.min(1, paneWidth / BASE_WIDTH) : 1);
</script>

<div class="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-soft">
	<div class="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-2.5">
		<p class="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
			<Eye class="size-3.5" />
			{title}
		</p>
		{#if href}
			<a
				{href}
				target="_blank"
				class="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
			>
				Voir la page
				<ExternalLink class="size-3.5" />
			</a>
		{/if}
	</div>

	<div class="max-h-[calc(100vh-9rem)] min-h-[28rem] overflow-x-hidden overflow-y-auto">
		<div bind:clientWidth={paneWidth} class="overflow-hidden">
			<div style={`height: ${contentHeight * scale}px`}>
				<div
					bind:offsetHeight={contentHeight}
					class="bg-paper text-foreground"
					style={`width: ${BASE_WIDTH}px; transform: scale(${scale}); transform-origin: top left;`}
					inert
				>
					{@render children()}
				</div>
			</div>
		</div>
	</div>
</div>

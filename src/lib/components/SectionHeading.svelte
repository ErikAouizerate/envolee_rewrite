<script lang="ts">
	import InkUnderline from '$lib/components/InkUnderline.svelte';
	import { cn } from '$lib/utils';

	let {
		eyebrow,
		title,
		intro,
		script,
		align = 'left',
		underline = false,
		class: className
	}: {
		eyebrow?: string;
		title: string;
		intro?: string;
		script?: string;
		align?: 'left' | 'center';
		underline?: boolean;
		class?: string;
	} = $props();
</script>

<div class={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
	{#if eyebrow}
		<p class="eyebrow flex items-center gap-2.5 {align === 'center' ? 'justify-center' : ''}">
			<span class="inline-block h-[2px] w-6 rounded-full bg-mint"></span>
			{eyebrow}
		</p>
	{/if}
	<h2 class="mt-3 text-4xl leading-[0.95] uppercase sm:text-5xl">
		<span class={cn(underline && 'ink-underline')}>{title}</span>
		{#if underline}
			<InkUnderline class="mt-1 h-3 w-full text-[var(--tint,var(--primary))]" color="currentColor" />
		{/if}
	</h2>
	{#if script}
		<p class="script mt-2 text-2xl text-ink-soft">{script}</p>
	{/if}
	{#if intro}
		<p class="mt-4 text-base leading-relaxed text-ink-soft">{intro}</p>
	{/if}
</div>

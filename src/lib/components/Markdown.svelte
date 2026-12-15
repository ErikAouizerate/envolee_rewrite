<script lang="ts">
	import { renderMarkdown } from '$lib/markdown';
	import { cn } from '$lib/utils';

	let { source, class: className }: { source?: string | null; class?: string } = $props();
	const html = $derived(renderMarkdown(source));
</script>

{#if html}
	<div
		class={cn(
			'prose prose-stone max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:leading-relaxed prose-a:font-medium prose-a:text-primary prose-strong:text-foreground',
			className
		)}
	>
		{@html html}
	</div>
{/if}

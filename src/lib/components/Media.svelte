<script lang="ts">
	import { mediaSrc, mediaSrcSet, type MediaInfo } from '$lib/media';
	import { cn } from '$lib/utils';

	let {
		media,
		alt,
		sizes = '(min-width: 1024px) 50vw, 100vw',
		class: className = '',
		loading = 'lazy',
		fetchpriority
	}: {
		media: MediaInfo | null | undefined;
		alt?: string;
		sizes?: string;
		class?: string;
		loading?: 'lazy' | 'eager';
		fetchpriority?: 'high' | 'auto';
	} = $props();
</script>

{#if media}
	<img
		src={mediaSrc(media.filename, 1200)}
		srcset={mediaSrcSet(media.filename)}
		{sizes}
		alt={alt ?? media.alt}
		width={media.width}
		height={media.height}
		{loading}
		{fetchpriority}
		decoding="async"
		class={className}
	/>
{:else}
	<div class={cn('bg-honey-soft', className)} aria-hidden="true"></div>
{/if}

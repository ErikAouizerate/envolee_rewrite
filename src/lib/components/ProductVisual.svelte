<script lang="ts">
	import LabelArt from '$lib/components/LabelArt.svelte';
	import Media from '$lib/components/Media.svelte';
	import { cn } from '$lib/utils';
	import type { MediaInfo } from '$lib/media';

	let {
		accent,
		image,
		class: className = ''
	}: {
		accent?: string | null;
		image?: MediaInfo | null;
		class?: string;
	} = $props();
</script>

<!-- Le pot est le sujet : la photo est au premier plan, le motif SVG l'accompagne en retrait. -->
<div class={cn('relative mx-auto w-full max-w-lg pr-10 pb-10', className)}>
	{#if image}
		<div class="photo-mat relative z-10 -rotate-[1.2deg] rounded-2xl">
			<Media
				media={image}
				class="aspect-[4/5] w-full rounded-xl object-cover"
				sizes="(min-width: 1024px) 34vw, 80vw"
				loading="eager"
				fetchpriority="high"
			/>
		</div>
		<LabelArt
			{accent}
			draw="load"
			class="absolute right-0 bottom-0 z-20 w-[38%] max-w-60 rotate-[6deg] opacity-95 sm:w-[34%]"
		/>
	{:else}
		<div
			class="grain relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl border border-ink/12 bg-paper-light"
		>
			<LabelArt {accent} draw="load" class="w-[74%] drop-shadow-sm" />
		</div>
	{/if}
</div>

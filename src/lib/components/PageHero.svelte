<script lang="ts">
	import Media from '$lib/components/Media.svelte';
	import Swarm from '$lib/components/Swarm.svelte';
	import type { MediaInfo } from '$lib/media';

	let {
		title,
		subtitle,
		media,
		script,
		eyebrow,
		accent
	}: {
		title: string;
		subtitle?: string;
		media?: MediaInfo | null;
		script?: string;
		eyebrow?: string;
		accent?: string;
	} = $props();
</script>

<section class="grain relative overflow-hidden border-b border-ink/10">
	<div
		class="container-site relative grid items-center gap-10 py-12 sm:py-16 {media
			? 'lg:grid-cols-[1.1fr_1fr]'
			: ''}"
		style={accent ? `--tint: ${accent}` : undefined}
	>
		<div>
			{#if eyebrow}
				<p class="eyebrow flex items-center gap-2.5">
					<span class="inline-block h-[2px] w-6 rounded-full bg-mint"></span>
					{eyebrow}
				</p>
			{/if}
			<h1 class="mt-4 text-5xl leading-[0.92] uppercase sm:text-6xl lg:text-7xl">{title}</h1>
			{#if script}
				<p class="script mt-3 text-3xl text-ink-soft">{script}</p>
			{/if}
			{#if subtitle}
				<p class="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">{subtitle}</p>
			{/if}
		</div>

		{#if media}
			<div class="relative mx-auto w-full max-w-md lg:max-w-none">
				<Swarm class="absolute -top-14 -right-10 -z-0 w-40 opacity-60 sm:w-56" />
				<div class="photo-mat relative rotate-[1.6deg] overflow-hidden rounded-2xl">
					<Media
						{media}
						class="aspect-[4/3] w-full rounded-xl object-cover"
						sizes="(min-width: 1024px) 42vw, 100vw"
						loading="eager"
						fetchpriority="high"
					/>
				</div>
			</div>
		{/if}
	</div>
</section>

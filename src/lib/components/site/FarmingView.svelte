<script lang="ts">
	import PageHero from '$lib/components/PageHero.svelte';
	import Markdown from '$lib/components/Markdown.svelte';
	import Media from '$lib/components/Media.svelte';
	import SectionHeading from '$lib/components/SectionHeading.svelte';
	import type { MediaInfo } from '$lib/media';

	type FarmingContent = {
		hero: { title: string; subtitle: string; image: number | null };
		sections: Array<{ title: string; body: string; image: number | null }>;
	};

	let { content, media }: { content: FarmingContent; media: Record<number, MediaInfo> } = $props();
</script>

<PageHero
	title={content.hero.title}
	subtitle={content.hero.subtitle}
	media={media[content.hero.image ?? -1]}
/>

<section class="container-site py-14 sm:py-20">
	<div class="space-y-20">
		{#each content.sections as section, i}
			<div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
				<div class="relative {i % 2 === 1 ? 'lg:order-2' : ''}">
					<div
						class="absolute -inset-3 -z-10 rounded-[2rem] {i % 2 === 1
							? 'rotate-1 bg-accent'
							: '-rotate-1 bg-honey-soft/70'}"
					></div>
					<Media
						media={media[section.image ?? -1]}
						class="aspect-[4/3] w-full rounded-[1.75rem] object-cover shadow-soft"
						sizes="(min-width: 1024px) 46vw, 100vw"
					/>
				</div>
				<div>
					<SectionHeading eyebrow={`0${i + 1}`} title={section.title} />
					<Markdown source={section.body} class="mt-5" />
				</div>
			</div>
		{/each}
	</div>
</section>

<script lang="ts">
	import { ArrowRight, CalendarDays } from '@lucide/svelte';
	import PageHero from '$lib/components/PageHero.svelte';
	import Markdown from '$lib/components/Markdown.svelte';
	import Media from '$lib/components/Media.svelte';
	import SectionHeading from '$lib/components/SectionHeading.svelte';
	import { Button } from '$lib/components/ui/button';
	import type { MediaInfo } from '$lib/media';

	type CoursesContent = {
		hero: { title: string; subtitle: string; image: number | null };
		intro: string;
		courses: Array<{ title: string; body: string; image: number | null; price: string }>;
		contactNote: string;
	};

	let { content, media }: { content: CoursesContent; media: Record<number, MediaInfo> } = $props();
</script>

<PageHero
	title={content.hero.title}
	subtitle={content.hero.subtitle}
	media={media[content.hero.image ?? -1]}
/>

<section class="container-site py-14 sm:py-20">
	<SectionHeading
		eyebrow="Sur l’exploitation"
		title="Se former, pas à pas"
		script="en petit groupe, sur le rucher"
		underline
	/>
	<Markdown source={content.intro} class="mt-5 max-w-3xl" />

	<div class="mt-12 space-y-6">
		{#each content.courses as course}
			<article class="grid overflow-hidden rounded-3xl border border-ink/12 bg-card shadow-soft md:grid-cols-[1fr_1.45fr]">
				<Media
					media={media[course.image ?? -1]}
					class="aspect-[16/10] h-full w-full object-cover md:aspect-auto"
					sizes="(min-width: 768px) 38vw, 100vw"
				/>
				<div class="flex flex-col p-6 sm:p-8">
					<h3 class="font-display text-2xl leading-snug">{course.title}</h3>
					<Markdown source={course.body} class="mt-3 flex-1" />
					<div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
						{#if course.price}
							<span class="inline-flex items-center gap-1.5 rounded-full bg-honey-soft px-3 py-1.5 text-sm font-medium text-amber-900">
								<CalendarDays class="size-4" />
								{course.price}
							</span>
						{/if}
						<Button href="/contact" variant="ghost" class="rounded-full text-primary">
							Demander une place
							<ArrowRight class="ml-1 size-4" />
						</Button>
					</div>
				</div>
			</article>
		{/each}
	</div>

	<Markdown source={content.contactNote} class="mt-10" />
</section>

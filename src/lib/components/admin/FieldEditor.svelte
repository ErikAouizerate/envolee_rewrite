<script lang="ts">
	import { Plus, Trash2 } from '@lucide/svelte';
	import FieldEditor from './FieldEditor.svelte';
	import MediaSelect from './MediaSelect.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import { fieldDefault, type FieldDef } from '$lib/domain/content';
	import type { MediaInfo } from '$lib/media';

	let {
		name,
		field,
		value,
		media,
		onchange
	}: {
		name: string;
		field: FieldDef;
		value: unknown;
		media: Array<MediaInfo & { createdAt?: Date }>;
		onchange: (value: unknown) => void;
	} = $props();

	const text = $derived(typeof value === 'string' ? value : '');
	const imageValue = $derived(value == null ? '' : String(value));
	const groupValue = $derived(
		value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
	);
	const listValue = $derived<unknown[]>(Array.isArray(value) ? value : []);
</script>

{#if field.type === 'text'}
	<div class="grid gap-2">
		<Label for={name}>{field.label}</Label>
		<Input
			id={name}
			{name}
			value={text}
			maxlength={field.max}
			placeholder={field.placeholder}
			oninput={(event) => onchange(event.currentTarget.value)}
		/>
		{#if field.help}<p class="text-xs text-muted-foreground">{field.help}</p>{/if}
	</div>
{:else if field.type === 'textarea'}
	<div class="grid gap-2">
		<Label for={name}>{field.label}</Label>
		<Textarea
			id={name}
			{name}
			rows={3}
			value={text}
			maxlength={field.max}
			placeholder={field.placeholder}
			oninput={(event) => onchange(event.currentTarget.value)}
		/>
		{#if field.help}<p class="text-xs text-muted-foreground">{field.help}</p>{/if}
	</div>
{:else if field.type === 'markdown'}
	<div class="grid gap-2">
		<Label for={name}>{field.label}</Label>
		<Textarea
			id={name}
			{name}
			rows={8}
			value={text}
			class="font-mono text-[13px] leading-relaxed"
			oninput={(event) => onchange(event.currentTarget.value)}
		/>
		<p class="text-xs text-muted-foreground">
			Mise en forme simple : <code class="rounded bg-muted px-1">**gras**</code>,
			<code class="rounded bg-muted px-1">## titre</code>,
			<code class="rounded bg-muted px-1">[lien](/adresse)</code>. Une ligne vide sépare deux
			paragraphes.
			{#if field.help} {field.help}{/if}
		</p>
	</div>
{:else if field.type === 'media'}
	<div class="grid gap-2">
		<Label>{field.label}</Label>
		<MediaSelect
			{media}
			{name}
			value={imageValue}
			onchange={(next) => onchange(next === '' ? null : Number(next))}
		/>
		{#if field.help}<p class="text-xs text-muted-foreground">{field.help}</p>{/if}
	</div>
{:else if field.type === 'group'}
	<fieldset class="rounded-2xl border border-border/80 bg-background/60 p-4">
		<legend class="px-1 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
			{field.label}
		</legend>
		<div class="mt-2 space-y-4">
			{#each Object.entries(field.fields) as [key, subField]}
				<FieldEditor
					name={`${name}.${key}`}
					field={subField}
					value={groupValue[key]}
					{media}
					onchange={(next) => onchange({ ...groupValue, [key]: next })}
				/>
			{/each}
		</div>
	</fieldset>
{:else if field.type === 'list'}
	<div class="space-y-3">
		<div>
			<p class="text-sm font-medium">{field.label}</p>
			{#if field.help}<p class="mt-0.5 text-xs text-muted-foreground">{field.help}</p>{/if}
		</div>

		{#each listValue as item, i (i)}
			<div class="relative rounded-2xl border border-border bg-background/60 p-4">
				<div class="mb-3 flex items-center justify-between">
					<span class="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
						#{i + 1}
					</span>
					<button
						type="button"
						class="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
						onclick={() => onchange(listValue.filter((_, index) => index !== i))}
					>
						<Trash2 class="size-3.5" />
						Retirer
					</button>
				</div>
				<FieldEditor
					name={`${name}.${i}`}
					field={field.of}
					value={item}
					{media}
					onchange={(next) => onchange(listValue.map((current, index) => (index === i ? next : current)))}
				/>
			</div>
		{/each}

		<input type="hidden" name={`${name}.count`} value={listValue.length} />

		{#if !field.max || listValue.length < field.max}
			<button
				type="button"
				class="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
				onclick={() => onchange([...listValue, fieldDefault(field.of)])}
			>
				<Plus class="size-4" />
				Ajouter « {field.of.label} »
			</button>
		{/if}
	</div>
{/if}

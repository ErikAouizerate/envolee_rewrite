<script lang="ts">
	import { Check, Mail, Trash2 } from '@lucide/svelte';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
</script>

<svelte:head>
	<title>Messages — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1 class="font-display text-3xl">Messages</h1>
<p class="mt-1 text-sm text-muted-foreground">Messages envoyés depuis le formulaire de contact.</p>

{#if data.messages.length === 0}
	<div class="mt-6 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
		Aucun message pour le moment.
	</div>
{:else}
	<div class="mt-6 space-y-4">
		{#each data.messages as message (message.id)}
			<article
				class="rounded-2xl border bg-card p-5 shadow-soft {message.read
					? 'border-border/70'
					: 'border-primary/40'}"
			>
				<div class="flex flex-wrap items-start justify-between gap-3">
					<div class="min-w-0">
						<div class="flex flex-wrap items-center gap-2">
							<h2 class="font-display text-lg">{message.name}</h2>
							{#if !message.read}
								<span class="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
									Nouveau
								</span>
							{/if}
						</div>
						<a
							class="text-xs text-primary underline underline-offset-4"
							href={`mailto:${message.email}`}
						>
							{message.email}
						</a>
						<p class="mt-0.5 text-xs text-muted-foreground">
							{dateFormatter.format(message.createdAt)}
						</p>
					</div>

					<div class="flex items-center gap-2">
						<form method="POST" action="?/toggleRead" use:enhance>
							<input type="hidden" name="id" value={message.id} />
							<input type="hidden" name="read" value={message.read ? 'false' : 'true'} />
							<button
								type="submit"
								class="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								<Check class="size-3.5" />
								{message.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
							</button>
						</form>
						<a
							href={`mailto:${message.email}?subject=Réponse à votre message`}
							class="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							<Mail class="size-3.5" />
							Répondre
						</a>
						<form
							method="POST"
							action="?/delete"
							use:enhance
							onsubmit={(e) => {
								if (!confirm('Supprimer ce message ?')) e.preventDefault();
							}}
						>
							<input type="hidden" name="id" value={message.id} />
							<button
								type="submit"
								class="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
								aria-label="Supprimer le message"
							>
								<Trash2 class="size-3.5" />
							</button>
						</form>
					</div>
				</div>
				<p class="mt-3 border-t border-border/70 pt-3 text-sm leading-relaxed whitespace-pre-wrap">
					{message.message}
				</p>
			</article>
		{/each}
	</div>
{/if}

import fs from 'node:fs/promises';
import path from 'node:path';
import { mediaDir } from '$lib/server/media';

const FILE_PATTERN = /^[a-f0-9-]+-\d+\.webp$/;

/** Sert les images téléversées depuis le volume disque, sans passer par la base. */
export async function GET({ params }: { params: { file: string } }) {
	if (!FILE_PATTERN.test(params.file)) {
		return new Response('Not found', { status: 404 });
	}
	const filePath = path.join(mediaDir(), params.file);
	try {
		const data = await fs.readFile(filePath);
		return new Response(new Uint8Array(data), {
			headers: {
				'content-type': 'image/webp',
				'cache-control': 'public, max-age=31536000, immutable'
			}
		});
	} catch {
		return new Response('Not found', { status: 404 });
	}
}

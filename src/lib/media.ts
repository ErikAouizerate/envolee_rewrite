export const MEDIA_SIZES = [640, 1200, 2000] as const;
export type MediaSize = (typeof MEDIA_SIZES)[number];

export type MediaInfo = {
	id: number;
	filename: string;
	alt: string;
	width: number;
	height: number;
};

export function mediaSrc(filename: string, size: MediaSize = 1200): string {
	return `/media/${filename}-${size}.webp`;
}

export function mediaSrcSet(filename: string): string {
	return MEDIA_SIZES.map((size) => `${mediaSrc(filename, size)} ${size}w`).join(', ');
}

export const MEDIA_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif';
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

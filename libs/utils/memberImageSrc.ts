import { NEXT_PUBLIC_API_URL } from '../config';

/**
 * Resolve member avatar URL for display (upload path, public path, or absolute URL).
 */
export function getMemberImageSrc(img?: string | null): string {
	if (!img || typeof img !== 'string') return '/img/profile/defaultUser.svg';
	if (img.startsWith('http://') || img.startsWith('https://')) return img;
	if (img.startsWith('/img/')) return img;
	if (img.startsWith('img/')) return `/${img}`;
	if (img.startsWith('/')) return img;
	return `${NEXT_PUBLIC_API_URL}/${img}`;
}

/** Display name from populated member or fallback. */
export function getMemberDisplayName(member?: { memberNick?: string | null; memberFullName?: string | null } | null): string {
	const nick = member?.memberNick?.trim();
	if (nick) return nick;
	const full = member?.memberFullName?.trim();
	if (full) return full;
	return 'Member';
}

/* =========================================================
   API URL
========================================================= */

export const NEXT_PUBLIC_API_URL = `${process.env.NEXT_PUBLIC_API_URL}`;

/**
 * GraphQL HTTP URL for multipart uploads (imageUploader, etc.).
 * Must match `apollo/client.ts` createUploadLink `uri` (REACT_APP_API_GRAPHQL_URL in next.config).
 * Falls back to NEXT_PUBLIC_API_GRAPHQL_URL when set in .env.
 */
export function getGraphqlHttpUrl(): string {
	const url = process.env.NEXT_PUBLIC_API_GRAPHQL_URL || process.env.REACT_APP_API_GRAPHQL_URL;
	return typeof url === 'string' ? url.trim() : '';
}

const DEFAULT_AVATAR = '/img/profile/defaultUser.svg';

/**
 * Resolves member avatar URL for UI (header, chat, notifications).
 * Matches Top.tsx `getMemberImageSrc`: public `/img/`, site-relative paths, full URLs, then API uploads.
 */
export function getMemberImageUrl(memberImage: string | undefined | null): string {
	if (!memberImage || memberImage === 'default' || memberImage === DEFAULT_AVATAR) {
		return DEFAULT_AVATAR;
	}
	if (typeof memberImage !== 'string') return DEFAULT_AVATAR;

	const img = memberImage.trim();
	if (!img) return DEFAULT_AVATAR;

	// Full URL
	if (img.startsWith('http://') || img.startsWith('https://')) {
		return img;
	}

	// Next.js public assets
	if (img.startsWith('/img/')) return img;
	if (img.startsWith('img/')) return `/${img}`;

	// Other absolute site paths (e.g. proxied uploads)
	if (img.startsWith('/')) {
		return img;
	}

	// Relative upload path from API (e.g. uploads/members/...)
	const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://electrahub.store/graphql';
	const cleanBase = String(baseUrl).replace(/\/$/, '');
	const cleanPath = img.replace(/^\//, '');
	return `${cleanBase}/${cleanPath}`;
}

/* =========================================================
   PRODUCT OPTIONS
========================================================= */

/**
 * Used for UI toggles / filters
 */
export const availableProductOptions = [
	'pickupAvailable',
	'deliveryAvailable',
	'inStockOnly',
];

/* =========================================================
   WARRANTY YEARS
========================================================= */

export const warrantyYearOptions: string[] = [];

for (let i = 0; i <= 5; i++) {
	warrantyYearOptions.push(String(i));
}

/* =========================================================
   UI MESSAGES
========================================================= */

export const Messages = {
	error1: 'Something went wrong!',
	error2: 'Please login first!',
	error3: 'Please fulfill all inputs!',
	error4: 'Message is empty!',
	error5: 'Only images with jpeg, jpg, png format allowed!',
	orderSuccess: 'Order created successfully!',
};

/* =========================================================
   RANKING CONFIG
========================================================= */

export const topSellerRank = 2;

export const topProductRank = 2;
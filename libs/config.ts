/* =========================================================
   API URL
========================================================= */

export const REACT_APP_API_URL = `${process.env.REACT_APP_API_URL}`;

const DEFAULT_AVATAR = '/img/profile/defaultUser.svg';

/** Build full URL for member avatar; handles relative path, full URL, or default. */
export function getMemberImageUrl(memberImage: string | undefined | null): string {
	if (!memberImage || memberImage === DEFAULT_AVATAR) return DEFAULT_AVATAR;
	if (memberImage.startsWith('http://') || memberImage.startsWith('https://')) return memberImage;
	if (memberImage.startsWith('/')) return memberImage;
	const base = REACT_APP_API_URL && REACT_APP_API_URL !== 'undefined' ? REACT_APP_API_URL : '';
	return base ? `${base.replace(/\/$/, '')}/${memberImage.replace(/^\//, '')}` : memberImage;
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
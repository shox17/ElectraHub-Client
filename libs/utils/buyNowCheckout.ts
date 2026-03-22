import type { CartItem } from '../types/cart/cart';

/** Isolated from main cart (localStorage) — used only for `/checkout?buyNow=1`. */
export const BUY_NOW_STORAGE_KEY = 'electrahub_checkout_buy_now_v1';

export function saveBuyNowItems(items: CartItem[]): void {
	if (typeof window === 'undefined') return;
	try {
		sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(items));
	} catch {
		/* quota / private mode */
	}
}

export function loadBuyNowItems(): CartItem[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = sessionStorage.getItem(BUY_NOW_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as unknown;
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(x): x is CartItem =>
				x != null &&
				typeof x === 'object' &&
				typeof (x as CartItem)._id === 'string' &&
				typeof (x as CartItem).quantity === 'number',
		);
	} catch {
		return [];
	}
}

export function clearBuyNowItems(): void {
	if (typeof window === 'undefined') return;
	try {
		sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
	} catch {
		/* ignore */
	}
}

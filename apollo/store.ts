import { makeVar } from '@apollo/client';
import { CustomJwtPayload } from '../libs/types/customJwtPayload';
import { CartItem } from '../libs/types/cart/cart';

export type ThemeState = { mode: 'light' | 'dark' };
export const themeVar = makeVar<ThemeState>({ mode: 'light' });

export const userVar = makeVar<CustomJwtPayload | null>(null);

export const socketVar = makeVar<WebSocket | null>(null);

const CART_STORAGE_KEY = 'electrahub-cart';

export const cartVar = makeVar<CartItem[]>([]);

export function getCartFromStorage(): CartItem[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = localStorage.getItem(CART_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as CartItem[];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function persistCart(items: CartItem[]) {
	cartVar(items);
	if (typeof window !== 'undefined') {
		localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
	}
}
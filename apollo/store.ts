import { makeVar } from '@apollo/client';
import { CustomJwtPayload } from '../libs/types/customJwtPayload';
import { CartItem } from '../libs/types/cart/cart';
import { MemberType, MemberStatus, MemberAuthType } from '../libs/enums/member.enum';

export type ThemeState = { mode: 'light' | 'dark' };
export const themeVar = makeVar<ThemeState>({ mode: 'light' });

export const userVar = makeVar<CustomJwtPayload>({
	_id: '',
	memberType: '' as MemberType,
	memberStatus: '' as MemberStatus,
	memberAuthType: '' as MemberAuthType,
	memberPhone: '',
	memberNick: '',
	memberFullName: '',
	memberImage: '',
	memberAddress: '',
	memberDesc: '',
	shopProfile: undefined,
	memberProducts: 0,
	memberArticles: 0,
	memberFollowers: 0,
	memberFollowings: 0,
	memberPoints: 0,
	memberLikes: 0,
	memberViews: 0,
	memberComments: 0,
	memberRank: 0,
	memberWarnings: 0,
	memberBlocks: 0,
});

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
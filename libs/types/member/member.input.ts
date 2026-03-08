import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';
import { Direction } from '../../enums/common.enum';
import { StoreCity } from '../../enums/product.enum';

/* =========================
   AUTH TYPES
========================= */

export interface ShopProfileInput {
	shopName?: string;
	shopCity?: StoreCity;
	shopAddress?: string;
	shopBusinessNumber?: string;
	pickupAvailable?: boolean;
	deliveryAvailable?: boolean;
}

export interface MemberInput {
	memberNick: string;
	memberPassword: string;
	memberPhone: string;
	memberType?: MemberType;
	memberAuthType?: MemberAuthType;
	shopProfile?: ShopProfileInput;
}

export interface LoginInput {
	memberNick: string;
	memberPassword: string;
}

/* =========================
   SHOPS (AGENT LISTING) SEARCH
========================= */

export interface ShopSearchInput {
	text?: string; // shopName / nick / desc
	shopCity?: StoreCity;
	isVerified?: boolean;
	pickupAvailable?: boolean;
	deliveryAvailable?: boolean;
}

export interface ShopsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: ShopSearchInput;
}

/* =========================
   MEMBERS (ADMIN) SEARCH
========================= */

export interface MemberSearchInput {
	memberStatus?: MemberStatus;
	memberType?: MemberType;
	text?: string; // nick / phone / fullname
}

export interface MembersInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: MemberSearchInput;
}
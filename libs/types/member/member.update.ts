import { MemberStatus, MemberType } from '../../enums/member.enum';
import { StoreCity } from '../../enums/product.enum';

/* =========================================================
   UPDATE MY PROFILE
========================================================= */

export interface UpdateMyProfileInput {
	_id: string;
	memberFullName?: string;
	memberImage?: string;
	memberAddress?: string;
	memberDesc?: string;
	memberPhone?: string;
	memberNick?: string;
	memberPassword?: string;
	memberStatus?: MemberStatus;
}

/* =========================================================
   UPDATE MY SHOP PROFILE
========================================================= */

export interface ShopProfileUpdateInput {
	_id: string;
	shopName?: string;
	shopCity?: StoreCity;
	shopAddress?: string;
	shopBusinessNumber?: string;
	pickupAvailable?: boolean;
	deliveryAvailable?: boolean;
}

export interface UpdateMyShopProfileInput {
	shopProfile?: ShopProfileUpdateInput;
}

/* =========================================================
   ADMIN UPDATE MEMBER
========================================================= */

export interface AdminUpdateMemberInput {
	_id: string;
	memberType?: MemberType;
	memberStatus?: MemberStatus;
	isShopVerified?: boolean;
	memberPoints?: number;
}
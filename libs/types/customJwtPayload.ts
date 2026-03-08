import { JwtPayload } from 'jwt-decode';
import { MemberAuthType, MemberStatus, MemberType } from '../enums/member.enum';
import { StoreCity } from '../enums/product.enum';

/* =========================
   SHOP PROFILE (JWT VERSION)
========================= */

export interface JwtShopProfile {
	shopName?: string;
	shopCity: StoreCity;
	shopAddress?: string;
	shopBusinessNumber?: string;
	pickupAvailable: boolean;
	deliveryAvailable: boolean;
	isVerified: boolean;
	verifiedAt: Date;
	ratingAvg: number;
	totalReviews: number;
}

/* =========================
   FULL MEMBER JWT PAYLOAD
========================= */

export interface CustomJwtPayload extends JwtPayload {
	_id: string;
	memberType: MemberType;
	memberStatus: MemberStatus;
	memberAuthType: MemberAuthType;
	memberPhone: string;
	memberNick: string;
	memberFullName?: string;
	memberImage?: string;
	memberAddress?: string;
	memberDesc?: string;
	shopProfile?: JwtShopProfile;
	memberProducts: number;
	memberArticles: number;
	memberFollowers: number;
	memberFollowings: number;
	memberPoints: number;
	memberLikes: number;
	memberViews: number;
	memberComments: number;
	memberRank: number;
	memberWarnings: number;
	memberBlocks: number;
}
import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';
import { StoreCity } from '../../enums/product.enum';

import { MeFollowed } from '../follow/follow';
import { MeLiked } from '../like/like';
import { TotalCounter } from '../product/product';

/* =========================================================
   SHOP PROFILE
========================================================= */

export interface ShopProfile {
	shopName?: string;
	shopCity?: StoreCity;
	shopAddress?: string;
	shopBusinessNumber?: string;
	pickupAvailable: boolean;
	deliveryAvailable: boolean;
	isVerified: boolean;
	verifiedAt?: Date;
	ratingAvg: number;
	totalReviews: number;
}

/* =========================================================
   MEMBER
========================================================= */

export interface Member {
	_id: string;
	memberType: MemberType;
	memberStatus: MemberStatus;
	memberAuthType: MemberAuthType;
	memberPhone: string;
	memberNick: string;
	memberFullName: string;
	memberImage: string;
	memberAddress?: string;
	memberDesc?: string;
	shopProfile?: ShopProfile;
	/* ===== COUNTERS ===== */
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
	createdAt: Date;
	updatedAt: Date;
	deletedAt?: Date;
	accessToken: string;
	meLiked?: MeLiked[];
	meFollowed?: MeFollowed[];
}

/* =========================================================
   MEMBERS
========================================================= */

export interface Members {
	list: Member[];
	metaCounter: TotalCounter[];
}
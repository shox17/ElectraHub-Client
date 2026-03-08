/* =========================
   FOLLOW
========================= */

export interface FollowInput {
	followingId: string;
}

export interface FollowSearch {
	followingId?: string;
	followerId?: string;
}

export interface FollowInquiry {
	page: number;
	limit: number;
	search: FollowSearch;
}
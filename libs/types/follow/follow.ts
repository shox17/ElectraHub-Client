import { Member } from '../member/member';
import { TotalCounter } from '../product/product';
import { MeLiked } from '../like/like';

/* =========================================================
   ME FOLLOWED
========================================================= */

export interface MeFollowed {
	followingId: string;
	followerId: string;
	myFollowing: boolean;
}

/* =========================================================
   FOLLOWER
========================================================= */

export interface Follower {
	_id: string;

	followingId: string;
	followerId: string;

	createdAt: Date;
	updatedAt: Date;

	/** from aggregation */
	meLiked?: MeLiked[];
	meFollowed?: MeFollowed[];

	followerData?: Member;
}

/* =========================================================
   FOLLOWING
========================================================= */

export interface Following {
	_id: string;

	followingId: string;
	followerId: string;

	createdAt: Date;
	updatedAt: Date;

	/** from aggregation */
	meLiked?: MeLiked[];
	meFollowed?: MeFollowed[];

	followingData?: Member;
}

/* =========================================================
   LIST WRAPPERS
========================================================= */

export interface Followers {
	list: Follower[];
	metaCounter: TotalCounter[];
}

export interface Followings {
	list: Following[];
	metaCounter: TotalCounter[];
}
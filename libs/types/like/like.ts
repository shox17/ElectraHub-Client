import { LikeGroup } from '../../enums/like.enum';

/* =========================================================
   ME LIKED
========================================================= */

export interface MeLiked {
	likeGroup: LikeGroup;
	memberId: string;
	likeRefId: string;
	myFavorite: boolean;
}

/* =========================================================
   LIKE
========================================================= */

export interface Like {
	_id: string;
	likeGroup: LikeGroup;
	likeRefId: string;
	memberId: string;
	createdAt: Date;
	updatedAt: Date;
}
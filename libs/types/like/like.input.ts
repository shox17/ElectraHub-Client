import { LikeGroup } from '../../enums/like.enum';

/* =========================================================
   LIKE INPUT
========================================================= */

export interface LikeInput {
	memberId: string;
	likeRefId: string;
	likeGroup: LikeGroup;
}

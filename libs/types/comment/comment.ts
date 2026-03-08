import { CommentGroup, CommentStatus } from '../../enums/comment.enum';
import { Member } from '../member/member';
import { TotalCounter } from '../product/product';

/* =========================================================
   COMMENT
========================================================= */

export interface Comment {
	_id: string;
	commentStatus: CommentStatus;
	commentGroup: CommentGroup;
	commentContent: string;
	commentRefId: string;
	parentId?: string;
	memberId: string;
	replies?: Comment[];
	createdAt: Date;
	updatedAt: Date;
	/** from aggregation */
	memberData?: Member;
}

/* =========================================================
   COMMENTS
========================================================= */

export interface Comments {
	list: Comment[];
	metaCounter: TotalCounter[];
}
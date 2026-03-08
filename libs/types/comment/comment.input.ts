import { CommentGroup } from '../../enums/comment.enum';
import { Direction } from '../../enums/common.enum';

/* =========================================================
   CREATE COMMENT
========================================================= */

export interface CommentInput {
	commentGroup: CommentGroup;
	commentContent: string;
	commentRefId: string;
	parentId?: string;
	memberId?: string;
}

/* =========================================================
   LIST COMMENTS
========================================================= */

export interface CISearch {
	commentRefId: string;
	commentGroup: CommentGroup;
	parentId?: string;
}

export interface CommentsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: CISearch;
}
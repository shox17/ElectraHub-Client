import { CommentStatus } from '../../enums/comment.enum';

/* =========================================================
   UPDATE COMMENT
========================================================= */

export interface CommentUpdate {
	_id: string;
	commentStatus?: CommentStatus;
	commentContent?: string;
}
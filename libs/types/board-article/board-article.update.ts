import { BoardArticleStatus } from '../../enums/board-article.enum';

/* =========================================================
   FRONTEND TYPE — UPDATE ARTICLE
========================================================= */

export interface BoardArticleUpdate {
	_id: string;
	articleStatus?: BoardArticleStatus;
	articleTitle?: string;
	articleContent?: string;
	articleImage?: string;
	articleTags?: string[];
}
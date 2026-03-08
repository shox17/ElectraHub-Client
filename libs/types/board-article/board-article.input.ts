import { ArticleGroup, BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum';
import { Direction } from '../../enums/common.enum';

/* =========================================================
   CREATE BOARD ARTICLE
========================================================= */

export interface BoardArticleInput {
	articleCategory: BoardArticleCategory;
	articleGroup: ArticleGroup;

	articleRefId?: string;
 
	articleTitle: string;
	articleContent: string;

	articleImage?: string;
	articleTags?: string[];

	memberId?: string;
}

/* =========================================================
   LIST (PUBLIC)
========================================================= */

export interface BAISearch {
	articleCategory?: BoardArticleCategory;
	articleGroup?: ArticleGroup;
	articleRefId?: string;
	tags?: string[];
	text?: string;
	memberId?: string;
}

export interface BoardArticlesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: BAISearch;
}

/* =========================================================
   LIST (ADMIN)
========================================================= */

export interface ABAISearch {
	articleStatus?: BoardArticleStatus;
	articleCategory?: BoardArticleCategory;
	articleGroup?: ArticleGroup;
}

export interface AllBoardArticlesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: ABAISearch;
}
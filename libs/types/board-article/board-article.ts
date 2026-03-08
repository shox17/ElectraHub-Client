import { ArticleGroup, BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum';
import { Member } from '../member/member';
import { TotalCounter } from '../product/product';
import { MeLiked } from '../like/like';

/* =========================================================
   FRONTEND TYPES — BOARD ARTICLE
========================================================= */

export interface BoardArticle {
	_id: string;

	articleCategory: BoardArticleCategory;
	articleGroup: ArticleGroup;

	articleStatus: BoardArticleStatus;

	articleRefId?: string;

	articleTitle: string;
	articleContent: string;
	articleImage: string;

	articleTags?: string[];

	articleViews: number;
	articleLikes: number;
	articleComments: number;

	memberId: string;

	createdAt: Date;
	updatedAt: Date;

	/** from aggregation */
	memberData?: Member;
	meLiked?: MeLiked[];
}

/* =========================================================
   FRONTEND TYPES — BOARD ARTICLES (list + meta)
========================================================= */

export interface BoardArticles {
	list: BoardArticle[];
	metaCounter: TotalCounter[];
}
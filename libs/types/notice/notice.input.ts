import { NoticeCategory, NoticeStatus } from '../../enums/notice.enum';
import { Direction } from '../../enums/common.enum';

/* =========================================================
    INPUT — CREATE NOTICE
========================================================= */

export interface NoticeInput {
    noticeCategory: NoticeCategory;
    noticeStatus?: NoticeStatus;
    noticeTitle: string;
    noticeContent: string;
    isPinned?: boolean;
    displayOrder?: number;
    authorId?: string;
}

/* =========================================================
    INPUT — LIST (PUBLIC)
========================================================= */

export interface NISearch {
    noticeCategory?: NoticeCategory;
    text?: string;
}

export interface NoticesInquiry {
    page: number;
    limit: number;
    sort?: string;
    direction?: Direction;
    search: NISearch;
}

/* =========================================================
    INPUT — LIST (ADMIN)
========================================================= */

export interface ANISearch {
    noticeStatus?: NoticeStatus;
    noticeCategory?: NoticeCategory;
    text?: string;
}

export interface AllNoticesInquiry {
    page: number;
    limit: number;
    sort?: string;
    direction?: Direction;
    search: ANISearch;
}
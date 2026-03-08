import { NoticeCategory, NoticeStatus } from '../../enums/notice.enum';
import { TotalCounter } from '../product/product';

/* =========================================================
    NOTICE TYPE
========================================================= */

export interface Notice {
    _id: string;
    noticeCategory: NoticeCategory;
    noticeStatus: NoticeStatus;
    noticeTitle: string;
    noticeContent: string;
    isPinned: boolean;
    displayOrder: number;
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
}

/* =========================================================
    NOTICES LIST TYPE
========================================================= */

export interface Notices {
    list: Notice[];
    metaCounter: TotalCounter[];
}
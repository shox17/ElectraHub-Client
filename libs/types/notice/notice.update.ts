import { NoticeCategory, NoticeStatus } from '../../enums/notice.enum';

/* =========================================================
   INPUT — UPDATE NOTICE (ADMIN)
========================================================= */

export interface NoticeUpdate {
    _id: string;
    noticeCategory?: NoticeCategory;
    noticeStatus?: NoticeStatus;
    noticeTitle?: string;
    noticeContent?: string;
    isPinned?: boolean;
    displayOrder?: number;
}
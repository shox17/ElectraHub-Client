import { NoticeCategory, NoticeStatus } from '../../enums/notice.enum';

/* =========================================================
   INPUT — UPDATE NOTICE (ADMIN)
========================================================= */

export interface NoticeUpdate {
    _id: string;
    noticeCategory?: NoticeCategory;
    noticeStatus?: NoticeStatus;
    /** When sent: @Length(3, 120) */
    noticeTitle?: string;
    /** When sent: @Length(3, 10000) */
    noticeContent?: string;
    isPinned?: boolean;
    displayOrder?: number;
}
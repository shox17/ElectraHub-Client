import { NotificationGroup, NotificationStatus, NotificationType } from '../../enums/notification.enum';
import { Direction } from '../../enums/common.enum';

/* =========================================================
    INBOX QUERY (SEARCH)
========================================================= */

export interface NotificationSearch {
    notificationStatus?: NotificationStatus;
    isArchived?: boolean;
    unreadOnly?: boolean;
    notificationType?: NotificationType;
    notificationGroup?: NotificationGroup;
}

export interface NotificationsInquiry {
    page: number;
    limit: number;
    sort?: string;
    direction?: Direction;
    search: NotificationSearch;
}

/* =========================================================
    ACTION INPUTS (READ, ARCHIVE, DELETE)
========================================================= */

export interface MarkNotificationReadInput {
    notificationId: string;
}

export interface ArchiveNotificationInput {
    notificationId: string;
}

export interface DeleteNotificationInput {
    notificationId: string;
}

export interface UnarchiveNotificationInput {
    notificationId: string;
}
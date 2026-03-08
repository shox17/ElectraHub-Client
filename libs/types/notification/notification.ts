import { NotificationGroup, NotificationStatus, NotificationType } from '../../enums/notification.enum';
import { Member } from '../member/member';
import { TotalCounter } from '../product/product';

/* =========================================================
    NOTIFICATION TYPE
========================================================= */

export interface Notification {
    _id: string;
    notificationType: NotificationType;
    notificationGroup: NotificationGroup;
    notificationStatus: NotificationStatus;
    notificationTitle: string;
    notificationDesc?: string;
    authorId: string;
    receiverId: string;
    productId?: string;
    articleId?: string;
    orderId?: string;
    readAt?: Date;
    isArchived: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    /** from aggregation */
    authorData?: Member;
}

/* =========================================================
    NOTICES LIST TYPE
========================================================= */

export interface Notifications {
    list: Notification[];
    metaCounter: TotalCounter[];
}

/* =========================================================
    UNREAD COUNT TYPE
========================================================= */

export interface UnreadNotificationCount {
    count: number;
}
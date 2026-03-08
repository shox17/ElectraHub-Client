
/**
 * WHAT happened (event)
 */
export enum NotificationType {
	COMMENT = 'COMMENT',
	FOLLOW = 'FOLLOW',
	LIKE = 'LIKE',
	ORDER = 'ORDER',
}

/**
 * WHERE it happened (domain)
 */
export enum NotificationGroup {
	MEMBER = 'MEMBER',
	PRODUCT = 'PRODUCT',
	ARTICLE = 'ARTICLE',
	ORDER = 'ORDER',
}

/**
 * Inbox read state
 */
export enum NotificationStatus {
	UNREAD = 'UNREAD',
	READ = 'READ',
}

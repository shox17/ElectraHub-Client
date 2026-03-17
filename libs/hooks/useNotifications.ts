import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApolloClient, useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { toast } from 'react-toastify';
import { socketVar } from '../../apollo/store';
import { GET_MY_NOTIFICATIONS, UNREAD_NOTIFICATION_COUNT } from '../../apollo/user/query';
import {
	MARK_NOTIFICATION_READ,
	MARK_ALL_NOTIFICATIONS_READ,
	ARCHIVE_NOTIFICATION,
	UNARCHIVE_NOTIFICATION,
	DELETE_NOTIFICATION,
} from '../../apollo/user/mutation';
import { NotificationsInquiry } from '../types/notification/notification.input';

export interface AuthorData {
	memberNick?: string;
	memberImage?: string;
}

export interface Notification {
	_id: string;
	notificationTitle: string;
	notificationDesc: string;
	isArchived?: boolean;
	notificationStatus?: string;
	authorData?: AuthorData | null;
	createdAt?: string;
}

interface GetMyNotificationsResult {
	getMyNotifications?: {
		list: Notification[];
		metaCounter?: { total: number };
	};
}

interface UnreadCountResult {
	unreadNotificationCount?: { count: number };
}

const BASE_PAGE = { page: 1, limit: 20, sort: 'createdAt', direction: 'DESC' as any };

export type NotificationFilter = 'ALL' | 'UNREAD' | 'ARCHIVED';

function buildNotificationsInput(filter?: NotificationFilter): NotificationsInquiry {
	return {
		...BASE_PAGE,
		search:
			filter === 'ARCHIVED'
				? { isArchived: true }
				: filter === 'UNREAD'
					? { unreadOnly: true }
					: {},
	};
}

/** Fetch recent notifications; dropdown shows unread first, fallback to list. */
export function useNotifications(filter?: NotificationFilter) {
	const client = useApolloClient();
	const socket = useReactiveVar(socketVar);
	const [isOpen, setIsOpen] = useState(false);

	const input = useMemo(() => buildNotificationsInput(filter), [filter]);

	const {
		data: listData,
		error: listError,
		loading: listLoading,
		refetch: refetchList,
	} = useQuery<GetMyNotificationsResult>(GET_MY_NOTIFICATIONS, {
		variables: { input },
		fetchPolicy: 'cache-and-network',
		skip: false,
	});

	const {
		data: countData,
		loading: countLoading,
		refetch: refetchCount,
	} = useQuery(UNREAD_NOTIFICATION_COUNT, {
		fetchPolicy: 'cache-and-network',
	});

	const [markReadMutation] = useMutation(MARK_NOTIFICATION_READ);
	const [markAllReadMutation] = useMutation(MARK_ALL_NOTIFICATIONS_READ);
	const [archiveMutation] = useMutation(ARCHIVE_NOTIFICATION);
	const [unarchiveMutation] = useMutation(UNARCHIVE_NOTIFICATION);
	const [deleteMutation] = useMutation(DELETE_NOTIFICATION);

	const notifications = useMemo(
		() => listData?.getMyNotifications?.list ?? [],
		[listData],
	);

	const unreadCount = countData?.unreadNotificationCount?.count ?? 0;
	const loading = listLoading || countLoading;

	const refetchAll = useCallback(async () => {
		await Promise.all([refetchList(), refetchCount()]);
	}, [refetchList, refetchCount]);

	useEffect(() => {
		if (!socket) return;

		const handleMessage = (event: MessageEvent | string) => {
			try {
				const raw = typeof event === 'string' ? event : event.data;
				const parsed = JSON.parse(raw);

				if (parsed?.event !== 'notification' || !parsed.notification) return;

				const n: Notification = parsed.notification;

				try {
					const inboxInput = buildNotificationsInput('ALL');
					const existing = client.readQuery({
						query: GET_MY_NOTIFICATIONS,
						variables: { input: inboxInput },
					});

					const currentList = existing?.getMyNotifications?.list ?? [];

					client.writeQuery({
						query: GET_MY_NOTIFICATIONS,
						variables: { input: inboxInput },
						data: {
							getMyNotifications: {
								...(existing?.getMyNotifications ?? {}),
								list: [n, ...currentList].slice(0, inboxInput.limit),
							},
						},
					});
				} catch {
					// cache may not be warm yet
				}

				try {
					const existingCount = client.readQuery<UnreadCountResult>({
						query: UNREAD_NOTIFICATION_COUNT,
					});

					const currentCount = existingCount?.unreadNotificationCount?.count ?? 0;

					client.writeQuery<UnreadCountResult>({
						query: UNREAD_NOTIFICATION_COUNT,
						data: {
							unreadNotificationCount: {
								count: currentCount + 1,
								__typename: 'UnreadNotificationCount',
							},
						} as any,
					});
				} catch {
					// ignore
				}

				toast.info(
					`${n.notificationTitle}\n${n.notificationDesc}`,
				);
			} catch {
				// swallow malformed payloads
			}
		};

		if (socket instanceof WebSocket) {
			socket.addEventListener('message', handleMessage as any);
			return () => socket.removeEventListener('message', handleMessage as any);
		}

		// For custom socket implementations with on/off
		const anySocket: any = socket;
		if (typeof anySocket.on === 'function') {
			anySocket.on('message', handleMessage);
			return () => {
				if (typeof anySocket.off === 'function') anySocket.off('message', handleMessage);
			};
		}

		return undefined;
	}, [socket, client]);

	const open = () => setIsOpen(true);
	const close = () => setIsOpen(false);

	const markRead = async (id: string) => {
		await markReadMutation({ variables: { input: { notificationId: id } } });
		await refetchAll();
	};

	const markAllRead = async () => {
		await markAllReadMutation();
		await refetchAll();
	};

	const archive = async (id: string) => {
		await archiveMutation({ variables: { input: { notificationId: id } } });
		await refetchAll();
	};

	const unarchive = async (id: string) => {
		await unarchiveMutation({ variables: { input: { notificationId: id } } });
		await refetchAll();
	};

	const remove = async (id: string) => {
		await deleteMutation({ variables: { input: { notificationId: id } } });
		await refetchAll();
	};

	return {
		notifications,
		unreadCount,
		loading,
		isOpen,
		open,
		close,
		markRead,
		markAllRead,
		archive,
		unarchive,
		remove,
	};
}


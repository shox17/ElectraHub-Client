import React, { useMemo } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_MY_NOTIFICATIONS } from '../../apollo/user/query';
import { Notification as NotificationType } from '../../libs/types/notification/notification';
import { NotificationsInquiry } from '../../libs/types/notification/notification.input';
import { getMemberImageUrl } from '../../libs/config';
import { Direction } from '../../libs/enums/common.enum';

interface GetMyNotificationsResult {
	getMyNotifications?: {
		list: NotificationType[];
	};
}

const baseInput: NotificationsInquiry = {
	page: 1,
	limit: 50,
	sort: 'createdAt',
	direction: Direction.DESC as Direction,
	search: {},
};

const NotificationDetailPage: NextPage = () => {
	const router = useRouter();
	const { id } = router.query as { id?: string };

	const { data, loading } = useQuery<GetMyNotificationsResult>(GET_MY_NOTIFICATIONS, {
		variables: { input: baseInput },
		skip: !id,
		fetchPolicy: 'cache-and-network',
	});

	const notification = useMemo(
		() => data?.getMyNotifications?.list.find((n) => n._id === id),
		[data, id],
	);

	if (!id) return null;

	if (loading && !notification) {
		return (
			<Stack alignItems="center" justifyContent="center" sx={{ minHeight: '60vh' }}>
				<CircularProgress />
			</Stack>
		);
	}

	if (!notification) {
		return (
			<Stack alignItems="center" justifyContent="center" sx={{ minHeight: '60vh' }}>
				<Typography variant="h6">Notification not found.</Typography>
			</Stack>
		);
	}

	const avatar = getMemberImageUrl(notification.authorData?.memberImage);

	return (
		<Box sx={{ py: 6 }}>
			<Box
				sx={{
					maxWidth: 800,
					mx: 'auto',
					px: 3,
				}}
			>
				<Typography variant="overline" color="text.secondary">
					Notification
				</Typography>
				<Typography variant="h4" fontWeight={700} mt={1} mb={2}>
					{notification.notificationTitle}
				</Typography>

				<Box display="flex" alignItems="center" gap={1.5} mb={3}>
					<Box
						component="img"
						src={avatar}
						alt={notification.authorData?.memberNick || ''}
						sx={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
					/>
					<Box>
						<Typography variant="subtitle2">
							{notification.authorData?.memberNick || 'System'}
						</Typography>
						<Typography variant="caption" color="text.secondary">
							{new Date(notification.createdAt).toLocaleString()}
						</Typography>
					</Box>
				</Box>

				<Box
					sx={{
						borderRadius: 2,
						border: '1px solid rgba(148,163,184,0.4)',
						bgcolor: 'background.paper',
						p: 3,
					}}
				>
					<Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
						{notification.notificationDesc}
					</Typography>
				</Box>
			</Box>
		</Box>
	);
};

export default withLayoutBasic(NotificationDetailPage);


import React from 'react';
import { Box, Button, Chip, Stack, Typography, Pagination } from '@mui/material';
import Link from 'next/link';
import { useNotifications } from '../../hooks/useNotifications';
import { getMemberImageUrl } from '../../config';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const formatTimeAgo = (dateString?: string) => {
	if (!dateString) return '';
	const date = new Date(dateString);
	const diffMs = Date.now() - date.getTime();
	const diffMin = Math.floor(diffMs / 60000);
	if (diffMin < 1) return 'Just now';
	if (diffMin < 60) return `${diffMin} min ago`;
	const diffH = Math.floor(diffMin / 60);
	if (diffH < 24) return `${diffH} hour${diffH === 1 ? '' : 's'} ago`;
	const diffD = Math.floor(diffH / 24);
	return `${diffD} day${diffD === 1 ? '' : 's'} ago`;
};

type Filter = 'ALL' | 'UNREAD' | 'ARCHIVED';

const Notifications: React.FC = () => {
	const [filter, setFilter] = React.useState<Filter>('ALL');
	const { notifications, unreadCount, markRead, markAllRead, archive, unarchive, remove } = useNotifications(filter);
	const [page, setPage] = React.useState<number>(1);
	const pageSize = 5;

	const isUnread = (n: { notificationStatus?: string }) =>
		String(n.notificationStatus || '').toUpperCase() === 'UNREAD';

	// Server returns the right list per filter; no client-side filter needed
	const filtered = notifications;

	const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

	// Fixed height for list area (~5 cards) and pagination bar to prevent layout shift on tab/page change
	const listMinHeight = 520;
	const paginationBarHeight = 56;

	React.useEffect(() => {
		setPage(1);
	}, [filter, notifications.length]);

	return (
		<Box
			sx={{
				p: 4,
				maxWidth: 900,
				width: '100%',
				alignSelf: 'flex-start', // keep left-aligned when parent uses align-items: center
			}}
		>
			<Box
				mb={3}
				display="flex"
				flexWrap="wrap"
				alignItems="center"
				justifyContent="space-between"
				gap={2}
				width="100%"
			>
				<Typography
					variant="h5"
					fontWeight={700}
					sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
				>
					Notifications
				</Typography>
				<Button
					size="small"
					variant="outlined"
					onClick={() => markAllRead()}
					disabled={unreadCount === 0 || filter === 'ARCHIVED'}
					sx={{
						borderColor: NAVY,
						color: NAVY,
						'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
						'&.Mui-disabled': { borderColor: 'action.disabled', color: 'action.disabled' },
					}}
				>
					Mark all read
				</Button>
			</Box>

			<Box mb={3} display="flex" flexWrap="wrap" gap={1.5} width="100%" justifyContent="flex-start">
				<Chip
					label="All"
					variant={filter === 'ALL' ? 'filled' : 'outlined'}
					onClick={() => setFilter('ALL')}
					sx={
						filter === 'ALL'
							? {
									bgcolor: NAVY,
									color: '#fff',
									'&:hover': { bgcolor: NAVY_HOVER },
							  }
							: {
									borderColor: NAVY,
									color: NAVY,
									'&:hover': { bgcolor: NAVY_LIGHT },
							  }
					}
				/>
				<Chip
					label="Unread"
					variant={filter === 'UNREAD' ? 'filled' : 'outlined'}
					onClick={() => setFilter('UNREAD')}
					sx={
						filter === 'UNREAD'
							? {
									bgcolor: NAVY,
									color: '#fff',
									'&:hover': { bgcolor: NAVY_HOVER },
							  }
							: {
									borderColor: NAVY,
									color: NAVY,
									'&:hover': { bgcolor: NAVY_LIGHT },
							  }
					}
				/>
				<Chip
					label="Archived"
					variant={filter === 'ARCHIVED' ? 'filled' : 'outlined'}
					onClick={() => setFilter('ARCHIVED')}
					sx={
						filter === 'ARCHIVED'
							? {
									bgcolor: NAVY,
									color: '#fff',
									'&:hover': { bgcolor: NAVY_HOVER },
							  }
							: {
									borderColor: NAVY,
									color: NAVY,
									'&:hover': { bgcolor: NAVY_LIGHT },
							  }
					}
				/>
			</Box>

			<Box sx={{ minHeight: listMinHeight, width: '100%' }}>
				{filtered.length === 0 ? (
					<Box
						sx={{
							py: 6,
							px: 3,
							borderRadius: 2,
							border: '1px dashed rgba(30, 58, 95, 0.2)',
							bgcolor: NAVY_LIGHT,
							textAlign: 'center',
						}}
					>
						<Typography variant="body2" color="text.secondary">
							No notifications to display.
						</Typography>
					</Box>
				) : (
					<Stack gap={2} width="100%">
					{paged.map((n) => {
						const image = getMemberImageUrl(n.authorData?.memberImage);
						const unread = isUnread(n);

						return (
							<Box
								key={n._id}
								sx={{
									width: '100%',
									display: 'flex',
									flexDirection: 'row',
									gap: 2,
									p: 2.5,
									pl: 3,
									borderRadius: 2,
									border: '1px solid rgba(30, 58, 95, 0.12)',
									bgcolor: unread ? NAVY_LIGHT : '#fff',
									boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
									position: 'relative',
									overflow: 'hidden',
									boxSizing: 'border-box',
									'&::before': {
										content: '""',
										position: 'absolute',
										left: 0,
										top: 0,
										bottom: 0,
										width: 4,
										bgcolor: NAVY,
										borderRadius: '4px 0 0 4px',
									},
								}}
							>
								<Box
									component="img"
									src={image}
									alt={n.authorData?.memberNick || ''}
									sx={{
										width: 48,
										height: 48,
										borderRadius: '50%',
										objectFit: 'cover',
										flexShrink: 0,
										border: '2px solid rgba(30, 58, 95, 0.1)',
									}}
								/>
								<Box flex={1} minWidth={0}>
									<Box display="flex" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap">
										<Link href={`/notifications/${n._id}`} style={{ textDecoration: 'none' }}>
											<Typography
												variant="subtitle2"
												fontWeight={600}
												sx={{ color: NAVY, '&:hover': { color: NAVY_HOVER } }}
											>
												{n.notificationTitle}
											</Typography>
										</Link>
										<Typography variant="caption" sx={{ color: '#64748b', flexShrink: 0 }}>
											{formatTimeAgo(n.createdAt as string)}
										</Typography>
									</Box>
									<Typography variant="body2" color="text.secondary" mt={0.5} sx={{ lineHeight: 1.5 }}>
										{n.notificationDesc}
									</Typography>
									<Box mt={1.5} display="flex" flexWrap="wrap" gap={1}>
										{unread && (
											<Button
												size="small"
												onClick={() => markRead(n._id)}
												sx={{
													bgcolor: NAVY,
													color: '#fff',
													'&:hover': { bgcolor: NAVY_HOVER },
												}}
											>
												Mark read
											</Button>
										)}
										<Button
											size="small"
											onClick={() => (n.isArchived ? unarchive(n._id) : archive(n._id))}
											variant="outlined"
											sx={{
												borderColor: NAVY,
												color: NAVY,
												'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
											}}
										>
											{n.isArchived ? 'Unarchive' : 'Archive'}
										</Button>
										<Button size="small" color="error" variant="outlined" onClick={() => remove(n._id)}>
											Delete
										</Button>
									</Box>
								</Box>
							</Box>
						);
					})}
					</Stack>
				)}
			</Box>

			<Box
				sx={{
					height: paginationBarHeight,
					mt: 2,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexShrink: 0,
				}}
			>
				{totalPages > 1 && (
					<Pagination
						count={totalPages}
						page={page}
						onChange={(_, value) => setPage(value)}
						sx={{
							'& .MuiPaginationItem-root.Mui-selected': {
								bgcolor: NAVY,
								color: '#fff',
								'&:hover': { bgcolor: NAVY_HOVER },
							},
							'& .MuiPaginationItem-root': {
								'&:hover': { bgcolor: NAVY_LIGHT, color: NAVY },
							},
						}}
						size="small"
					/>
				)}
			</Box>
		</Box>
	);
};

export default Notifications;

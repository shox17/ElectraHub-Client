import React from 'react';
import Link from 'next/link';
import {
	Avatar,
	Box,
	IconButton,
	ListItemAvatar,
	ListItemText,
	Menu,
	MenuItem,
	Typography,
} from '@mui/material';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNotifications } from '../../hooks/useNotifications';
import { getMemberImageUrl } from '../../config';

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

const NotificationDropdown: React.FC = () => {
	const { notifications, unreadCount, isOpen, open, close } = useNotifications();

	const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
	const menuOpen = Boolean(anchorEl) && isOpen;

	const isUnread = (n: { notificationStatus?: string; isArchived?: boolean }) =>
		String(n.notificationStatus || '').toUpperCase() === 'UNREAD' && n.isArchived !== true;
	const unreadNotifications = notifications.filter(isUnread);
	const visibleNotifications = unreadNotifications.length > 0 ? unreadNotifications.slice(0, 4) : notifications.slice(0, 4);

	const handleIconClick = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
		open();
	};

	const handleClose = () => {
		setAnchorEl(null);
		close();
	};

	return (
		<>
			<Box component="span" sx={{ position: 'relative', display: 'inline-flex' }}>
				<IconButton
					size="large"
					onClick={handleIconClick}
					sx={{ color: 'inherit' }}
					aria-label="Notifications"
					className="header-premium__icon-btn"
				>
					<NotificationsOutlinedIcon />
				</IconButton>
				{unreadCount > 0 && (
					<Box
						component="span"
						sx={{
							position: 'absolute',
							top: -4,
							right: -4,
							minWidth: 18,
							height: 18,
							px: 0.5,
							fontSize: 11,
							fontWeight: 700,
							color: 'white',
							bgcolor: 'error.main',
							borderRadius: '50%',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						{unreadCount > 99 ? '99+' : unreadCount}
					</Box>
				)}
			</Box>

			<Menu
				anchorEl={anchorEl}
				open={menuOpen}
				onClose={handleClose}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				PaperProps={{
					sx: {
						mt: 1.5,
						width: 400,
						bgcolor: '#ffffff',
						borderRadius: 3,
						boxShadow: '0 18px 45px rgba(15,23,42,0.22)',
						border: '1px solid rgba(148,163,184,0.4)',
					},
				}}
			>
				<Box
					px={2}
					pt={1.5}
					pb={1.5}
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					<Typography
						variant="subtitle1"
						fontWeight={700}
						sx={{ color: '#1e3a5f', fontSize: 16 }}
					>
						All Notifications
					</Typography>
				</Box>

				{visibleNotifications.length === 0 && (
					<Box px={2} py={3}>
						<Typography variant="body2" color="text.secondary">
							You have no notifications yet.
						</Typography>
					</Box>
				)}

				{visibleNotifications.map((n) => {
					const image = getMemberImageUrl(n.authorData?.memberImage);

					return (
						<MenuItem
							key={n._id}
							sx={{
								alignItems: 'flex-start',
								py: 1.5,
								px: 2,
								borderTop: '1px solid rgba(191,219,254,0.7)',
								borderLeft: '3px solid #1e3a5f',
								bgcolor: '#ffffff',
								'&:hover': {
									bgcolor: 'rgba(148,163,184,0.12)',
								},
							}}
						>
							<ListItemAvatar
								sx={{
									mt: 0.5,
									display: 'flex',
									flexDirection: 'column',
									alignItems: 'center',
									minWidth: 56,
								}}
							>
								<Avatar src={image} alt={n.authorData?.memberNick || ''} />
								<Typography
									variant="caption"
									color="text.secondary"
									sx={{ mt: 0.5, textAlign: 'center' }}
								>
									{n.authorData?.memberNick || 'System'}
								</Typography>
							</ListItemAvatar>
							<ListItemText
								primary={
									<Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
										<Typography
											variant="body2"
											fontWeight={600}
											noWrap
											sx={{ color: '#0f172a', flex: 1, mr: 1 }}
										>
											{n.notificationTitle}
										</Typography>
										<Typography
											variant="caption"
											sx={{
												whiteSpace: 'nowrap',
												flexShrink: 0,
												color: '#64748b',
												fontWeight: 500,
											}}
										>
											{formatTimeAgo(n.createdAt as any)}
										</Typography>
									</Box>
								}
								secondary={
									<Typography
										variant="body2"
										color="text.secondary"
										sx={{
											display: '-webkit-box',
											WebkitLineClamp: 2,
											WebkitBoxOrient: 'vertical',
											overflow: 'hidden',
										}}
									>
										{n.notificationDesc}
									</Typography>
								}
								sx={{ flex: 1, minWidth: 0 }}
							/>
							<Box sx={{ alignSelf: 'center', flexShrink: 0, ml: 0.5, color: '#1e3a5f' }}>
								<ChevronRightIcon fontSize="small" />
							</Box>
						</MenuItem>
					);
				})}

				<Box
					px={2}
					py={1.25}
					textAlign="center"
					sx={{ borderTop: '1px solid rgba(148,163,184,0.4)' }}
				>
					<Link href={{ pathname: '/mypage', query: { category: 'notifications' } }} onClick={handleClose}>
						<Typography
							variant="body2"
							color="#1e3a5f"
							fontWeight={600}
							sx={{ cursor: 'pointer' }}
						>
							View all
						</Typography>
					</Link>
				</Box>
			</Menu>
		</>
	);
};

export default NotificationDropdown;


import React from 'react';
import { useRouter } from 'next/router';
import { Stack, Typography, Box, List, ListItem } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { logOut } from '../../auth';
import { sweetLogoutConfirmAlert, sweetMixinErrorAlert } from '../../sweetAlert';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import HistoryIcon from '@mui/icons-material/History';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import PeopleIcon from '@mui/icons-material/People';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import PersonIcon from '@mui/icons-material/Person';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const NAVY_BORDER = 'rgba(30, 58, 95, 0.2)';

const iconSx = { width: 20, height: 20, flexShrink: 0 };
const getMemberImageSrc = (img?: string | null) => {
	if (!img) return '/img/profile/defaultUser.svg';
	if (typeof img !== 'string') return '/img/profile/defaultUser.svg';
	// JWT can return either a full URL, a leading-slash path (public), or a relative upload path.
	if (img.startsWith('http://') || img.startsWith('https://')) return img;
	// public assets (Next.js) may be stored with or without leading slash.
	if (img.startsWith('/img/')) return img;
	if (img.startsWith('img/')) return `/${img}`;
	if (img.startsWith('/')) return img;
	return `${process.env.NEXT_PUBLIC_API_URL}/${img}`;
};

interface NavItemProps {
	href: { pathname: string; query: Record<string, string> };
	label: string;
	isActive: boolean;
	iconActive: React.ReactNode;
	iconInactive: React.ReactNode;
}

const NavLink = ({ href, label, isActive, iconActive, iconInactive }: NavItemProps) => (
	<Link href={href} scroll={false} style={{ textDecoration: 'none', width: '100%' }}>
		<ListItem
			disablePadding
			sx={{
				py: 0,
				px: 0,
				mb: 0.75,
				borderRadius: 2,
				overflow: 'hidden',
				bgcolor: isActive ? NAVY : 'transparent',
				color: isActive ? '#fff' : undefined,
				'&:hover': {
					bgcolor: isActive ? NAVY_HOVER : NAVY_LIGHT,
					color: isActive ? '#fff' : NAVY,
				},
			}}
		>
			<Box
				sx={{
					display: 'flex',
					alignItems: 'center',
					width: '100%',
					py: 1.25,
					pl: 1.5,
					pr: 1.5,
				}}
			>
				<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24 }}>
					{isActive ? iconActive : iconInactive}
				</Box>
				<Typography
					variant="body2"
					sx={{
						ml: 1.5,
										fontWeight: 600,
						fontSize: '14px',
						color: 'inherit',
					}}
				>
					{label}
				</Typography>
			</Box>
		</ListItem>
	</Link>
);

const SectionTitle = ({ children }: { children: string }) => (
	<Typography
		variant="overline"
		sx={{
			display: 'block',
			pl: 1.5,
			mb: 1,
			fontSize: '11px',
			fontWeight: 700,
			letterSpacing: '0.12em',
			color: NAVY,
			opacity: 0.9,
		}}
	>
		{children}
	</Typography>
);

const MyMenu = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const pathname = router.query.category ?? 'myProfile';
	const category: string = (router.query?.category as string) ?? 'myProfile';
	const user = useReactiveVar(userVar);

	const logoutHandler = async () => {
		try {
			if (await sweetLogoutConfirmAlert()) logOut();
		} catch (err: any) {
			console.log('ERROR, logoutHandler:', err.message);
		}
	};

	const memberRoleLabel = user?.memberType === 'AGENT' ? 'SHOP' : user?.memberType ?? '—';

	if (device === 'mobile') {
		return <div>MY MENU</div>;
	}

	return (
		<Stack
			width="100%"
			sx={{
				p: 3,
				minHeight: 0,
			}}
		>
			{/* Profile block */}
			<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
				<Box
					component="img"
					src={getMemberImageSrc(user?.memberImage)}
					alt="member-photo"
					sx={{
						width: 56,
						height: 56,
						borderRadius: '50%',
						objectFit: 'cover',
						border: `2px solid ${NAVY_BORDER}`,
					}}
				/>
				<Stack flex={1} minWidth={0}>
					<Typography
						variant="subtitle1"
						sx={{
							fontWeight: 700,
							color: NAVY,
							fontSize: '15px',
							lineHeight: 1.3,
						}}
					>
						{user?.memberNick ?? '—'}
					</Typography>
					<Stack
						direction="row"
						alignItems="center"
						spacing={0.75}
						sx={{ mt: 0.25, minWidth: 0 }}
					>
						<PhoneInTalkOutlinedIcon
							sx={{ fontSize: 16, color: NAVY, opacity: 0.75, flexShrink: 0 }}
						/>
						<Typography
							variant="body2"
							sx={{
								fontSize: '13px',
								fontWeight: 600,
								color: NAVY,
								lineHeight: 1.3,
								minWidth: 0,
								wordBreak: 'break-all',
							}}
						>
							{user?.memberPhone && String(user.memberPhone).trim()
								? String(user.memberPhone).trim()
								: '—'}
						</Typography>
					</Stack>
					{user?.memberType === 'ADMIN' ? (
						<a href="/_admin/users" target="_blank" rel="noopener noreferrer" style={{ marginTop: 4 }}>
							<Typography
								component="span"
								variant="caption"
								sx={{
									display: 'inline-flex',
									alignItems: 'center',
									justifyContent: 'center',
									width: 'fit-content',
									px: 1,
									py: 0.25,
									borderRadius: 1,
									bgcolor: NAVY,
									color: '#fff',
									fontWeight: 700,
									fontSize: '11px',
									lineHeight: 1,
								}}
							>
								{memberRoleLabel}
							</Typography>
						</a>
					) : (
						<Typography
							component="span"
							variant="caption"
							sx={{
								display: 'inline-flex',
								alignItems: 'center',
								justifyContent: 'center',
								width: 'fit-content',
								mt: 0.5,
								px: 1,
								py: 0.25,
								borderRadius: 1,
								bgcolor: NAVY,
								color: '#fff',
								fontWeight: 700,
								fontSize: '11px',
								lineHeight: 1,
							}}
						>
							{memberRoleLabel}
						</Typography>
					)}
				</Stack>
			</Stack>

			<Stack spacing={2.5} sx={{ flex: 1, minHeight: 0 }}>
				{/* MANAGE LISTINGS */}
				<Box>
					<SectionTitle>MANAGE LISTINGS</SectionTitle>
					<List dense disablePadding sx={{ width: '100%' }}>
						{user?.memberType === 'AGENT' && (
							<>
								<NavLink
									href={{ pathname: '/mypage', query: { category: 'addProduct' } }}
									label="Add Product"
									isActive={category === 'addProduct'}
									iconActive={<AddBoxOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
									iconInactive={<AddBoxOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
								/>
								<NavLink
									href={{ pathname: '/mypage', query: { category: 'myProducts' } }}
									label="My Products"
									isActive={category === 'myProducts'}
									iconActive={<Inventory2OutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
									iconInactive={<Inventory2OutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
								/>
							</>
						)}
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'myFavorites' } }}
							label="My Favorites"
							isActive={category === 'myFavorites'}
							iconActive={<FavoriteIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<FavoriteBorderIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'recentlyVisited' } }}
							label="Recently Visited"
							isActive={category === 'recentlyVisited'}
							iconActive={<HistoryIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<HistoryIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'notifications' } }}
							label="Notifications"
							isActive={category === 'notifications'}
							iconActive={<NotificationsIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<NotificationsNoneOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'followers' } }}
							label="My Followers"
							isActive={category === 'followers'}
							iconActive={<PeopleIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<PeopleOutlineIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'followings' } }}
							label="My Followings"
							isActive={category === 'followings'}
							iconActive={<PeopleIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<PeopleOutlineIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
					</List>
				</Box>

				{/* ORDERS — buyers: My Orders only; shops (AGENT): Shop Orders only; ADMIN: section hidden */}
				{(user?.memberType === 'AGENT' || user?.memberType !== 'ADMIN') && (
					<Box>
						<SectionTitle>ORDERS</SectionTitle>
						<List dense disablePadding sx={{ width: '100%' }}>
							{user?.memberType !== 'AGENT' && (
								<NavLink
									href={{ pathname: '/mypage', query: { category: 'myOrders' } }}
									label="My Orders"
									isActive={category === 'myOrders'}
									iconActive={<ReceiptLongOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
									iconInactive={<ReceiptLongOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
								/>
							)}
							{user?.memberType === 'AGENT' && (
								<NavLink
									href={{ pathname: '/mypage', query: { category: 'shopOrders' } }}
									label="Shop Orders"
									isActive={category === 'shopOrders'}
									iconActive={<LocalShippingOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
									iconInactive={<LocalShippingOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
								/>
							)}
						</List>
					</Box>
				)}

				{/* Community */}
				<Box>
					<SectionTitle>COMMUNITY</SectionTitle>
					<List dense disablePadding sx={{ width: '100%' }}>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'myArticles' } }}
							label="Articles"
							isActive={category === 'myArticles'}
							iconActive={<ArticleOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<ArticleOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'writeArticle' } }}
							label="Write Article"
							isActive={category === 'writeArticle'}
							iconActive={<PostAddOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<PostAddOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
					</List>
				</Box>

				{/* MANAGE ACCOUNT */}
				<Box>
					<SectionTitle>MANAGE ACCOUNT</SectionTitle>
					<List dense disablePadding sx={{ width: '100%' }}>
						<NavLink
							href={{ pathname: '/mypage', query: { category: 'myProfile' } }}
							label="My Profile"
							isActive={category === 'myProfile'}
							iconActive={<PersonIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<PersonOutlineIcon sx={{ ...iconSx, color: NAVY }} />}
						/>
						{user?.memberType === 'AGENT' && (
							<NavLink
								href={{ pathname: '/mypage', query: { category: 'myShopProfile' } }}
								label="My Shop Profile"
								isActive={category === 'myShopProfile'}
								iconActive={<StorefrontOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
								iconInactive={<StorefrontOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
							/>
						)}
						<ListItem
							disablePadding
							onClick={logoutHandler}
							sx={{
								mb: 0.75,
								borderRadius: 2,
								cursor: 'pointer',
								'&:hover': { bgcolor: NAVY_LIGHT },
							}}
						>
							<Box
								sx={{
									display: 'flex',
									alignItems: 'center',
									width: '100%',
									py: 1.25,
									pl: 1.5,
									pr: 1.5,
								}}
							>
								<LogoutOutlinedIcon sx={{ ...iconSx, color: NAVY }} />
								<Typography
									variant="body2"
									sx={{
										ml: 1.5,
										fontWeight: 600,
										fontSize: '14px',
										color: NAVY,
									}}
								>
									Logout
								</Typography>
							</Box>
						</ListItem>
					</List>
				</Box>
			</Stack>
		</Stack>
	);
};

export default MyMenu;

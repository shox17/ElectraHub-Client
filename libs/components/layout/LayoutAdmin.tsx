import type { ComponentType } from 'react';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import MenuList from '../admin/AdminMenuList';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { ListItemIcon, Menu, MenuItem, ListItemText } from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import Drawer from '@mui/material/Drawer';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { getJwtToken, logOut, updateUserInfo } from '../../auth';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { MemberType } from '../../enums/member.enum';
import { ADMIN_BORDER, ADMIN_NAVY } from '../admin/adminStyles';

const NAVY = '#1e3a5f';
const NAVY_DEEP = '#152a45';

const getMemberImageSrc = (img?: string | null) => {
	if (!img) return '/img/profile/defaultUser.svg';
	if (typeof img !== 'string') return '/img/profile/defaultUser.svg';
	if (img.startsWith('http://') || img.startsWith('https://')) return img;
	if (img.startsWith('/img/')) return img;
	if (img.startsWith('img/')) return `/${img}`;
	if (img.startsWith('/')) return img;
	return `${process.env.NEXT_PUBLIC_API_URL}/${img}`;
};

const drawerWidth = 260;
const logoBarHeight = 72;

const withAdminLayout = (Component: ComponentType) => {
	return (props: object) => {
		const router = useRouter();
		const user = useReactiveVar(userVar);
		const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
		const accountMenuId = 'admin-account-menu';
		const [loading, setLoading] = useState(true);

		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
			setLoading(false);
		}, []);

		useEffect(() => {
			if (!loading && user?.memberType !== MemberType.ADMIN) {
				router.push('/').then();
			}
		}, [loading, user, router]);

		const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
			setAnchorElUser(event.currentTarget);
		};

		const handleCloseUserMenu = () => {
			setAnchorElUser(null);
		};

		const logoutHandler = () => {
			logOut();
			router.push('/').then();
		};

		if (!user || user?.memberType !== MemberType.ADMIN) return null;

		return (
			<main id="pc-wrap" className="admin admin-navy">
				<Head>
					<title>ElectraHub</title>
					<meta name="title" content="ElectraHub" />
				</Head>
				<Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f1f5f9' }}>
					<Menu
						id={accountMenuId}
						className="pop-menu admin-account-menu"
						anchorEl={anchorElUser}
						anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
						keepMounted
						transformOrigin={{ vertical: 'top', horizontal: 'left' }}
						open={Boolean(anchorElUser)}
						onClose={handleCloseUserMenu}
						slotProps={{
							paper: {
								elevation: 0,
								sx: {
									mt: 1.25,
									ml: 0.5,
									minWidth: 288,
									maxWidth: 320,
									borderRadius: 3,
									overflow: 'hidden',
									border: `1px solid ${ADMIN_BORDER}`,
									boxShadow: '0 16px 48px rgba(30, 58, 95, 0.14), 0 4px 16px rgba(15, 23, 42, 0.08)',
									bgcolor: '#fff',
								},
							},
						}}
						MenuListProps={{ sx: { py: 0 } }}
					>
						<Box
							sx={{
								px: 2.5,
								py: 2.25,
								background: 'linear-gradient(135deg, rgba(30, 58, 95, 0.07) 0%, rgba(30, 58, 95, 0.03) 100%)',
								borderBottom: `1px solid ${ADMIN_BORDER}`,
							}}
						>
							<Stack direction="row" alignItems="center" spacing={2}>
								<Avatar
									src={getMemberImageSrc(user?.memberImage)}
									sx={{
										width: 52,
										height: 52,
										boxShadow: `0 0 0 3px #fff, 0 8px 24px rgba(30, 58, 95, 0.2)`,
									}}
								/>
								<Box sx={{ minWidth: 0, flex: 1 }}>
									<Typography
										variant="subtitle1"
										fontWeight={800}
										sx={{ color: ADMIN_NAVY, letterSpacing: '-0.02em', lineHeight: 1.25 }}
										noWrap
									>
										{user?.memberNick ?? 'Admin'}
									</Typography>
									<Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.35 }}>
										<ShieldOutlinedIcon sx={{ fontSize: 14, color: 'rgba(30, 58, 95, 0.55)' }} />
										<Typography variant="caption" sx={{ color: 'rgba(30, 58, 95, 0.65)', fontWeight: 600 }}>
											Administrator
										</Typography>
									</Stack>
									<Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.75 }}>
										<PhoneOutlinedIcon sx={{ fontSize: 16, color: 'rgba(30, 58, 95, 0.5)' }} />
										<Typography variant="body2" sx={{ color: 'rgba(30, 58, 95, 0.78)', fontWeight: 500 }} noWrap>
											{user?.memberPhone || '—'}
										</Typography>
									</Stack>
								</Box>
							</Stack>
						</Box>
						<Box
							sx={{
								py: 0.5,
								borderLeft: `4px solid ${ADMIN_NAVY}`,
								bgcolor: 'rgba(30, 58, 95, 0.02)',
							}}
						>
							<MenuItem
								component={Link}
								href="/"
								onClick={handleCloseUserMenu}
								sx={{
									py: 1.65,
									px: 2.25,
									borderRadius: 0,
									color: ADMIN_NAVY,
									'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.08)' },
								}}
							>
								<ListItemIcon sx={{ minWidth: 40 }}>
									<HomeOutlinedIcon sx={{ fontSize: 22, color: ADMIN_NAVY }} />
								</ListItemIcon>
								<ListItemText
									primary="Back to site"
									primaryTypographyProps={{ fontWeight: 700, fontSize: '0.9375rem', color: ADMIN_NAVY }}
								/>
							</MenuItem>
							<MenuItem
								onClick={() => {
									handleCloseUserMenu();
									logoutHandler();
								}}
								sx={{
									py: 1.65,
									px: 2.25,
									borderRadius: 0,
									color: ADMIN_NAVY,
									'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.08)' },
								}}
							>
								<ListItemIcon sx={{ minWidth: 40 }}>
									<LogoutOutlinedIcon sx={{ fontSize: 22, color: ADMIN_NAVY }} />
								</ListItemIcon>
								<ListItemText
									primary="Log out"
									primaryTypographyProps={{ fontWeight: 700, fontSize: '0.9375rem', color: ADMIN_NAVY }}
								/>
							</MenuItem>
						</Box>
					</Menu>

					<Drawer
						variant="permanent"
						anchor="left"
						className="aside admin-aside"
						sx={{
							width: drawerWidth,
							flexShrink: 0,
							'& .MuiDrawer-paper': {
								width: drawerWidth,
								boxSizing: 'border-box',
								border: 'none',
								background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY_DEEP} 100%)`,
								color: '#e2e8f0',
							},
						}}
					>
						<Toolbar
							sx={{
								minHeight: logoBarHeight,
								px: 2,
								py: 1.5,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								borderBottom: '1px solid rgba(255,255,255,0.08)',
							}}
						>
							<Link
								href="/_admin"
								style={{
									textDecoration: 'none',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									width: '100%',
								}}
							>
								<Box
									component="img"
									src="/img/logo/logoWhite.png"
									alt="ElectraHub"
									sx={{
										display: 'block',
										width: '100%',
										maxWidth: 200,
										height: 'auto',
										maxHeight: 44,
										objectFit: 'contain',
										objectPosition: 'left center',
									}}
								/>
							</Link>
						</Toolbar>
						<Box sx={{ px: 2, pt: 2.5, pb: 2 }}>
							<Stack
								component="button"
								type="button"
								direction="row"
								alignItems="center"
								spacing={1.5}
								onClick={handleOpenUserMenu}
								sx={{
									width: '100%',
									cursor: 'pointer',
									textAlign: 'left',
									border: '1px solid rgba(255,255,255,0.1)',
									borderRadius: 2.5,
									px: 1.5,
									py: 1.25,
									bgcolor: 'rgba(255,255,255,0.05)',
									boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.06)',
									backdropFilter: 'blur(8px)',
									transition: 'border-color 0.2s, background 0.2s',
									'&:hover': {
										bgcolor: 'rgba(255,255,255,0.08)',
										borderColor: 'rgba(255,255,255,0.16)',
									},
									'&:focus-visible': {
										outline: '2px solid rgba(255,255,255,0.35)',
										outlineOffset: 2,
									},
								}}
							>
								<Avatar
									src={getMemberImageSrc(user?.memberImage)}
									sx={{
										width: 44,
										height: 44,
										boxShadow: '0 0 0 2px rgba(255,255,255,0.15), 0 8px 20px rgba(0,0,0,0.2)',
									}}
								/>
								<Box sx={{ minWidth: 0, flex: 1 }}>
									<Typography variant="body2" fontWeight={600} color="#fff" noWrap letterSpacing="-0.01em">
										{user?.memberNick}
									</Typography>
									<Typography variant="caption" sx={{ color: 'rgba(226,232,240,0.72)', display: 'block', mt: 0.25 }} noWrap>
										Administrator
									</Typography>
								</Box>
								<SettingsOutlinedIcon sx={{ fontSize: 18, color: 'rgba(226,232,240,0.55)', flexShrink: 0 }} />
							</Stack>
						</Box>
						<Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
						<MenuList />
					</Drawer>

					<Box
						component="div"
						id="bunker"
						sx={{
							flexGrow: 1,
							width: `calc(100% - ${drawerWidth}px)`,
							ml: `${drawerWidth}px`,
							pt: { xs: 2, sm: 3 },
							px: { xs: 2, sm: 3 },
							pb: 4,
							minHeight: '100vh',
						}}
					>
						{/* @ts-ignore */}
						<Component {...props} />
					</Box>
				</Box>
			</main>
		);
	};
};

export default withAdminLayout;

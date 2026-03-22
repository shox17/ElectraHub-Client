import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { List, ListItemButton, ListItemIcon, ListItemText, Box, Typography } from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';

const NAVY_ACTIVE_BG = 'rgba(255,255,255,0.1)';
const NAVY_HOVER = 'rgba(255,255,255,0.06)';
const NAVY_MUTED = 'rgba(226, 232, 240, 0.65)';
const ACCENT = 'rgba(255, 255, 255, 0.95)';

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
	<Typography
		component="div"
		sx={{
			px: 2,
			pt: 2,
			pb: 0.75,
			fontSize: 10,
			fontWeight: 700,
			letterSpacing: '0.14em',
			color: 'rgba(226, 232, 240, 0.45)',
			textTransform: 'uppercase',
		}}
	>
		{children}
	</Typography>
);

type NavItem = {
	label: string;
	href: string;
	icon: typeof DashboardOutlinedIcon;
	match: (pathname: string) => boolean;
};

const AdminMenuList = () => {
	const router = useRouter();
	const pathname = router.pathname;

	const overviewItems: NavItem[] = [
		{
			label: 'Dashboard',
			href: '/_admin',
			icon: DashboardOutlinedIcon,
			match: (p) => p === '/_admin' || p === '/_admin/',
		},
	];

	const managementItems: NavItem[] = [
		{
			label: 'Users',
			href: '/_admin/users',
			icon: PeopleOutlineIcon,
			match: (p) => p.startsWith('/_admin/users'),
		},
		{
			label: 'Products',
			href: '/_admin/properties',
			icon: Inventory2OutlinedIcon,
			match: (p) => p.startsWith('/_admin/properties'),
		},
		{
			label: 'Articles',
			href: '/_admin/community',
			icon: ArticleOutlinedIcon,
			match: (p) => p.startsWith('/_admin/community'),
		},
		{
			label: 'Notices',
			href: '/_admin/cs/notice',
			icon: CampaignOutlinedIcon,
			match: (p) => p.startsWith('/_admin/cs/notice'),
		},
		{
			label: 'Orders',
			href: '/_admin/orders',
			icon: ReceiptLongOutlinedIcon,
			match: (p) => p.startsWith('/_admin/orders'),
		},
	];

	const renderNavButton = (item: NavItem) => {
		const Icon = item.icon;
		const active = item.match(pathname);
		return (
			<List key={item.href} disablePadding sx={{ px: 1.5, pb: 0.5 }}>
				<Link href={item.href} style={{ textDecoration: 'none', color: 'inherit' }}>
					<ListItemButton
						sx={{
							position: 'relative',
							borderRadius: 2,
							mb: 0.25,
							py: 1.35,
							px: 1.5,
							overflow: 'hidden',
							bgcolor: active ? NAVY_ACTIVE_BG : 'transparent',
							'&::before':
								active ?
									{
										content: '""',
										position: 'absolute',
										left: 0,
										top: 10,
										bottom: 10,
										width: 3,
										borderRadius: '0 4px 4px 0',
										background: ACCENT,
										boxShadow: '0 0 12px rgba(255,255,255,0.35)',
									}
								:	{},
							'&:hover': { bgcolor: active ? NAVY_ACTIVE_BG : NAVY_HOVER },
						}}
					>
						<ListItemIcon
							sx={{
								minWidth: 42,
								color: active ? '#fff' : NAVY_MUTED,
								'& .MuiSvgIcon-root': { fontSize: 22 },
							}}
						>
							<Icon />
						</ListItemIcon>
						<ListItemText
							primary={item.label}
							primaryTypographyProps={{
								fontSize: 14,
								fontWeight: active ? 600 : 500,
								letterSpacing: '-0.02em',
								color: active ? '#fff' : NAVY_MUTED,
							}}
						/>
					</ListItemButton>
				</Link>
			</List>
		);
	};

	return (
		<Box
			sx={{
				flex: 1,
				display: 'flex',
				flexDirection: 'column',
				py: 0.5,
				overflow: 'auto',
				'&::-webkit-scrollbar': { width: 6 },
				'&::-webkit-scrollbar-thumb': {
					background: 'rgba(255,255,255,0.12)',
					borderRadius: 3,
				},
			}}
		>
			<SectionLabel>Overview</SectionLabel>
			{overviewItems.map(renderNavButton)}

			<SectionLabel>Management</SectionLabel>
			{managementItems.map(renderNavButton)}
		</Box>
	);
};

export default AdminMenuList;

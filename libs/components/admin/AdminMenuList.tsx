import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
	List,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Collapse,
	Box,
	Typography,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';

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

const AdminMenuList = () => {
	const router = useRouter();
	const pathname = router.pathname;

	const initialOpen = useMemo(() => {
		if (pathname.includes('/properties')) return 'Products';
		if (pathname.includes('/community')) return 'Community';
		if (pathname.includes('/cs')) return 'Support';
		return '';
	}, [pathname]);

	const [openSection, setOpenSection] = useState<string>(initialOpen);

	useEffect(() => {
		setOpenSection(initialOpen);
	}, [initialOpen]);

	const isActivePath = (href: string) => pathname === href || pathname.startsWith(href + '/');

	const menuSections = [
		{
			id: 'Products',
			label: 'Products',
			icon: Inventory2OutlinedIcon,
			items: [{ label: 'Listings', href: '/_admin/properties' }],
		},
		{
			id: 'Community',
			label: 'Community',
			icon: ForumOutlinedIcon,
			items: [{ label: 'Posts', href: '/_admin/community' }],
		},
		{
			id: 'Support',
			label: 'Support',
			icon: SupportAgentOutlinedIcon,
			items: [
				{ label: 'FAQ', href: '/_admin/cs/faq' },
				{ label: 'Notice', href: '/_admin/cs/notice' },
			],
		},
	];

	/* Dashboard links to member hub; treat /_admin/users as home */
	const dashboardActive =
		pathname === '/_admin' || pathname === '/_admin/' || pathname === '/_admin/users';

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
			<List disablePadding sx={{ px: 1.5 }}>
				<Link href="/_admin/users" style={{ textDecoration: 'none', color: 'inherit' }}>
					<ListItemButton
						sx={{
							position: 'relative',
							borderRadius: 2,
							mb: 0.5,
							py: 1.35,
							px: 1.5,
							overflow: 'hidden',
							bgcolor: dashboardActive ? NAVY_ACTIVE_BG : 'transparent',
							'&::before':
								dashboardActive ?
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
							'&:hover': { bgcolor: dashboardActive ? NAVY_ACTIVE_BG : NAVY_HOVER },
						}}
					>
						<ListItemIcon
							sx={{
								minWidth: 42,
								color: dashboardActive ? '#fff' : NAVY_MUTED,
								'& .MuiSvgIcon-root': { fontSize: 22 },
							}}
						>
							<DashboardOutlinedIcon />
						</ListItemIcon>
						<ListItemText
							primary="Dashboard"
							primaryTypographyProps={{
								fontSize: 14,
								fontWeight: dashboardActive ? 600 : 500,
								letterSpacing: '-0.02em',
								color: dashboardActive ? '#fff' : NAVY_MUTED,
							}}
						/>
					</ListItemButton>
				</Link>
			</List>

			<SectionLabel>Management</SectionLabel>

			{menuSections.map((section) => {
				const Icon = section.icon;
				const sectionOpen = openSection === section.id;
				const childActive = section.items.some((it) => isActivePath(it.href));

				return (
					<List key={section.id} disablePadding sx={{ px: 1.5, pb: 0.5 }}>
						<ListItemButton
							onClick={() => setOpenSection(sectionOpen ? '' : section.id)}
							sx={{
								position: 'relative',
								borderRadius: 2,
								mb: 0.25,
								py: 1.35,
								px: 1.5,
								overflow: 'hidden',
								bgcolor:
									childActive && sectionOpen ? NAVY_ACTIVE_BG
									: childActive && !sectionOpen ? NAVY_HOVER
									: 'transparent',
								'&::before':
									childActive && sectionOpen ?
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
								'&:hover': { bgcolor: NAVY_HOVER },
							}}
						>
							<ListItemIcon
								sx={{
									minWidth: 42,
									color: childActive ? '#fff' : NAVY_MUTED,
									'& .MuiSvgIcon-root': { fontSize: 22 },
								}}
							>
								<Icon />
							</ListItemIcon>
							<ListItemText
								primary={section.label}
								primaryTypographyProps={{
									fontSize: 14,
									fontWeight: childActive ? 600 : 500,
									letterSpacing: '-0.02em',
									color: childActive ? '#fff' : NAVY_MUTED,
								}}
							/>
							{sectionOpen ?
								<ExpandLess sx={{ color: NAVY_MUTED, fontSize: 22, opacity: 0.85 }} />
							:	<ExpandMore sx={{ color: NAVY_MUTED, fontSize: 22, opacity: 0.85 }} />}
						</ListItemButton>
						<Collapse in={sectionOpen} timeout="auto" unmountOnExit>
							<List component="div" disablePadding sx={{ pl: 0.5, pr: 0.5, pb: 1, pt: 0.25 }}>
								{section.items.map((sub) => {
									const active = pathname === sub.href;
									return (
										<Link key={sub.href} href={sub.href} style={{ textDecoration: 'none', color: 'inherit' }}>
											<ListItemButton
												sx={{
													position: 'relative',
													borderRadius: 1.75,
													py: 1,
													pl: 5.5,
													pr: 1.5,
													bgcolor: active ? 'rgba(255,255,255,0.08)' : 'transparent',
													'&::before':
														active ?
															{
																content: '""',
																position: 'absolute',
																left: 18,
																top: '50%',
																transform: 'translateY(-50%)',
																width: 6,
																height: 6,
																borderRadius: '50%',
																background: '#fff',
																boxShadow: '0 0 10px rgba(255,255,255,0.5)',
															}
														:	{},
													'&:hover': { bgcolor: active ? 'rgba(255,255,255,0.1)' : NAVY_HOVER },
												}}
											>
												<Typography
													variant="body2"
													sx={{
														fontSize: 13,
														fontWeight: active ? 600 : 450,
														letterSpacing: '-0.01em',
														color: active ? '#fff' : 'rgba(226,232,240,0.75)',
													}}
												>
													{sub.label}
												</Typography>
											</ListItemButton>
										</Link>
									);
								})}
							</List>
						</Collapse>
					</List>
				);
			})}
		</Box>
	);
};

export default AdminMenuList;

import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Stack, Typography, Box, List, ListItem, Button } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import Link from 'next/link';
import { Member } from '../../types/member/member';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { useQuery } from '@apollo/client';
import { GET_MEMBER } from '../../../apollo/user/query';
import { T } from '../../types/common';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import PeopleIcon from '@mui/icons-material/People';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';

interface MemberMenuProps {
	subscribeHandler: any;
	unsubscribeHandler: any;
}

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const NAVY_BORDER = 'rgba(30, 58, 95, 0.2)';

const iconSx = { width: 20, height: 20, flexShrink: 0 };

const getMemberImageSrc = (img?: string | null) => {
	if (!img) return '/img/profile/defaultUser.svg';
	if (typeof img !== 'string') return '/img/profile/defaultUser.svg';
	if (img.startsWith('http://') || img.startsWith('https://')) return img;
	if (img.startsWith('/img/')) return img;
	if (img.startsWith('img/')) return `/${img}`;
	if (img.startsWith('/')) return img;
	return `${NEXT_PUBLIC_API_URL}/${img}`;
};

interface MemberNavItemProps {
	href: { pathname: string; query: Record<string, string | string[] | undefined> };
	label: string;
	isActive: boolean;
	iconActive: React.ReactNode;
	iconInactive: React.ReactNode;
	count?: number | string;
}

const MemberNavLink = ({ href, label, isActive, iconActive, iconInactive, count }: MemberNavItemProps) => (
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
						flex: 1,
						minWidth: 0,
					}}
				>
					{label}
				</Typography>
				{count !== undefined && count !== null && (
					<Typography
						variant="caption"
						sx={{
							fontWeight: 700,
							fontSize: '12px',
							color: isActive ? 'rgba(255,255,255,0.92)' : NAVY,
							opacity: isActive ? 1 : 0.75,
							minWidth: 28,
							textAlign: 'right',
						}}
					>
						{count}
					</Typography>
				)}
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

const MemberMenu = (props: MemberMenuProps) => {
	const { subscribeHandler, unsubscribeHandler } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const categoryRaw: any = router.query?.category;
	const category: string = categoryRaw === 'properties' ? 'products' : categoryRaw ?? 'products';
	const [member, setMember] = useState<Member | null>(null);
	const { memberId } = router.query;

	const {
		data: getMemberData,
		refetch: getMemberRefetch,
	} = useQuery(GET_MEMBER, {
		fetchPolicy: 'cache-and-network',
		variables: { input: memberId },
		skip: !memberId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMember(data?.getMember);
		},
	});

	const memberRoleLabel = member?.memberType === 'AGENT' ? 'SHOP' : member?.memberType ?? '—';

	const queryBase = { ...router.query, memberId: memberId as string };

	if (device === 'mobile') {
		return <div>MEMBER MENU MOBILE</div>;
	}

	return (
		<Stack
			width="100%"
			sx={{
				p: 3,
				minHeight: 0,
			}}
		>
			<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
				<Box
					component="img"
					src={getMemberImageSrc(member?.memberImage)}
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
						{member?.memberNick ?? '—'}
					</Typography>
					<Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.25 }}>
						<PhoneInTalkOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
						<Typography variant="caption" color="text.secondary" sx={{ fontSize: '12px' }}>
							{member?.memberPhone ?? '—'}
						</Typography>
					</Stack>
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
				</Stack>
			</Stack>

			<Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
				{member?.meFollowed && member?.meFollowed[0]?.myFollowing ? (
					<>
						<Button
							variant="outlined"
							size="small"
							sx={{
								borderColor: NAVY,
								color: NAVY,
								textTransform: 'none',
								fontWeight: 600,
								borderRadius: 2,
								'&:hover': { borderColor: NAVY_HOVER, background: NAVY_LIGHT },
							}}
							onClick={() => unsubscribeHandler(member?._id, getMemberRefetch, memberId)}
						>
							Unfollow
						</Button>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
							Following
						</Typography>
					</>
				) : (
					<Button
						variant="contained"
						size="small"
						sx={{
							textTransform: 'none',
							fontWeight: 600,
							borderRadius: 2,
							background: NAVY,
							color: '#fff',
							'&:hover': { background: NAVY_HOVER },
						}}
						onClick={() => subscribeHandler(member?._id, getMemberRefetch, memberId)}
					>
						Follow
					</Button>
				)}
			</Stack>

			<Stack spacing={2.5} sx={{ flex: 1, minHeight: 0 }}>
				<Box>
					<SectionTitle>DETAILS</SectionTitle>
					<List dense disablePadding sx={{ width: '100%' }}>
						{member?.memberType === 'AGENT' && (
							<MemberNavLink
								href={{ pathname: '/member', query: { ...queryBase, category: 'products' } }}
								label="Products"
								isActive={category === 'products'}
								iconActive={<Inventory2OutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
								iconInactive={<Inventory2OutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
								count={member?.memberProducts}
							/>
						)}
						<MemberNavLink
							href={{ pathname: '/member', query: { ...queryBase, category: 'followers' } }}
							label="Followers"
							isActive={category === 'followers'}
							iconActive={<PeopleIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<PeopleOutlineIcon sx={{ ...iconSx, color: NAVY }} />}
							count={member?.memberFollowers}
						/>
						<MemberNavLink
							href={{ pathname: '/member', query: { ...queryBase, category: 'followings' } }}
							label="Followings"
							isActive={category === 'followings'}
							iconActive={<PeopleIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<PeopleOutlineIcon sx={{ ...iconSx, color: NAVY }} />}
							count={member?.memberFollowings}
						/>
					</List>
				</Box>

				<Box>
					<SectionTitle>COMMUNITY</SectionTitle>
					<List dense disablePadding sx={{ width: '100%' }}>
						<MemberNavLink
							href={{ pathname: '/member', query: { ...queryBase, category: 'articles' } }}
							label="Articles"
							isActive={category === 'articles'}
							iconActive={<ArticleOutlinedIcon sx={{ ...iconSx, color: '#fff' }} />}
							iconInactive={<ArticleOutlinedIcon sx={{ ...iconSx, color: NAVY }} />}
							count={member?.memberArticles}
						/>
					</List>
				</Box>
			</Stack>
		</Stack>
	);
};

export default MemberMenu;

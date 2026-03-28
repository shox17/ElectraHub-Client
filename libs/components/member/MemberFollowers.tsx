import React, { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Box, Button, Pagination, Stack, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { useRouter } from 'next/router';
import { FollowInquiry } from '../../types/follow/follow.input';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Follower } from '../../types/follow/follow';
import { NEXT_PUBLIC_API_URL } from '../../config';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { userVar } from '../../../apollo/store';
import { T } from '../../types/common';
import { GET_MEMBER, GET_MEMBER_FOLLOWERS } from '../../../apollo/user/query';
import CircularProgress from '@mui/material/CircularProgress';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const listMinHeight = 320;
const paginationBarHeight = 56;

interface MemberFollowsProps {
	initialInput?: FollowInquiry;
	subscribeHandler: (id: string, refetch: any, query: any) => Promise<void>;
	unsubscribeHandler: (id: string, refetch: any, query: any) => Promise<void>;
	redirectToMemberPageHandler: (memberId: string) => Promise<void>;
	likeMemberHandler: (id: string, refetch: any, query: any) => Promise<void>;
}

const MemberFollowers = (props: MemberFollowsProps) => {
	const { subscribeHandler, unsubscribeHandler, redirectToMemberPageHandler, likeMemberHandler } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const category: any = router.query?.category ?? 'followers';
	const targetMemberId = typeof router.query.memberId === 'string' ? router.query.memberId : '';
	const isOwnProfile = Boolean(user?._id && targetMemberId && user._id === targetMemberId);

	const {
		data: targetMemberData,
		loading: targetMemberLoading,
	} = useQuery(GET_MEMBER, {
		fetchPolicy: 'cache-and-network',
		variables: { input: targetMemberId },
		skip: !targetMemberId,
	});

	const titleText = 'Followers';
	const descriptionText = isOwnProfile
		? 'People who follow you. Visit their profile, follow back, or like them.'
		: 'People who follow this profile. Visit their profile, follow back, or like them.';

	const defaultInput: FollowInquiry = {
		page: 1,
		limit: 7,
		search: { followingId: '' },
	};
	const [followInquiry, setFollowInquiry] = useState<FollowInquiry>(props.initialInput ?? defaultInput);

	useEffect(() => {
		if (router.query.memberId) {
			setFollowInquiry((prev) => ({ ...prev, search: { ...prev.search, followingId: router.query.memberId as string } }));
		} else {
			setFollowInquiry((prev) => ({ ...prev, search: { ...prev.search, followingId: user?._id ?? '' } }));
		}
	}, [router.query.memberId, user?._id]);

	const {
		loading: getMemberFollowersLoading,
		data: getMemberFollowersData,
		refetch: getMemberFollowersRefetch,
	} = useQuery(GET_MEMBER_FOLLOWERS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: followInquiry },
		skip: !followInquiry?.search?.followingId,
		notifyOnNetworkStatusChange: true,
	});

	const memberFollowers = useMemo(() => getMemberFollowersData?.getMemberFollowers?.list ?? [], [getMemberFollowersData]);
	const meta = getMemberFollowersData?.getMemberFollowers?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		return Array.isArray(meta) ? meta[0]?.total ?? 0 : (meta as { total?: number })?.total ?? 0;
	}, [meta]);

	const totalPages = Math.max(1, Math.ceil(total / (followInquiry.limit || 7)));

	const paginationHandler = (event: ChangeEvent<unknown>, value: number) => {
		setFollowInquiry((prev) => ({ ...prev, page: value }));
	};

	const handleSubscribe = (memberId: string) => {
		subscribeHandler(memberId, getMemberFollowersRefetch, followInquiry);
	};
	const handleUnsubscribe = (memberId: string) => {
		unsubscribeHandler(memberId, getMemberFollowersRefetch, followInquiry);
	};
	const handleLike = (memberId: string) => {
		likeMemberHandler(memberId, getMemberFollowersRefetch, followInquiry);
	};

	if (device === 'mobile') {
		return (
			<Box sx={{ p: 2 }}>
				<Typography
					variant="h5"
					fontWeight={700}
					sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
				>
					{titleText}
				</Typography>
				<Typography variant="body2" color="text.secondary">Mobile view coming soon.</Typography>
			</Box>
		);
	}

	return (
		<Box
			sx={{
				p: 4,
				maxWidth: 900,
				width: '100%',
				alignSelf: 'flex-start',
			}}
		>
			<Box mb={3}>
				<Typography
					variant="h5"
					fontWeight={700}
					sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
				>
					{titleText}
				</Typography>
				<Typography variant="body2" color="text.secondary" mt={0.5}>
					{descriptionText}
				</Typography>
			</Box>

			<Box sx={{ minHeight: memberFollowers.length ? 0 : listMinHeight }}>
				{getMemberFollowersLoading && !memberFollowers.length ? (
					<Box
						sx={{
							py: 8,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							flexDirection: 'column',
							gap: 2,
						}}
					>
						<CircularProgress size={32} sx={{ color: NAVY }} />
						<Typography variant="body2" color="text.secondary">Loading followers…</Typography>
					</Box>
				) : !memberFollowers.length ? (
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
						<PeopleIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
						<Typography variant="body1" color="text.secondary">
							No followers yet
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							{isOwnProfile ? 'Share your profile to get more followers.' : 'This profile has no followers yet.'}
						</Typography>
					</Box>
				) : (
					<Stack gap={2}>
						{memberFollowers.map((follower: Follower) => {
							const imagePath = follower?.followerData?.memberImage
								? `${NEXT_PUBLIC_API_URL}/${follower.followerData.memberImage}`
								: '/img/profile/defaultUser.svg';
							const isFollowing = follower.meFollowed?.[0]?.myFollowing === true;
							const isLiked = follower?.meLiked?.[0]?.myFavorite === true;
							const memberId = follower?.followerData?._id;
							const isCurrentUser = user?._id === follower?.followerId;

							return (
								<Box
									key={follower._id}
									sx={{
										display: 'flex',
										flexDirection: 'row',
										alignItems: 'center',
										gap: 2,
										p: 2,
										pl: 2.5,
										borderRadius: 2,
										border: '1px solid rgba(30, 58, 95, 0.12)',
										bgcolor: '#fff',
										boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
										position: 'relative',
										overflow: 'hidden',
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
										onClick={() => memberId && redirectToMemberPageHandler(memberId)}
										sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0, cursor: 'pointer' }}
									>
										<Box
											component="img"
											src={imagePath}
											alt={follower?.followerData?.memberNick ?? ''}
											sx={{
												width: 56,
												height: 56,
												borderRadius: '50%',
												objectFit: 'cover',
												flexShrink: 0,
												border: '2px solid rgba(30, 58, 95, 0.1)',
											}}
										/>
										<Box>
											<Typography variant="subtitle1" fontWeight={600} sx={{ color: NAVY }}>
												{follower?.followerData?.memberNick ?? '—'}
											</Typography>
											<Box mt={0.5} display="flex" alignItems="center" gap={2} flexWrap="wrap">
												<Typography variant="caption" color="text.secondary">
													{follower?.followerData?.memberFollowers ?? 0} followers
												</Typography>
												<Typography variant="caption" color="text.secondary">
													{follower?.followerData?.memberFollowings ?? 0} following
												</Typography>
												<Box
													component="span"
													onClick={(e: React.MouseEvent<HTMLSpanElement>) => {
														e.stopPropagation();
														if (memberId) handleLike(memberId);
													}}
													sx={{
														display: 'inline-flex',
														alignItems: 'center',
														gap: 0.25,
														cursor: 'pointer',
														color: isLiked ? '#e11d48' : 'text.secondary',
													}}
												>
													{isLiked ? (
														<FavoriteIcon sx={{ fontSize: 18 }} />
													) : (
														<FavoriteBorderIcon sx={{ fontSize: 18 }} />
													)}
													<Typography variant="caption">{follower?.followerData?.memberLikes ?? 0}</Typography>
												</Box>
											</Box>
										</Box>
									</Box>
									{!isCurrentUser && memberId && (
										<Box sx={{ flexShrink: 0 }}>
											{isFollowing ? (
												<Button
													size="small"
													variant="outlined"
													onClick={() => handleUnsubscribe(memberId)}
													sx={{
														borderColor: NAVY,
														color: NAVY,
														'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
													}}
												>
													Unfollow
												</Button>
											) : (
												<Button
													size="small"
													variant="contained"
													onClick={() => handleSubscribe(memberId)}
													startIcon={<PersonAddIcon sx={{ fontSize: 18 }} />}
													sx={{
														bgcolor: NAVY,
														color: '#fff',
														'&:hover': { bgcolor: NAVY_HOVER },
													}}
												>
													Follow
												</Button>
											)}
										</Box>
									)}
								</Box>
							);
						})}
					</Stack>
				)}
			</Box>

			<Box
				sx={{
					mt: 2,
					minHeight: paginationBarHeight,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexWrap: 'wrap',
				}}
			>
				{total > 0 && totalPages >= 1 && (
					<Pagination
						count={totalPages}
						page={followInquiry.page ?? 1}
						onChange={paginationHandler}
						size="medium"
						sx={{
							'& .MuiPaginationItem-root': {
								fontSize: '1rem',
								minWidth: 36,
								height: 36,
								'&:hover': { bgcolor: NAVY_LIGHT, color: NAVY },
							},
							'& .MuiPaginationItem-root.Mui-selected': {
								bgcolor: NAVY,
								color: '#fff',
								'&:hover': { bgcolor: NAVY_HOVER },
							},
						}}
					/>
				)}
			</Box>
		</Box>
	);
};

MemberFollowers.defaultProps = {
	initialInput: {
		page: 1,
		limit: 7,
		search: { followingId: '' },
	},
};

export default MemberFollowers;

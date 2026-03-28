import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import withAdminLayout from '../../libs/components/layout/LayoutAdmin';
import { Box, Card, CardActionArea, Chip, Divider, Skeleton, Stack, Typography } from '@mui/material';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import {
	GET_ALL_MEMBERS_BY_ADMIN,
	GET_ALL_PRODUCTS_BY_ADMIN,
	GET_ALL_BOARD_ARTICLES_BY_ADMIN,
	ADMIN_GET_NOTICES,
	GET_ALL_ORDERS_BY_ADMIN,
} from '../../apollo/admin/query';
import { formatterStr } from '../../libs/utils';
import { ADMIN_BORDER, ADMIN_NAVY } from '../../libs/components/admin/adminStyles';

/** Navy hierarchy — all copy stays on-brand (no slate/black). */
const NAVY_SOFT = 'rgba(30, 58, 95, 0.82)';
const NAVY_MUTED = 'rgba(30, 58, 95, 0.68)';
const NAVY_FAINT = 'rgba(30, 58, 95, 0.45)';

/** Fetch a small slice for totals + “latest” preview (newest first). */
const DASHBOARD_INPUT = { page: 1, limit: 5, sort: 'createdAt', direction: 'DESC' as const, search: {} };

function formatShortDate(iso: string | Date | undefined | null): string {
	if (iso == null) return '—';
	const d = typeof iso === 'string' ? new Date(iso) : iso;
	if (Number.isNaN(d.getTime())) return '—';
	return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatWon(n: number | undefined | null): string {
	if (n == null || Number.isNaN(n)) return '—';
	return `₩${Number(n).toLocaleString()}`;
}

type DashboardCardConfig = {
	title: string;
	href: string;
	icon: React.ReactNode;
	/** Short purpose line under the title */
	tagline: string;
	queryResult: {
		loading: boolean;
		total: number;
		/** e.g. “Latest signup” headline */
		previewTitle?: string;
		/** Supporting line (date, status, etc.) */
		previewDetail?: string;
		/** Optional small badge (e.g. order status) */
		previewChip?: string;
	};
};

const AdminDashboard: NextPage = () => {
	const { loading: mLoading, data: mData } = useQuery(GET_ALL_MEMBERS_BY_ADMIN, {
		variables: { input: DASHBOARD_INPUT },
		fetchPolicy: 'cache-and-network',
	});
	const { loading: pLoading, data: pData } = useQuery(GET_ALL_PRODUCTS_BY_ADMIN, {
		variables: { input: DASHBOARD_INPUT },
		fetchPolicy: 'cache-and-network',
	});
	const { loading: oLoading, data: oData } = useQuery(GET_ALL_ORDERS_BY_ADMIN, {
		variables: { input: DASHBOARD_INPUT },
		fetchPolicy: 'cache-and-network',
	});
	const { loading: nLoading, data: nData } = useQuery(ADMIN_GET_NOTICES, {
		variables: { input: DASHBOARD_INPUT },
		fetchPolicy: 'cache-and-network',
	});
	const { loading: aLoading, data: aData } = useQuery(GET_ALL_BOARD_ARTICLES_BY_ADMIN, {
		variables: { input: DASHBOARD_INPUT },
		fetchPolicy: 'cache-and-network',
	});

	const cards: DashboardCardConfig[] = useMemo(() => {
		const m = mData?.getAllMembersByAdmin?.list?.[0];
		const p = pData?.getAllProductsByAdmin?.list?.[0];
		const o = oData?.getAllOrdersByAdmin?.list?.[0];
		const n = nData?.adminGetNotices?.list?.[0];
		const a = aData?.getAllBoardArticlesByAdmin?.list?.[0];

		return [
			{
				title: 'Users',
				href: '/_admin/users',
				icon: <PeopleOutlineIcon sx={{ fontSize: 44, color: ADMIN_NAVY }} />,
				tagline: 'Member accounts, roles, and storefront profiles.',
				queryResult: {
					loading: mLoading,
					total: mData?.getAllMembersByAdmin?.metaCounter?.[0]?.total ?? 0,
					previewTitle: m ? (m.memberNick || m.memberFullName || 'Member').trim() || 'Member' : undefined,
					previewDetail: m ? `Joined ${formatShortDate(m.createdAt)}` : 'No members yet — invite your first user.',
				},
			},
			{
				title: 'Products',
				href: '/_admin/properties',
				icon: <Inventory2OutlinedIcon sx={{ fontSize: 44, color: ADMIN_NAVY }} />,
				tagline: 'Catalog, pricing, stock, and listing status.',
				queryResult: {
					loading: pLoading,
					total: pData?.getAllProductsByAdmin?.metaCounter?.[0]?.total ?? 0,
					previewTitle: p?.productTitle,
					previewDetail: p ? `Updated ${formatShortDate(p.updatedAt)} · ${p.productStatus ?? '—'}` : 'No products listed yet.',
				},
			},
			{
				title: 'Orders',
				href: '/_admin/orders',
				icon: <ReceiptLongOutlinedIcon sx={{ fontSize: 44, color: ADMIN_NAVY }} />,
				tagline: 'Checkout pipeline, payments, and fulfillment.',
				queryResult: {
					loading: oLoading,
					total: oData?.getAllOrdersByAdmin?.metaCounter?.[0]?.total ?? 0,
					previewTitle: o ? `Order ${o.orderCode}` : undefined,
					previewDetail: o
						? `${formatShortDate(o.createdAt)} · ${formatWon(o.orderTotal)}`
						: 'No orders placed yet.',
					previewChip: o?.orderStatus,
				},
			},
			{
				title: 'Notices',
				href: '/_admin/cs/notice',
				icon: <CampaignOutlinedIcon sx={{ fontSize: 44, color: ADMIN_NAVY }} />,
				tagline: 'Customer-facing announcements and policy updates.',
				queryResult: {
					loading: nLoading,
					total: nData?.adminGetNotices?.metaCounter?.[0]?.total ?? 0,
					previewTitle: n?.noticeTitle,
					previewDetail: n ? `${n.noticeStatus ?? '—'} · ${formatShortDate(n.updatedAt)}` : 'No notices published.',
				},
			},
			{
				title: 'Articles',
				href: '/_admin/community',
				icon: <ArticleOutlinedIcon sx={{ fontSize: 44, color: ADMIN_NAVY }} />,
				tagline: 'Community posts, guides, and editorial content.',
				queryResult: {
					loading: aLoading,
					total: aData?.getAllBoardArticlesByAdmin?.metaCounter?.[0]?.total ?? 0,
					previewTitle: a?.articleTitle,
					previewDetail: a ? `${a.articleStatus ?? '—'} · ${formatShortDate(a.updatedAt)}` : 'No articles yet.',
				},
			},
		];
	}, [mLoading, mData, pLoading, pData, oLoading, oData, nLoading, nData, aLoading, aData]);

	return (
		<Box
			className="content"
			sx={{
				maxWidth: 1120,
				mx: 'auto',
				width: '100%',
				color: ADMIN_NAVY,
				/* Breathing room inside the main column (layout already adds outer px) */
				px: { xs: 0, sm: 0.5 },
				pt: { xs: 2.5, sm: 3.5 },
				pb: { xs: 3, sm: 5 },
			}}
		>
			<Stack spacing={{ xs: 1.5, sm: 2 }} sx={{ mb: { xs: 5, sm: 6 }, maxWidth: 800 }}>
				<Typography
					component="h1"
					sx={{
						fontWeight: 800,
						color: ADMIN_NAVY,
						letterSpacing: '-0.03em',
						fontSize: { xs: '1.85rem', sm: '2.35rem' },
						lineHeight: 1.15,
					}}
				>
					Dashboard
				</Typography>
				<Typography
					sx={{
						color: NAVY_SOFT,
						fontSize: { xs: '1.05rem', sm: '1.125rem' },
						lineHeight: 1.6,
						maxWidth: 720,
					}}
				>
					At-a-glance totals and the latest activity across users, catalog, orders, notices, and community.
				</Typography>
			</Stack>

			<Stack spacing={{ xs: 3, sm: 3.5 }}>
				{cards.map((card) => (
					<Card
						key={card.href}
						elevation={0}
						sx={{
							borderRadius: 3,
							border: `1px solid ${ADMIN_BORDER}`,
							boxShadow: '0 4px 24px rgba(15, 23, 42, 0.06)',
							overflow: 'hidden',
							borderLeft: `5px solid ${ADMIN_NAVY}`,
							bgcolor: '#fff',
							color: ADMIN_NAVY,
							transition: 'box-shadow 0.2s ease, transform 0.2s ease',
							'&:hover': {
								boxShadow: '0 8px 32px rgba(30, 58, 95, 0.12)',
							},
						}}
					>
						<CardActionArea
							component={Link}
							href={card.href}
							sx={{
								alignItems: 'stretch',
								py: { xs: 3.25, sm: 4 },
								px: { xs: 3, sm: 4.5 },
								color: 'inherit',
								textDecoration: 'none',
							}}
						>
							<Stack
								direction={{ xs: 'column', sm: 'row' }}
								alignItems={{ xs: 'flex-start', sm: 'center' }}
								spacing={{ xs: 3, sm: 3.5 }}
							>
								<Box
									sx={{
										width: { xs: 72, sm: 80 },
										height: { xs: 72, sm: 80 },
										borderRadius: 2.5,
										bgcolor: 'rgba(30, 58, 95, 0.09)',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										flexShrink: 0,
									}}
								>
									{card.icon}
								</Box>

								<Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
									<Stack
										direction="row"
										alignItems="flex-start"
										justifyContent="space-between"
										spacing={2}
										sx={{ mb: { xs: 2.25, sm: 2.5 } }}
									>
										<Box sx={{ pr: 1 }}>
											<Typography
												sx={{
													fontSize: { xs: '1.2rem', sm: '1.35rem' },
													fontWeight: 800,
													color: ADMIN_NAVY,
													letterSpacing: '-0.02em',
													lineHeight: 1.2,
												}}
											>
												{card.title}
											</Typography>
											<Typography
												sx={{
													mt: 1,
													fontSize: { xs: '0.9rem', sm: '0.95rem' },
													color: NAVY_SOFT,
													lineHeight: 1.55,
													maxWidth: 580,
												}}
											>
												{card.tagline}
											</Typography>
										</Box>
										<ArrowForwardIosIcon
											sx={{ fontSize: 18, color: NAVY_FAINT, mt: 0.75, flexShrink: 0 }}
										/>
									</Stack>

									<Stack
										direction={{ xs: 'column', sm: 'row' }}
										spacing={{ xs: 2.75, sm: 5 }}
										alignItems={{ sm: 'flex-start' }}
										sx={{ pt: { xs: 0.5, sm: 0 } }}
									>
										<Box>
											<Typography
												variant="overline"
												sx={{
													display: 'block',
													color: NAVY_MUTED,
													fontWeight: 700,
													letterSpacing: '0.12em',
													fontSize: '0.7rem',
													mb: 0.75,
												}}
											>
												Total records
											</Typography>
											{card.queryResult.loading ?
												<Skeleton
													variant="rounded"
													width={140}
													height={52}
													sx={{ borderRadius: 1, bgcolor: 'rgba(30, 58, 95, 0.12)' }}
												/>
											:	<Typography
													sx={{
														fontWeight: 800,
														color: ADMIN_NAVY,
														lineHeight: 1,
														fontSize: { xs: '2.5rem', sm: '3rem' },
														letterSpacing: '-0.03em',
													}}
												>
													{formatterStr(card.queryResult.total)}
												</Typography>
											}
										</Box>

										<Divider
											orientation="vertical"
											flexItem
											sx={{
												display: { xs: 'none', sm: 'block' },
												borderColor: ADMIN_BORDER,
												alignSelf: 'stretch',
												my: 0.5,
												mx: 0.5,
											}}
										/>
										<Divider sx={{ display: { xs: 'block', sm: 'none' }, borderColor: ADMIN_BORDER, my: 0.25 }} />

										<Box sx={{ flex: 1, minWidth: 0 }}>
											<Typography
												variant="overline"
												sx={{
													display: 'block',
													color: NAVY_MUTED,
													fontWeight: 700,
													letterSpacing: '0.12em',
													fontSize: '0.7rem',
													mb: 1,
												}}
											>
												Latest activity
											</Typography>
											{card.queryResult.loading ?
												<>
													<Skeleton width="75%" height={22} sx={{ mb: 0.75, bgcolor: 'rgba(30, 58, 95, 0.1)' }} />
													<Skeleton width="55%" height={18} sx={{ bgcolor: 'rgba(30, 58, 95, 0.08)' }} />
												</>
											:	<>
													<Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" sx={{ mb: 0.75, gap: 0.75 }}>
														<Typography
															sx={{
																fontWeight: 700,
																fontSize: { xs: '1rem', sm: '1.05rem' },
																color: ADMIN_NAVY,
																overflow: 'hidden',
																textOverflow: 'ellipsis',
																display: '-webkit-box',
																WebkitLineClamp: 2,
																WebkitBoxOrient: 'vertical',
															}}
														>
															{card.queryResult.previewTitle ?? '—'}
														</Typography>
														{card.queryResult.previewChip ?
															<Chip
																label={card.queryResult.previewChip}
																size="small"
																sx={{
																	height: 26,
																	fontWeight: 700,
																	fontSize: '0.7rem',
																	bgcolor: 'rgba(30, 58, 95, 0.1)',
																	color: ADMIN_NAVY,
																	border: 'none',
																	'& .MuiChip-label': { color: ADMIN_NAVY, px: 1 },
																}}
															/>
														:	null}
													</Stack>
													<Typography sx={{ fontSize: '0.95rem', color: NAVY_SOFT, lineHeight: 1.45 }}>
														{card.queryResult.previewDetail}
													</Typography>
												</>
											}
										</Box>
									</Stack>
								</Box>
							</Stack>
						</CardActionArea>
					</Card>
				))}
			</Stack>
		</Box>
	);
};

export default withAdminLayout(AdminDashboard);

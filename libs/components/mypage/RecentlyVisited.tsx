import React, { useMemo, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Box, Button, Pagination, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { Product } from '../../types/product/product';
import { T } from '../../types/common';
import { useQuery } from '@apollo/client';
import { GET_VISITED } from '../../../apollo/user/query';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';
import { ProductStatus } from '../../enums/product.enum';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CircularProgress from '@mui/material/CircularProgress';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const pageSize = 4;
const listMinHeight = 420;
const paginationBarHeight = 56;

const RecentlyVisited: NextPage = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const [searchVisited, setSearchVisited] = useState<T>({ page: 1, limit: pageSize });

	const {
		loading: getVisitedLoading,
		data: getVisitedData,
	} = useQuery(GET_VISITED, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchVisited },
		notifyOnNetworkStatusChange: true,
	});

	const recentlyVisited = useMemo(() => getVisitedData?.getVisited?.list ?? [], [getVisitedData]);
	const meta = getVisitedData?.getVisited?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		return Array.isArray(meta) ? meta[0]?.total ?? 0 : (meta as { total?: number })?.total ?? 0;
	}, [meta]);

	const totalPages = Math.max(1, Math.ceil(total / pageSize));

	const paginationHandler = (_e: T, value: number) => {
		setSearchVisited((prev) => ({ ...prev, page: value }));
	};

	if (device === 'mobile') {
		return (
			<Box sx={{ p: 2 }}>
				<Typography variant="h6" sx={{ color: NAVY }}>Recently Visited</Typography>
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
					Recently Visited
				</Typography>
				<Typography variant="body2" color="text.secondary" mt={0.5}>
					Products you’ve viewed lately. Click to open the product page.
				</Typography>
			</Box>

			<Box sx={{ minHeight: listMinHeight }}>
				{getVisitedLoading && !recentlyVisited.length ? (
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
						<Typography variant="body2" color="text.secondary">Loading recently visited…</Typography>
					</Box>
				) : !recentlyVisited.length ? (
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
						<ScheduleIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
						<Typography variant="body1" color="text.secondary">
							No recently visited products
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							Browse products and they’ll show up here.
						</Typography>
					</Box>
				) : (
					<Stack gap={2}>
						{recentlyVisited.map((product: Product) => {
							const imageUrl = product?.productImages?.[0]
								? `${NEXT_PUBLIC_API_URL}/${product.productImages[0]}`
								: '';
							const isActive = product?.productStatus === ProductStatus.ACTIVE;

							return (
								<Box
									key={product._id}
									sx={{
										display: 'flex',
										flexDirection: 'row',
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
									<Link href={{ pathname: '/product/detail', query: { id: product._id } }} style={{ textDecoration: 'none' }}>
										<Box
											component="img"
											src={imageUrl || '/img/banner/header1.png'}
											alt={product.productTitle}
											sx={{
											width: 96,
											height: 96,
												borderRadius: 1.5,
												objectFit: 'cover',
												flexShrink: 0,
												border: '1px solid rgba(30, 58, 95, 0.1)',
												cursor: 'pointer',
											}}
										/>
									</Link>
									<Box flex={1} minWidth={0}>
										<Link href={{ pathname: '/product/detail', query: { id: product._id } }} style={{ textDecoration: 'none' }}>
											<Typography
												variant="subtitle1"
												fontWeight={600}
												sx={{ color: NAVY, '&:hover': { color: NAVY_HOVER } }}
											>
												{product.productTitle}
											</Typography>
										</Link>
										<Box mt={0.5} display="flex" alignItems="center" gap={1} flexWrap="wrap">
											<Typography variant="body2" fontWeight={600} sx={{ color: NAVY }}>
												₩ {formatterStr(product?.productPrice)}
											</Typography>
											{product?.storeAddress && (
												<Box display="flex" alignItems="center" gap={0.25}>
													<LocationOnIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
													<Typography variant="caption" color="text.secondary">
														{[product.storeAddress, product.storeCity].filter(Boolean).join(', ')}
													</Typography>
												</Box>
											)}
										</Box>
										<Box mt={1} display="flex" alignItems="center" gap={2} flexWrap="wrap">
											<Typography
												variant="caption"
												sx={{
													px: 1,
													py: 0.25,
													borderRadius: 1,
													bgcolor: isActive ? NAVY_LIGHT : 'action.hover',
													color: isActive ? NAVY : 'text.secondary',
													fontWeight: 500,
												}}
											>
												{isActive ? 'Available' : product?.productStatus ?? '—'}
											</Typography>
											<Box display="flex" alignItems="center" gap={0.5}>
												<RemoveRedEyeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
												<Typography variant="caption" color="text.secondary">
													{product?.productViews ?? 0} views
												</Typography>
											</Box>
										</Box>
										<Box mt={1.5}>
											<Button
												size="small"
												variant="contained"
												onClick={() => router.push({ pathname: '/product/detail', query: { id: product._id } })}
												sx={{
													bgcolor: NAVY,
													color: '#fff',
													'&:hover': { bgcolor: NAVY_HOVER },
												}}
											>
												View product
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
					minHeight: paginationBarHeight,
					mt: 2,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexWrap: 'wrap',
				}}
			>
				{total > 0 && totalPages >= 1 && (
					<Pagination
						count={totalPages}
						page={searchVisited.page ?? 1}
						onChange={(_, value) => paginationHandler(null as any, value)}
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

export default RecentlyVisited;

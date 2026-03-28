import React, { useMemo, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Box, Button, Pagination, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { Product } from '../../types/product/product';
import { T } from '../../types/common';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { LIKE_TARGET_PRODUCT } from '../../../apollo/user/mutation';
import { GET_FAVORITES } from '../../../apollo/user/query';
import { Messages, NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { ProductStatus } from '../../enums/product.enum';
import FavoriteIcon from '@mui/icons-material/Favorite';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CircularProgress from '@mui/material/CircularProgress';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const pageSize = 4;
const listMinHeight = 420;
const paginationBarHeight = 56;

const MyFavorites: NextPage = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [searchFavorites, setSearchFavorites] = useState<T>({ page: 1, limit: pageSize });

	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	const {
		loading: getFavoritesLoading,
		data: getFavoritesData,
		refetch: getFavoritesRefetch,
	} = useQuery(GET_FAVORITES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFavorites },
		notifyOnNetworkStatusChange: true,
	});

	const myFavorites = useMemo(() => getFavoritesData?.getFavorites?.list ?? [], [getFavoritesData]);
	const meta = getFavoritesData?.getFavorites?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		return Array.isArray(meta) ? meta[0]?.total ?? 0 : (meta as { total?: number })?.total ?? 0;
	}, [meta]);

	const totalPages = Math.max(1, Math.ceil(total / pageSize));

	const paginationHandler = (_e: T, value: number) => {
		setSearchFavorites((prev) => ({ ...prev, page: value }));
	};

	const removeFromFavorites = async (productId: string) => {
		try {
			if (!productId || !user?._id) throw new Error(Messages.error2);
			await likeTargetProduct({ variables: { input: productId } });
			await getFavoritesRefetch({ input: searchFavorites });
			await sweetTopSmallSuccessAlert('Removed from favorites', 800);
		} catch (err: any) {
			sweetMixinErrorAlert(err?.message || 'Failed to remove').then();
		}
	};

	if (device === 'mobile') {
		return (
			<Box sx={{ p: 2 }}>
				<Typography variant="h6" sx={{ color: NAVY }}>My Favorites</Typography>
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
					My Favorites
				</Typography>
				<Typography variant="body2" color="text.secondary" mt={0.5}>
					Products you’ve saved. Click to view or remove from favorites.
				</Typography>
			</Box>

			<Box sx={{ minHeight: listMinHeight }}>
				{getFavoritesLoading && !myFavorites.length ? (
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
						<Typography variant="body2" color="text.secondary">Loading favorites…</Typography>
					</Box>
				) : !myFavorites.length ? (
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
						<FavoriteIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
						<Typography variant="body1" color="text.secondary">
							No favorites yet
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							Like products on the site to see them here.
						</Typography>
					</Box>
				) : (
					<Stack gap={2}>
						{myFavorites.map((product: Product) => {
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
										<Box mt={1.5} display="flex" flexWrap="wrap" gap={1}>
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
											<Button
												size="small"
												variant="outlined"
												onClick={() => removeFromFavorites(product._id)}
												startIcon={<FavoriteIcon sx={{ fontSize: 18 }} />}
												sx={{
													borderColor: NAVY,
													color: NAVY,
													'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
												}}
											>
												Remove from favorites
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
						page={searchFavorites.page ?? 1}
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

export default MyFavorites;

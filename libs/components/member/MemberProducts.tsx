import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { Box, Pagination, Stack, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import { T } from '../../types/common';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';
import Moment from 'react-moment';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import CircularProgress from '@mui/material/CircularProgress';
import { ProductStatus } from '../../enums/product.enum';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const pageSize = 6;
const listMinHeight = 400;
const paginationBarHeight = 56;

const MemberProducts: NextPage = ({ initialInput }: any) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const { memberId } = router.query;
	const [searchFilter, setSearchFilter] = useState<ProductsInquiry>({ ...initialInput });

	const {
		loading: getProductsLoading,
		data: getProductsData,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
		skip: !searchFilter?.search?.memberId,
		notifyOnNetworkStatusChange: true,
	});

	const agentProducts = useMemo(() => getProductsData?.getProducts?.list ?? [], [getProductsData]);
	const meta = getProductsData?.getProducts?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		return Array.isArray(meta) ? meta[0]?.total ?? 0 : (meta as { total?: number })?.total ?? 0;
	}, [meta]);

	const totalPages = Math.max(1, Math.ceil(total / pageSize));

	useEffect(() => {
		getProductsRefetch().then();
	}, [searchFilter]);

	useEffect(() => {
		if (memberId) {
			setSearchFilter({
				...initialInput,
				page: 1,
				limit: pageSize,
				search: { ...initialInput.search, memberId: memberId as string },
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps -- reset listing when viewed member changes
	}, [memberId]);

	const paginationHandler = useCallback((_e: unknown, value: number) => {
		setSearchFilter((prev) => ({ ...prev, page: value }));
	}, []);

	if (device === 'mobile') {
		return <div>MEMBER PRODUCTS MOBILE</div>;
	}

	return (
		<Box
			id="member-products-page"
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
					Products
				</Typography>
				<Typography variant="body2" color="text.secondary" mt={0.5}>
					Listings from this member. Open a product to see full details.
				</Typography>
			</Box>

			<Box sx={{ minHeight: agentProducts.length ? 0 : listMinHeight }}>
				{getProductsLoading && !agentProducts.length ? (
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
						<Typography variant="body2" color="text.secondary">
							Loading products…
						</Typography>
					</Box>
				) : !agentProducts.length ? (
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
						<Typography variant="body1" color="text.secondary">
							No products found
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							This member has not listed any products yet.
						</Typography>
					</Box>
				) : (
					<Stack gap={2}>
						{agentProducts.map((product: Product) => {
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
									<Box
										component="img"
										src={imageUrl || '/img/banner/header1.png'}
										alt={product.productTitle}
										onClick={() => router.push({ pathname: '/product/detail', query: { id: product._id } })}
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
									<Box flex={1} minWidth={0}>
										<Typography
											variant="subtitle1"
											fontWeight={600}
											sx={{
												color: NAVY,
												cursor: 'pointer',
												'&:hover': { color: NAVY_HOVER },
											}}
											onClick={() => router.push({ pathname: '/product/detail', query: { id: product._id } })}
										>
											{product.productTitle}
										</Typography>
										{product.storeAddress ? (
											<Typography variant="caption" color="text.secondary" display="block" mt={0.25} noWrap>
												{product.storeAddress}
											</Typography>
										) : null}
										<Box mt={0.5} display="flex" alignItems="center" gap={1} flexWrap="wrap">
											<Typography variant="body2" fontWeight={600} sx={{ color: NAVY }}>
												₩{formatterStr(product?.productPrice)}
											</Typography>
											<Typography variant="caption" color="text.secondary">
												<Moment format="DD MMM YYYY">{product.createdAt}</Moment>
											</Typography>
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
												{product?.productStatus ?? '—'}
											</Typography>
											<Box display="flex" alignItems="center" gap={0.5}>
												<RemoveRedEyeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
												<Typography variant="caption" color="text.secondary">
													{product?.productViews ?? 0} views
												</Typography>
											</Box>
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
				{agentProducts.length > 0 && totalPages >= 1 && (
					<Pagination
						count={totalPages}
						page={searchFilter.page ?? 1}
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

MemberProducts.defaultProps = {
	initialInput: {
		page: 1,
		limit: 6,
		sort: 'createdAt',
		search: {
			memberId: '',
		},
	},
};

export default MemberProducts;

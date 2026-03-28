import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { Box, Button, Chip, Pagination, Stack, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Product } from '../../types/product/product';
import { ShopProductsInquiry } from '../../types/product/product.input';
import { ProductStatus } from '../../enums/product.enum';
import { userVar } from '../../../apollo/store';
import { useRouter } from 'next/router';
import { UPDATE_MY_PRODUCT } from '../../../apollo/user/mutation';
import { GET_SHOP_PROPERTIES } from '../../../apollo/user/query';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';
import { sweetConfirmAlert, sweetErrorHandling } from '../../sweetAlert';
import Moment from 'react-moment';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import CircularProgress from '@mui/material/CircularProgress';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const pageSize = 6;
const listMinHeight = 400;
const paginationBarHeight = 56;

const defaultInput: ShopProductsInquiry = {
	page: 1,
	limit: pageSize,
	sort: 'createdAt',
	search: { productStatus: ProductStatus.ACTIVE },
};

const MyProducts: NextPage = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [searchFilter, setSearchFilter] = useState<ShopProductsInquiry>(defaultInput);
	const statusQuery =
		typeof router.query.status === 'string'
			? router.query.status.toUpperCase()
			: Array.isArray(router.query.status)
				? String(router.query.status[0] ?? '').toUpperCase()
				: '';

	const [updateMyProduct] = useMutation(UPDATE_MY_PRODUCT);

	const {
		loading: getProductsLoading,
		data: getProductsData,
		refetch: getProductsRefetch,
	} = useQuery(GET_SHOP_PROPERTIES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
		skip: user?.memberType !== 'AGENT',
		notifyOnNetworkStatusChange: true,
	});

	const products = useMemo(() => getProductsData?.getMyProducts?.list ?? [], [getProductsData]);
	const meta = getProductsData?.getMyProducts?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		return Array.isArray(meta) ? meta[0]?.total ?? 0 : (meta as { total?: number })?.total ?? 0;
	}, [meta]);

	const totalPages = Math.max(1, Math.ceil(total / pageSize));

	useEffect(() => {
		if (user?.memberType !== 'AGENT') {
			router.replace('/mypage?category=myProfile');
		}
	}, [user?.memberType, router]);

	useEffect(() => {
		if (!statusQuery) return;
		if (
			statusQuery !== ProductStatus.PENDING &&
			statusQuery !== ProductStatus.ACTIVE &&
			statusQuery !== ProductStatus.OUT_OF_STOCK
		) {
			return;
		}

		setSearchFilter((prev) => ({
			...prev,
			page: 1,
			search: { productStatus: statusQuery },
		}));
	}, [statusQuery]);

	const paginationHandler = useCallback(
		(_e: unknown, value: number) => {
			setSearchFilter((prev) => ({ ...prev, page: value }));
		},
		[],
	);

	const setStatusFilter = useCallback((productStatus: ProductStatus) => {
		setSearchFilter((prev) => ({
			...prev,
			page: 1,
			search: { productStatus },
		}));
	}, []);

	const deleteProductHandler = useCallback(
		async (id: string) => {
			try {
				if (!(await sweetConfirmAlert('Are you sure you want to delete this product?'))) return;
				await updateMyProduct({
					variables: {
						input: { _id: id, productStatus: ProductStatus.DELETE },
					},
				});
				await getProductsRefetch({ input: searchFilter });
			} catch (err: any) {
				await sweetErrorHandling(err);
			}
		},
		[updateMyProduct, getProductsRefetch, searchFilter],
	);

	const updateProductHandler = useCallback(
		async (status: ProductStatus, id: string) => {
			try {
				if (!(await sweetConfirmAlert(`Change status to ${status}?`))) return;
				await updateMyProduct({
					variables: {
						input: { _id: id, productStatus: status },
					},
				});
				await getProductsRefetch({ input: searchFilter });
			} catch (err: any) {
				await sweetErrorHandling(err);
			}
		},
		[updateMyProduct, getProductsRefetch, searchFilter],
	);

	if (user?.memberType !== 'AGENT') {
		return (
			<Box sx={{ p: 4, maxWidth: 900 }}>
				<Typography variant="h6" sx={{ color: NAVY }}>My Products</Typography>
				<Typography variant="body2" color="text.secondary" mt={1}>
					Only shops can manage products. Switch to a shop account or go back.
				</Typography>
			</Box>
		);
	}

	if (device === 'mobile') {
		return (
			<Box sx={{ p: 2 }}>
				<Typography variant="h6" sx={{ color: NAVY }}>My Products</Typography>
				<Typography variant="body2" color="text.secondary">Mobile view coming soon.</Typography>
			</Box>
		);
	}

	const currentStatus = searchFilter.search?.productStatus ?? ProductStatus.ACTIVE;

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
					My Products
				</Typography>
				<Typography variant="body2" color="text.secondary" mt={0.5}>
					Manage your listings. Edit, change status, or remove products.
				</Typography>
			</Box>

			<Box mb={3} display="flex" flexWrap="wrap" gap={1.5} width="100%" justifyContent="flex-start">
				<Chip
					label="Pending"
					variant={currentStatus === ProductStatus.PENDING ? 'filled' : 'outlined'}
					onClick={() => setStatusFilter(ProductStatus.PENDING)}
					sx={
						currentStatus === ProductStatus.PENDING
							? { bgcolor: NAVY, color: '#fff', '&:hover': { bgcolor: NAVY_HOVER } }
							: { borderColor: NAVY, color: NAVY, '&:hover': { bgcolor: NAVY_LIGHT } }
					}
				/>
				<Chip
					label="On Sale"
					variant={currentStatus === ProductStatus.ACTIVE ? 'filled' : 'outlined'}
					onClick={() => setStatusFilter(ProductStatus.ACTIVE)}
					sx={
						currentStatus === ProductStatus.ACTIVE
							? { bgcolor: NAVY, color: '#fff', '&:hover': { bgcolor: NAVY_HOVER } }
							: { borderColor: NAVY, color: NAVY, '&:hover': { bgcolor: NAVY_LIGHT } }
					}
				/>
				<Chip
					label="Out of Stock"
					variant={currentStatus === ProductStatus.OUT_OF_STOCK ? 'filled' : 'outlined'}
					onClick={() => setStatusFilter(ProductStatus.OUT_OF_STOCK)}
					sx={
						currentStatus === ProductStatus.OUT_OF_STOCK
							? { bgcolor: NAVY, color: '#fff', '&:hover': { bgcolor: NAVY_HOVER } }
							: { borderColor: NAVY, color: NAVY, '&:hover': { bgcolor: NAVY_LIGHT } }
					}
				/>
			</Box>

			<Box sx={{ minHeight: products.length ? 0 : listMinHeight }}>
				{getProductsLoading && !products.length ? (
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
						<Typography variant="body2" color="text.secondary">Loading products…</Typography>
					</Box>
				) : !products.length ? (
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
							No products in this tab
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							{currentStatus === ProductStatus.PENDING
								? 'Newly created products appear here until admin approves them.'
								: currentStatus === ProductStatus.ACTIVE
									? 'Add a product to see it here.'
									: 'Switch tabs to see products in another status.'}
						</Typography>
					</Box>
				) : (
					<Stack gap={2}>
						{products.map((product: Product) => {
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
												{product?.productStatus === ProductStatus.PENDING
													? 'Waiting for admin approval'
													: product?.productStatus ?? '—'}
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
												startIcon={<EditIcon sx={{ fontSize: 18 }} />}
												onClick={() =>
													router.push({ pathname: '/mypage', query: { category: 'addProduct', productId: product._id } })
												}
												sx={{
													bgcolor: NAVY,
													color: '#fff',
													'&:hover': { bgcolor: NAVY_HOVER },
												}}
											>
												Edit
											</Button>
											{isActive && (
												<Button
													size="small"
													variant="outlined"
													onClick={() => updateProductHandler(ProductStatus.OUT_OF_STOCK, product._id)}
													sx={{
														borderColor: NAVY,
														color: NAVY,
														'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
													}}
												>
													Mark Out of Stock
												</Button>
											)}
											<Button
												size="small"
												variant="outlined"
												color="error"
												startIcon={<DeleteIcon sx={{ fontSize: 18 }} />}
												onClick={() => deleteProductHandler(product._id)}
											>
												Delete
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
				{products.length > 0 && totalPages >= 1 && (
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

export default MyProducts;

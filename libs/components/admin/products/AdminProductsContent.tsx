import React, { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import {
	Avatar,
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	FormControl,
	FormControlLabel,
	InputLabel,
	MenuItem,
	Select,
	Stack,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	TextField,
	Tooltip,
	Typography,
} from '@mui/material';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useMutation, useQuery } from '@apollo/client';
import { GET_ALL_PRODUCTS_BY_ADMIN } from '../../../../apollo/admin/query';
import { ADMIN_REMOVE_PRODUCT, ADMIN_UPDATE_PRODUCT } from '../../../../apollo/admin/mutation';
import { AllProductsInquiry } from '../../../types/product/product.input';
import { ProductUpdate } from '../../../types/product/product.update';
import { Product } from '../../../types/product/product';
import { ProductCategory, ProductStatus, StoreCity } from '../../../enums/product.enum';
import type { Direction } from '../../../enums/common.enum';
import { NEXT_PUBLIC_API_URL } from '../../../config';
import { sweetConfirmAlert, sweetErrorHandling, sweetMixinSuccessAlert } from '../../../sweetAlert';
import {
	ADMIN_BORDER,
	ADMIN_NAVY,
	ADMIN_NAVY_HOVER,
	adminPageTitleSx,
	adminPrimaryButtonSx,
	adminShellPaperSx,
	adminTableHeadCellSx,
} from '../adminStyles';

const navyOutlinedFieldSx = {
	'& .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
	'& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
	'& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY, borderWidth: 1 },
	'& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: `${ADMIN_NAVY} !important` },
	'& .MuiFormLabel-root': { color: ADMIN_NAVY },
	'& .MuiFormLabel-root.Mui-focused': { color: ADMIN_NAVY },
	'& .MuiFormLabel-root.Mui-error': { color: `${ADMIN_NAVY} !important` },
} as const;

const navyFilterButtonSx = (active: boolean) =>
	({
		textTransform: 'none' as const,
		fontWeight: 700,
		color: '#fff',
		bgcolor: active ? ADMIN_NAVY : 'rgba(30, 58, 95, 0.72)',
		boxShadow: 'none',
		'&:hover': {
			bgcolor: active ? ADMIN_NAVY_HOVER : 'rgba(30, 58, 95, 0.88)',
			color: '#fff',
			boxShadow: 'none',
		},
	} as const);

const navyContainedButtonSx = {
	...adminPrimaryButtonSx,
	color: '#fff',
	'& .MuiButton-startIcon, & .MuiButton-endIcon': { color: '#fff' },
} as const;

const defaultInquiry: AllProductsInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: 'DESC' as unknown as Direction,
	search: {},
};

const STATUS_TABS: Array<'ALL' | ProductStatus> = [
	'ALL',
	ProductStatus.PENDING,
	ProductStatus.ACTIVE,
	ProductStatus.OUT_OF_STOCK,
	ProductStatus.REJECTED,
	ProductStatus.DELETE,
];

function truncateId(id: string) {
	if (id.length <= 14) return id;
	return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

function productThumbUrl(images: string[] | undefined): string {
	const path = images?.[0];
	if (!path) return '';
	if (/^https?:\/\//i.test(path)) return path;
	const base = (NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
	const p = path.replace(/^\//, '');
	return base ? `${base}/${p}` : p;
}

function formatPrice(price: number, currency: string) {
	try {
		return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'KRW', maximumFractionDigits: 0 }).format(price);
	} catch {
		return `${price} ${currency || ''}`.trim();
	}
}

type ProductEditForm = {
	_id: string;
	productStatus: ProductStatus;
	productCategory: ProductCategory;
	storeCity: StoreCity;
	storeAddress: string;
	productTitle: string;
	brand: string;
	model: string;
	productPrice: number;
	currency: string;
	stockQty: number;
	warrantyMonths: number;
	pickupAvailable: boolean;
	deliveryAvailable: boolean;
	deliveryFee: number;
	sku: string;
};

function productToForm(p: Product): ProductEditForm {
	return {
		_id: p._id,
		productStatus: p.productStatus,
		productCategory: p.productCategory,
		storeCity: p.storeCity,
		storeAddress: p.storeAddress ?? '',
		productTitle: p.productTitle ?? '',
		brand: p.brand ?? '',
		model: p.model ?? '',
		productPrice: typeof p.productPrice === 'number' ? p.productPrice : 0,
		currency: p.currency ?? 'KRW',
		stockQty: typeof p.stockQty === 'number' ? p.stockQty : 0,
		warrantyMonths: typeof p.warrantyMonths === 'number' ? p.warrantyMonths : 0,
		pickupAvailable: !!p.pickupAvailable,
		deliveryAvailable: !!p.deliveryAvailable,
		deliveryFee: typeof p.deliveryFee === 'number' ? p.deliveryFee : 0,
		sku: p.sku ?? '',
	};
}

function formToUpdate(f: ProductEditForm): ProductUpdate {
	return {
		_id: f._id,
		productStatus: f.productStatus,
		productCategory: f.productCategory,
		storeCity: f.storeCity,
		storeAddress: f.storeAddress.trim() || undefined,
		productTitle: f.productTitle.trim(),
		brand: f.brand.trim(),
		model: f.model.trim(),
		productPrice: f.productPrice,
		currency: f.currency.trim() || undefined,
		stockQty: f.stockQty,
		warrantyMonths: f.warrantyMonths,
		pickupAvailable: f.pickupAvailable,
		deliveryAvailable: f.deliveryAvailable,
		deliveryFee: f.deliveryFee,
		sku: f.sku.trim() || undefined,
	};
}

const AdminProductsContent = () => {
	const [inquiry, setInquiry] = useState<AllProductsInquiry>(defaultInquiry);
	const [statusTab, setStatusTab] = useState<'ALL' | ProductStatus>('ALL');
	const [cityFilter, setCityFilter] = useState<'ALL' | StoreCity>('ALL');
	const [categoryFilter, setCategoryFilter] = useState<'ALL' | ProductCategory>('ALL');

	const [dialogOpen, setDialogOpen] = useState(false);
	const [selected, setSelected] = useState<Product | null>(null);
	const [form, setForm] = useState<ProductEditForm | null>(null);

	const { data, loading, error: queryError, refetch } = useQuery(GET_ALL_PRODUCTS_BY_ADMIN, {
		fetchPolicy: 'cache-and-network',
		variables: { input: inquiry },
		notifyOnNetworkStatusChange: true,
	});

	const [updateProductByAdmin, { loading: saving }] = useMutation(ADMIN_UPDATE_PRODUCT);
	const [removeProductByAdmin, { loading: removing }] = useMutation(ADMIN_REMOVE_PRODUCT);

	const products: Product[] = data?.getAllProductsByAdmin?.list ?? [];
	const total = data?.getAllProductsByAdmin?.metaCounter?.[0]?.total ?? 0;

	const applyStatusTab = useCallback((next: 'ALL' | ProductStatus) => {
		setStatusTab(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.productStatus;
			else search.productStatus = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const applyCityFilter = useCallback((next: 'ALL' | StoreCity) => {
		setCityFilter(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.storeCityList;
			else search.storeCityList = [next];
			return { ...prev, page: 1, search };
		});
	}, []);

	const applyCategoryFilter = useCallback((next: 'ALL' | ProductCategory) => {
		setCategoryFilter(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.categoryList;
			else search.categoryList = [next];
			return { ...prev, page: 1, search };
		});
	}, []);

	const openEdit = (p: Product) => {
		setSelected(p);
		setForm(productToForm(p));
		setDialogOpen(true);
	};

	const closeDialog = () => {
		setDialogOpen(false);
		setSelected(null);
		setForm(null);
	};

	const saveProduct = async () => {
		if (!form) return;
		if (!form.productTitle.trim()) {
			await sweetErrorHandling(new Error('Title is required.'));
			return;
		}
		try {
			await updateProductByAdmin({ variables: { input: formToUpdate(form) } });
			await sweetMixinSuccessAlert('Product updated', 1400);
			closeDialog();
			await refetch({ input: inquiry });
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	/** Close edit dialog first, then show confirm (SweetAlert) on top of the page */
	const requestRemoveProduct = () => {
		if (!form) return;
		const productId = form._id;
		closeDialog();
		window.setTimeout(async () => {
			if (!(await sweetConfirmAlert('Remove this product from the catalog?'))) return;
			try {
				await removeProductByAdmin({ variables: { input: productId } });
				await sweetMixinSuccessAlert('Product removed', 1200);
				await refetch();
			} catch (e) {
				await sweetErrorHandling(e);
			}
		}, 320);
	};

	const changePage = (_: unknown, p: number) => {
		setInquiry((prev) => ({ ...prev, page: p + 1 }));
	};

	const changeRows = (e: React.ChangeEvent<HTMLInputElement>) => {
		setInquiry((prev) => ({
			...prev,
			limit: parseInt(e.target.value, 10),
			page: 1,
		}));
	};

	const tableHeadNavySx = useMemo(() => ({ ...adminTableHeadCellSx, color: `${ADMIN_NAVY} !important` }), []);

	const statusLabel = (s: ProductStatus) => s.replace(/_/g, ' ');

	return (
		<Box
			sx={{
				maxWidth: 1480,
				mx: 'auto',
				width: '100%',
				color: ADMIN_NAVY,
				'& .MuiTableCell-root': { color: ADMIN_NAVY, borderColor: ADMIN_BORDER },
				'& .MuiTablePagination-toolbar, & .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows, & .MuiTablePagination-select': {
					color: ADMIN_NAVY,
				},
			}}
		>
			<Stack spacing={2.5}>
				<Box>
					<Typography variant="h4" component="h1" sx={{ ...adminPageTitleSx, mb: 1, color: ADMIN_NAVY }}>
						Products
					</Typography>
					<Typography variant="body2" sx={{ color: ADMIN_NAVY, maxWidth: 720, opacity: 0.92 }}>
						Review marketplace listings. Use <strong>Manage</strong> for status, pricing, stock, and logistics (description is edited by the seller). Remove a product from the dialog when needed.
						Active items include a public <strong>View</strong> link.
					</Typography>
				</Box>

				<Stack direction="row" flexWrap="wrap" gap={1}>
					{STATUS_TABS.map((key) => (
						<Button key={key} size="small" variant="contained" onClick={() => applyStatusTab(key)} sx={navyFilterButtonSx(statusTab === key)}>
							{key === 'ALL' ? 'All statuses' : statusLabel(key)}
						</Button>
					))}
				</Stack>

				<Box sx={{ ...adminShellPaperSx, p: { xs: 2, sm: 2.5 } }}>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
						<FormControl size="small" sx={{ minWidth: 200, ...navyOutlinedFieldSx }}>
							<InputLabel id="admin-prod-city">Store city</InputLabel>
							<Select
								labelId="admin-prod-city"
								label="Store city"
								value={cityFilter}
								error={false}
								onChange={(e) => applyCityFilter(e.target.value as 'ALL' | StoreCity)}
							>
								<MenuItem value="ALL">All cities</MenuItem>
								{Object.values(StoreCity).map((c) => (
									<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
										{c}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						<FormControl size="small" sx={{ minWidth: 200, ...navyOutlinedFieldSx }}>
							<InputLabel id="admin-prod-cat">Category</InputLabel>
							<Select
								labelId="admin-prod-cat"
								label="Category"
								value={categoryFilter}
								error={false}
								onChange={(e) => applyCategoryFilter(e.target.value as 'ALL' | ProductCategory)}
							>
								<MenuItem value="ALL">All categories</MenuItem>
								{Object.values(ProductCategory).map((c) => (
									<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
										{c}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						{queryError ?
							<Typography variant="caption" sx={{ color: 'error.main', flex: 1 }}>
								Request failed: {queryError.message}
							</Typography>
						:	null}
					</Stack>
				</Box>

				<Box sx={adminShellPaperSx}>
					{loading && products.length === 0 ?
						<Stack alignItems="center" py={8}>
							<CircularProgress sx={{ color: ADMIN_NAVY }} />
						</Stack>
					:	<>
							<TableContainer>
								<Table size="small" sx={{ minWidth: 1100 }}>
									<TableHead>
										<TableRow sx={{ bgcolor: 'rgba(30, 58, 95, 0.06)' }}>
											<TableCell sx={tableHeadNavySx}>Product</TableCell>
											<TableCell sx={tableHeadNavySx}>ID</TableCell>
											<TableCell sx={tableHeadNavySx} align="right">
												Price
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Shop
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												City
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Category
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Status
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Stock
											</TableCell>
											<TableCell sx={{ ...tableHeadNavySx, textAlign: 'right', minWidth: 200, whiteSpace: 'nowrap' }}>Actions</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{products.length === 0 ?
											<TableRow>
												<TableCell colSpan={9} align="center" sx={{ py: 6, color: ADMIN_NAVY }}>
													{queryError ? 'Could not load products.' : 'No products found.'}
												</TableCell>
											</TableRow>
										:	products.map((p, i) => {
												const thumb = productThumbUrl(p.productImages);
												const stripe = i % 2 === 1 ? 'rgba(248, 250, 252, 0.95)' : '#fff';
												const shopNick = p.memberData?.memberNick ?? '—';
												const canViewPublic = p.productStatus === ProductStatus.ACTIVE;
												return (
													<TableRow
														key={p._id}
														sx={{
															bgcolor: stripe,
															'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.04)' },
															'&:last-child td': { borderBottom: 0 },
														}}
													>
														<TableCell sx={{ maxWidth: 280 }}>
															<Stack direction="row" alignItems="center" spacing={1.5}>
																<Avatar
																	variant="rounded"
																	src={thumb || undefined}
																	alt=""
																	sx={{ width: 44, height: 44, border: `1px solid ${ADMIN_BORDER}` }}
																/>
																<Box sx={{ minWidth: 0 }}>
																	{canViewPublic ?
																		<Link href={`/product/detail?id=${p._id}`} style={{ textDecoration: 'none' }}>
																			<Typography variant="body2" sx={{ fontWeight: 700, color: ADMIN_NAVY }} noWrap>
																				{p.productTitle}
																			</Typography>
																		</Link>
																	:	<Typography variant="body2" sx={{ fontWeight: 700, color: ADMIN_NAVY }} noWrap>
																			{p.productTitle}
																		</Typography>
																	}
																	<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.75 }} noWrap>
																		{p.brand} {p.model}
																	</Typography>
																</Box>
															</Stack>
														</TableCell>
														<TableCell>
															<Tooltip title={p._id}>
																<Typography
																	variant="body2"
																	sx={{ fontFamily: 'ui-monospace, monospace', fontSize: 12, opacity: 0.85, cursor: 'default' }}
																>
																	{truncateId(p._id)}
																</Typography>
															</Tooltip>
														</TableCell>
														<TableCell align="right">
															<Typography variant="body2" sx={{ fontWeight: 700 }}>
																{formatPrice(p.productPrice, p.currency)}
															</Typography>
														</TableCell>
														<TableCell align="center">
															<Typography variant="body2" sx={{ fontWeight: 600 }} noWrap title={shopNick}>
																{shopNick}
															</Typography>
														</TableCell>
														<TableCell align="center">{p.storeCity}</TableCell>
														<TableCell align="center">
															<Chip label={p.productCategory} size="small" sx={{ fontWeight: 600, fontSize: 10, bgcolor: 'rgba(30,58,95,0.1)', color: ADMIN_NAVY }} />
														</TableCell>
														<TableCell align="center">
															<Chip
																label={statusLabel(p.productStatus)}
																size="small"
																variant="outlined"
																sx={{
																	fontWeight: 600,
																	fontSize: 10,
																	borderColor: ADMIN_NAVY,
																	color: ADMIN_NAVY,
																}}
															/>
														</TableCell>
														<TableCell align="center">{p.stockQty ?? 0}</TableCell>
														<TableCell align="right" sx={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
															<Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center" flexWrap="nowrap">
																<Button
																	size="small"
																	variant="contained"
																	startIcon={<EditRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />}
																	onClick={() => openEdit(p)}
																	sx={{ ...navyContainedButtonSx, minWidth: 0, px: 1.25, py: 0.5, fontSize: 12 }}
																>
																	Manage
																</Button>
																{canViewPublic ?
																	<Button
																		size="small"
																		variant="contained"
																		endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14, color: '#fff' }} />}
																		onClick={() => {
																			const path = `/product/detail?id=${encodeURIComponent(p._id)}`;
																			const url =
																				typeof window !== 'undefined' ? `${window.location.origin}${path}` : path;
																			window.open(url, '_blank', 'noopener,noreferrer');
																		}}
																		sx={{ ...navyFilterButtonSx(false), minWidth: 0, px: 1, py: 0.5, fontSize: 12 }}
																	>
																		View
																	</Button>
																:	null}
															</Stack>
														</TableCell>
													</TableRow>
												);
											})
										}
									</TableBody>
								</Table>
							</TableContainer>
							<TablePagination
								component="div"
								count={total}
								page={inquiry.page - 1}
								onPageChange={changePage}
								rowsPerPage={inquiry.limit}
								onRowsPerPageChange={changeRows}
								rowsPerPageOptions={[10, 20, 25, 40]}
								labelRowsPerPage="Rows"
								SelectProps={{
									sx: {
										color: ADMIN_NAVY,
										'& .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
										'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
										'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
									},
								}}
								sx={{
									borderTop: `1px solid ${ADMIN_BORDER}`,
									px: 1,
									'& .MuiIconButton-root': { color: ADMIN_NAVY },
								}}
							/>
						</>
					}
				</Box>
			</Stack>

			<Dialog
				open={dialogOpen}
				onClose={closeDialog}
				fullWidth
				maxWidth="md"
				scroll="paper"
				PaperProps={{
					sx: {
						borderRadius: 2,
						color: ADMIN_NAVY,
						maxHeight: 'min(90vh, 880px)',
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
					},
				}}
			>
				<DialogTitle sx={{ fontWeight: 800, color: ADMIN_NAVY, flexShrink: 0 }}>Edit product</DialogTitle>
				{form && selected ?
					<>
						<DialogContent
							dividers
							sx={{
								pt: 1,
								flex: '1 1 auto',
								overflowY: 'auto',
								overflowX: 'hidden',
								minWidth: 0,
								minHeight: 0,
							}}
						>
							<Typography variant="caption" sx={{ display: 'block', mb: 2, opacity: 0.85, wordBreak: 'break-all' }}>
								{selected._id}
							</Typography>
							<Stack spacing={2.5} sx={{ minWidth: 0, maxWidth: '100%' }}>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
										<InputLabel>Status</InputLabel>
										<Select
											label="Status"
											value={form.productStatus}
											error={false}
											onChange={(e) => setForm((f) => (f ? { ...f, productStatus: e.target.value as ProductStatus } : f))}
										>
											{Object.values(ProductStatus).map((s) => (
												<MenuItem key={s} value={s} sx={{ color: ADMIN_NAVY }}>
													{statusLabel(s)}
												</MenuItem>
											))}
										</Select>
									</FormControl>
									<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
										<InputLabel>Category</InputLabel>
										<Select
											label="Category"
											value={form.productCategory}
											error={false}
											onChange={(e) => setForm((f) => (f ? { ...f, productCategory: e.target.value as ProductCategory } : f))}
										>
											{Object.values(ProductCategory).map((c) => (
												<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
													{c}
												</MenuItem>
											))}
										</Select>
									</FormControl>
								</Stack>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
										<InputLabel>Store city</InputLabel>
										<Select
											label="Store city"
											value={form.storeCity}
											error={false}
											onChange={(e) => setForm((f) => (f ? { ...f, storeCity: e.target.value as StoreCity } : f))}
										>
											{Object.values(StoreCity).map((c) => (
												<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
													{c}
												</MenuItem>
											))}
										</Select>
									</FormControl>
									<TextField
										fullWidth
										size="small"
										label="Currency"
										value={form.currency}
										onChange={(e) => setForm((f) => (f ? { ...f, currency: e.target.value } : f))}
										error={false}
										sx={navyOutlinedFieldSx}
									/>
								</Stack>
								<TextField
									fullWidth
									size="small"
									label="Store address"
									value={form.storeAddress}
									onChange={(e) => setForm((f) => (f ? { ...f, storeAddress: e.target.value } : f))}
									error={false}
									sx={navyOutlinedFieldSx}
								/>
								<TextField
									fullWidth
									size="small"
									label="Product title"
									value={form.productTitle}
									onChange={(e) => setForm((f) => (f ? { ...f, productTitle: e.target.value } : f))}
									error={false}
									sx={navyOutlinedFieldSx}
								/>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<TextField
										fullWidth
										size="small"
										label="Brand"
										value={form.brand}
										onChange={(e) => setForm((f) => (f ? { ...f, brand: e.target.value } : f))}
										error={false}
										sx={navyOutlinedFieldSx}
									/>
									<TextField
										fullWidth
										size="small"
										label="Model"
										value={form.model}
										onChange={(e) => setForm((f) => (f ? { ...f, model: e.target.value } : f))}
										error={false}
										sx={navyOutlinedFieldSx}
									/>
								</Stack>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<TextField
										fullWidth
										size="small"
										type="number"
										label="Price"
										inputProps={{ min: 0, step: 1 }}
										value={form.productPrice}
										onChange={(e) => setForm((f) => (f ? { ...f, productPrice: parseFloat(e.target.value) || 0 } : f))}
										error={false}
										sx={navyOutlinedFieldSx}
									/>
									<TextField
										fullWidth
										size="small"
										type="number"
										label="Stock qty"
										inputProps={{ min: 0, step: 1 }}
										value={form.stockQty}
										onChange={(e) => setForm((f) => (f ? { ...f, stockQty: parseInt(e.target.value, 10) || 0 } : f))}
										error={false}
										sx={navyOutlinedFieldSx}
									/>
									<TextField
										fullWidth
										size="small"
										type="number"
										label="Warranty (months)"
										inputProps={{ min: 0, step: 1 }}
										value={form.warrantyMonths}
										onChange={(e) => setForm((f) => (f ? { ...f, warrantyMonths: parseInt(e.target.value, 10) || 0 } : f))}
										error={false}
										sx={navyOutlinedFieldSx}
									/>
								</Stack>
								<TextField
									fullWidth
									size="small"
									label="SKU"
									value={form.sku}
									onChange={(e) => setForm((f) => (f ? { ...f, sku: e.target.value } : f))}
									error={false}
									sx={navyOutlinedFieldSx}
								/>
								<TextField
									fullWidth
									size="small"
									type="number"
									label="Delivery fee"
									inputProps={{ min: 0, step: 1 }}
									value={form.deliveryFee}
									onChange={(e) => setForm((f) => (f ? { ...f, deliveryFee: parseFloat(e.target.value) || 0 } : f))}
									error={false}
									sx={navyOutlinedFieldSx}
								/>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flexShrink: 0 }}>
									<FormControlLabel
										control={
											<Switch
												checked={form.pickupAvailable}
												onChange={(e) => setForm((f) => (f ? { ...f, pickupAvailable: e.target.checked } : f))}
												sx={{
													'& .MuiSwitch-switchBase.Mui-checked': { color: ADMIN_NAVY },
													'& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: ADMIN_NAVY_HOVER },
												}}
											/>
										}
										label={<Typography sx={{ color: ADMIN_NAVY }}>Pickup available</Typography>}
									/>
									<FormControlLabel
										control={
											<Switch
												checked={form.deliveryAvailable}
												onChange={(e) => setForm((f) => (f ? { ...f, deliveryAvailable: e.target.checked } : f))}
												sx={{
													'& .MuiSwitch-switchBase.Mui-checked': { color: ADMIN_NAVY },
													'& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: ADMIN_NAVY_HOVER },
												}}
											/>
										}
										label={<Typography sx={{ color: ADMIN_NAVY }}>Delivery available</Typography>}
									/>
								</Stack>
							</Stack>
						</DialogContent>
						<Divider sx={{ borderColor: ADMIN_BORDER }} />
						<DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1, flexShrink: 0, bgcolor: '#fff' }}>
							<Button
								variant="outlined"
								color="error"
								startIcon={<DeleteOutlineIcon />}
								onClick={requestRemoveProduct}
								disabled={removing || saving}
								sx={{ textTransform: 'none', fontWeight: 700, mr: 'auto' }}
							>
								Remove product
							</Button>
							<Button variant="contained" onClick={closeDialog} sx={navyFilterButtonSx(false)}>
								Cancel
							</Button>
							<Button variant="contained" onClick={saveProduct} disabled={saving} sx={navyContainedButtonSx}>
								{saving ? 'Saving…' : 'Save changes'}
							</Button>
						</DialogActions>
					</>
				:	null}
			</Dialog>
		</Box>
	);
};

export default AdminProductsContent;

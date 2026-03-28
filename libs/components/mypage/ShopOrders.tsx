import React, { useEffect, useMemo, useState } from 'react';
import {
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
	InputLabel,
	MenuItem,
	Pagination,
	Paper,
	Select,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Typography,
} from '@mui/material';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { GET_SHOP_ORDERS, GET_SHOP_ORDER } from '../../../apollo/user/query';
import { UPDATE_ORDERITEM_DELIVERY, UPDATE_ORDERITEM_RETURN_STATUS } from '../../../apollo/user/mutation';
import { DeliveryStatus, PaymentStatus, ReturnStatus } from '../../enums/order.enum';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { formatterStr } from '../../utils';
import { getJwtToken } from '../../auth';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const NAVY_BORDER = 'rgba(30, 58, 95, 0.12)';
const TEXT_MUTED = '#64748b';

const pageSize = 5;
const listMinHeight = 520;
const paginationBarHeight = 56;

const formatDate = (d?: string) => {
	if (!d) return '—';
	try {
		return new Date(d).toLocaleString();
	} catch {
		return d;
	}
};

/** Matches backend: only one step forward at a time */
const ALLOWED_NEXT_DELIVERY: Record<DeliveryStatus, DeliveryStatus[]> = {
	[DeliveryStatus.PENDING]: [DeliveryStatus.PROCESSING],
	[DeliveryStatus.PROCESSING]: [DeliveryStatus.SHIPPED],
	[DeliveryStatus.SHIPPED]: [DeliveryStatus.DELIVERED],
	[DeliveryStatus.DELIVERED]: [],
};

const ALLOWED_NEXT_RETURN: Record<ReturnStatus, ReturnStatus[]> = {
	[ReturnStatus.NONE]: [],
	[ReturnStatus.REQUESTED]: [ReturnStatus.APPROVED, ReturnStatus.REJECTED],
	[ReturnStatus.APPROVED]: [ReturnStatus.RETURNED],
	[ReturnStatus.REJECTED]: [],
	[ReturnStatus.RETURNED]: [],
	[ReturnStatus.REFUNDED]: [],
};

/** Menu labels (values stay APPROVED / REJECTED / RETURNED for API) */
const shopReturnActionLabels: Record<string, string> = {
	[ReturnStatus.APPROVED]: 'Approve',
	[ReturnStatus.REJECTED]: 'Reject',
	[ReturnStatus.RETURNED]: 'Return',
};

function normalizeDeliveryStatus(raw?: string): DeliveryStatus {
	const u = String(raw ?? '').toUpperCase();
	if ((Object.values(DeliveryStatus) as string[]).includes(u)) return u as DeliveryStatus;
	return DeliveryStatus.PENDING;
}

function normalizeReturnStatus(raw?: string): ReturnStatus {
	const u = String(raw ?? '').toUpperCase();
	if ((Object.values(ReturnStatus) as string[]).includes(u)) return u as ReturnStatus;
	return ReturnStatus.NONE;
}

/** Navy border + white field; overrides theme error (red) on selects inside tables */
const navySelectFormSx = {
	'& .MuiOutlinedInput-root': {
		bgcolor: '#fff',
		'& .MuiOutlinedInput-notchedOutline': {
			borderColor: NAVY,
			borderWidth: 1,
		},
		'&:hover .MuiOutlinedInput-notchedOutline': {
			borderColor: NAVY_HOVER,
		},
		'&.Mui-focused .MuiOutlinedInput-notchedOutline': {
			borderColor: NAVY,
			borderWidth: 1,
		},
		'&.Mui-error .MuiOutlinedInput-notchedOutline': {
			borderColor: NAVY,
		},
	},
	'& .MuiInputLabel-root': { color: TEXT_MUTED },
	'& .MuiInputLabel-root.Mui-focused': { color: NAVY },
	'& .MuiInputLabel-root.Mui-error': { color: TEXT_MUTED },
	'& .MuiSelect-select': { color: NAVY, fontSize: '0.8125rem', bgcolor: '#fff' },
	'& .MuiSvgIcon-root': { color: NAVY },
};

/** Open menu: white panel, navy border (not dark theme grey) */
const navySelectMenuProps = {
	PaperProps: {
		elevation: 0,
		sx: {
			bgcolor: '#fff',
			border: `1px solid ${NAVY}`,
			borderRadius: 1,
			mt: 0.5,
			boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
			'& .MuiMenuItem-root': {
				color: NAVY,
				bgcolor: '#fff',
				fontSize: '0.8125rem',
			},
			'& .MuiMenuItem-root:hover': {
				bgcolor: NAVY_LIGHT,
			},
			'& .MuiMenuItem-root.Mui-selected': {
				bgcolor: NAVY_LIGHT,
				fontWeight: 600,
			},
			'& .MuiMenuItem-root.Mui-selected:hover': {
				bgcolor: 'rgba(30, 58, 95, 0.14)',
			},
		},
	},
	anchorOrigin: { vertical: 'bottom' as const, horizontal: 'left' as const },
	transformOrigin: { vertical: 'top' as const, horizontal: 'left' as const },
};

const ShopOrders: React.FC = () => {
	const user = useReactiveVar(userVar);
	const shopMemberId = user?._id ?? '';
	const [page, setPage] = useState(1);
	const [detailId, setDetailId] = useState<string | null>(null);
	const [clientReady, setClientReady] = useState(false);
	/** Per line item: pending selection before mutation (delivery / return dropdowns). */
	const [deliverySelectByItemId, setDeliverySelectByItemId] = useState<Record<string, string>>({});
	const [returnSelectByItemId, setReturnSelectByItemId] = useState<Record<string, string>>({});
	useEffect(() => {
		setClientReady(true);
	}, []);
	useEffect(() => {
		if (!detailId) {
			setReturnSelectByItemId({});
			setDeliverySelectByItemId({});
		}
	}, [detailId]);

	const ordersInput = useMemo(
		() => ({
			page,
			limit: pageSize,
			sort: 'createdAt',
			direction: 'DESC' as const,
			search: {} as Record<string, never>,
		}),
		[page],
	);

	const { data, loading, error, refetch: refetchShopOrders } = useQuery(GET_SHOP_ORDERS, {
		variables: { input: ordersInput },
		fetchPolicy: 'cache-and-network',
		notifyOnNetworkStatusChange: true,
		skip: !clientReady || typeof window === 'undefined' || !getJwtToken() || !shopMemberId,
	});

	const { data: detailData, loading: detailLoading, refetch: refetchShopOrder } = useQuery(GET_SHOP_ORDER, {
		variables: { input: detailId ?? '' },
		skip: !detailId,
		fetchPolicy: 'cache-and-network',
	});

	const [updateDelivery, { loading: deliveryLoading }] = useMutation(UPDATE_ORDERITEM_DELIVERY);
	const [updateReturn, { loading: returnLoading }] = useMutation(UPDATE_ORDERITEM_RETURN_STATUS);

	const list = data?.getShopOrders?.list ?? [];
	const meta = data?.getShopOrders?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		if (Array.isArray(meta)) return meta[0]?.total ?? 0;
		return (meta as { total?: number })?.total ?? 0;
	}, [meta]);
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const detailOrder = detailData?.getShopOrder;

	const myItems = useMemo(() => {
		if (!detailOrder?.orderItems || !shopMemberId) return [];
		return (detailOrder.orderItems as any[]).filter((it) => String(it.shopId) === String(shopMemberId));
	}, [detailOrder, shopMemberId]);

	const orderPaid = (paymentStatus?: string) =>
		String(paymentStatus).toUpperCase() === PaymentStatus.PAID;

	const handleCloseDetail = () => setDetailId(null);

	const paymentChipSx = (status?: string) => {
		const s = String(status ?? '').toUpperCase();
		if (s === 'PAID') return { bgcolor: 'rgba(16, 185, 129, 0.12)', color: '#047857', border: 'none' };
		if (s === 'PENDING') return { bgcolor: 'rgba(245, 158, 11, 0.14)', color: '#b45309', border: 'none' };
		if (s.includes('REFUND')) return { bgcolor: 'rgba(139, 92, 246, 0.12)', color: '#5b21b6', border: 'none' };
		return { bgcolor: NAVY_LIGHT, color: NAVY, border: 'none' };
	};

	const orderChipSx = (status?: string) => {
		const s = String(status ?? '').toUpperCase();
		if (s.includes('CANCEL')) return { borderColor: '#fca5a5', color: '#b91c1c', bgcolor: '#fff' };
		if (s === 'DELIVERED' || s === 'PROCESSING' || s === 'SHIPPED') {
			return { borderColor: 'rgba(30, 58, 95, 0.35)', color: NAVY, bgcolor: '#fff' };
		}
		return { borderColor: NAVY_BORDER, color: NAVY, bgcolor: '#fff' };
	};

	const handleDeliveryChange = async (orderItemId: string, deliveryStatus: DeliveryStatus) => {
		try {
			await updateDelivery({
				variables: { input: { orderItemId, deliveryStatus } },
			});
			setDeliverySelectByItemId((prev) => {
				const n = { ...prev };
				delete n[orderItemId];
				return n;
			});
			await sweetTopSmallSuccessAlert('Delivery updated.', 1000);
			await refetchShopOrders();
			if (detailId) await refetchShopOrder();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const handleReturnChange = async (orderItemId: string, returnStatus: ReturnStatus) => {
		try {
			await updateReturn({
				variables: { input: { orderItemId, returnStatus } },
			});
			setReturnSelectByItemId((prev) => {
				const n = { ...prev };
				delete n[orderItemId];
				return n;
			});
			await sweetTopSmallSuccessAlert('Return status updated.', 1000);
			await refetchShopOrders();
			if (detailId) await refetchShopOrder();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	return (
		<Box sx={{ p: 4, maxWidth: 900, width: '100%', alignSelf: 'flex-start' }}>
			<Box mb={3}>
				<Typography
					variant="h5"
					fontWeight={700}
					sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
				>
					Shop orders
				</Typography>
				<Typography variant="body2" sx={{ color: TEXT_MUTED, mt: 0.5 }}>
					Fulfill orders for your shop: update delivery and handle return requests.
				</Typography>
			</Box>

			{(loading || !clientReady) && (
				<Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
					<CircularProgress sx={{ color: NAVY }} />
				</Box>
			)}

			{error && clientReady && (
				<Box
					sx={{
						p: 3,
						mb: 2,
						borderRadius: 2,
						border: '1px solid',
						borderColor: 'error.light',
						bgcolor: 'rgba(239, 68, 68, 0.08)',
					}}
				>
					<Typography color="error" fontWeight={600} gutterBottom>
						Could not load shop orders
					</Typography>
					<Typography variant="body2" color="text.secondary">
						{error.message}
					</Typography>
					<Button size="small" variant="outlined" sx={{ mt: 1 }} onClick={() => refetchShopOrders()}>
						Retry
					</Button>
				</Box>
			)}

			{!loading && clientReady && !error && list.length === 0 && (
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
					<LocalShippingOutlinedIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
					<Typography variant="body1" color="text.secondary">
						No orders for your shop yet.
					</Typography>
					<Typography variant="body2" color="text.secondary" mt={0.5}>
						When customers order your products, they will appear here.
					</Typography>
				</Box>
			)}

			<Box sx={{ minHeight: listMinHeight, width: '100%' }}>
				<Stack spacing={2}>
					{!loading &&
						clientReady &&
						!error &&
						list.map((order: any) => (
							<Box
								key={order._id}
								sx={{
									display: 'flex',
									flexDirection: { xs: 'column', sm: 'row' },
									gap: 2,
									p: 2.5,
									pl: 3,
									borderRadius: 2,
									border: `1px solid ${NAVY_BORDER}`,
									bgcolor: '#fff',
									boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
									position: 'relative',
									overflow: 'hidden',
									transition: 'box-shadow 0.2s ease',
									'&:hover': { boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)' },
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
									sx={{
										width: 56,
										height: 56,
										borderRadius: 2,
										bgcolor: NAVY_LIGHT,
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										flexShrink: 0,
										border: '1px solid rgba(30, 58, 95, 0.1)',
									}}
								>
									<LocalShippingOutlinedIcon sx={{ fontSize: 28, color: NAVY }} />
								</Box>
								<Box flex={1} minWidth={0}>
									<Box
										display="flex"
										flexDirection={{ xs: 'column', sm: 'row' }}
										alignItems={{ sm: 'flex-start' }}
										justifyContent="space-between"
										gap={1.5}
									>
										<Box>
											<Typography
												variant="subtitle1"
												fontWeight={700}
												sx={{ color: NAVY, letterSpacing: '-0.02em', lineHeight: 1.3 }}
											>
												{order.orderCode || order._id}
											</Typography>
											<Typography variant="caption" sx={{ color: TEXT_MUTED, display: 'block', mt: 0.25 }}>
												Placed {formatDate(order.createdAt)}
											</Typography>
										</Box>
										<Box textAlign={{ xs: 'left', sm: 'right' }}>
											<Typography variant="caption" sx={{ color: TEXT_MUTED, display: 'block' }}>
												Order total
											</Typography>
											<Typography variant="h6" fontWeight={700} sx={{ color: NAVY, letterSpacing: '-0.02em' }}>
												{formatterStr(order.orderTotal ?? 0)}
											</Typography>
										</Box>
									</Box>
									<Stack direction="row" flexWrap="wrap" gap={1} mt={1.5}>
										<Chip
											size="small"
											label={`Payment · ${order.paymentStatus ?? '—'}`}
											sx={{ ...paymentChipSx(order.paymentStatus), fontWeight: 600, fontSize: '11px' }}
										/>
										<Chip
											size="small"
											variant="outlined"
											label={`Order · ${order.orderStatus ?? '—'}`}
											sx={{ ...orderChipSx(order.orderStatus), fontWeight: 600, fontSize: '11px' }}
										/>
									</Stack>
									<Box mt={2}>
										<Button
											size="small"
											variant="outlined"
											onClick={() => setDetailId(order._id)}
											sx={{
												borderColor: NAVY,
												color: NAVY,
												textTransform: 'none',
												fontWeight: 600,
												'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
											}}
										>
											Manage items
										</Button>
									</Box>
								</Box>
							</Box>
						))}
				</Stack>
			</Box>

			{!loading && clientReady && !error && total > 0 && (
				<Box
					display="flex"
					alignItems="center"
					justifyContent="center"
					sx={{ minHeight: paginationBarHeight, mt: 2 }}
				>
					<Pagination
						count={totalPages}
						page={page}
						onChange={(_, p) => setPage(p)}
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
				</Box>
			)}

			<Dialog
				open={!!detailId}
				onClose={handleCloseDetail}
				maxWidth="md"
				fullWidth
				PaperProps={{
					elevation: 0,
					sx: {
						borderRadius: 3,
						overflow: 'hidden',
						bgcolor: '#ffffff',
						border: `1px solid ${NAVY_BORDER}`,
						boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.18)',
						maxHeight: 'min(92vh, 900px)',
					},
				}}
				BackdropProps={{
					sx: { bgcolor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)' },
				}}
			>
				<DialogTitle
					sx={{
						bgcolor: '#ffffff',
						color: NAVY,
						fontWeight: 700,
						fontSize: '1.35rem',
						letterSpacing: '-0.02em',
						py: 2.5,
						px: 3,
						borderBottom: `1px solid ${NAVY_BORDER}`,
					}}
				>
					Shop order
				</DialogTitle>
				<DialogContent
					sx={{
						bgcolor: '#ffffff',
						color: NAVY,
						px: 3,
						py: 2.5,
						'&.MuiDialogContent-root': { pt: 2.5 },
					}}
				>
					{detailLoading && (
						<Box py={6} display="flex" justifyContent="center">
							<CircularProgress sx={{ color: NAVY }} size={36} />
						</Box>
					)}
					{!detailLoading && detailOrder && (
						<Stack spacing={2.5}>
							<Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
								<Chip
									label={detailOrder.orderCode || detailOrder._id}
									sx={{ bgcolor: NAVY, color: '#fff', fontWeight: 700, border: 'none' }}
								/>
								<Chip
									label={`Payment · ${detailOrder.paymentStatus}`}
									size="small"
									sx={{ ...paymentChipSx(detailOrder.paymentStatus), fontWeight: 600 }}
								/>
								<Chip
									label={`Order · ${detailOrder.orderStatus}`}
									size="small"
									variant="outlined"
									sx={{ ...orderChipSx(detailOrder.orderStatus), fontWeight: 600 }}
								/>
							</Stack>
							<Typography variant="body2" sx={{ color: TEXT_MUTED }}>
								Placed {formatDate(detailOrder.createdAt)}
							</Typography>

							{detailOrder.memberData && (
								<Paper
									elevation={0}
									sx={{
										p: 2,
										borderRadius: 2,
										border: `1px solid ${NAVY_BORDER}`,
										bgcolor: '#fafbfc',
									}}
								>
									<Stack direction="row" spacing={1.5} alignItems="flex-start">
										<PersonOutlineOutlinedIcon sx={{ color: NAVY, mt: 0.15, fontSize: 22 }} />
										<Box>
											<Typography
												variant="caption"
												sx={{ color: TEXT_MUTED, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}
											>
												Buyer
											</Typography>
											<Typography variant="body2" sx={{ color: NAVY, mt: 0.5, fontWeight: 600 }}>
												{detailOrder.memberData.memberFullName || detailOrder.memberData.memberNick}
											</Typography>
											<Typography variant="body2" sx={{ color: TEXT_MUTED, mt: 0.25 }}>
												{detailOrder.memberData.memberPhone}
											</Typography>
										</Box>
									</Stack>
								</Paper>
							)}

							<Paper
								elevation={0}
								sx={{
									p: 2,
									borderRadius: 2,
									border: `1px solid ${NAVY_BORDER}`,
									bgcolor: '#fafbfc',
								}}
							>
								<Stack spacing={2}>
									<Stack direction="row" spacing={1.5} alignItems="flex-start">
										<LocationOnOutlinedIcon sx={{ color: NAVY, mt: 0.15, fontSize: 22 }} />
										<Box>
											<Typography
												variant="caption"
												sx={{ color: TEXT_MUTED, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}
											>
												Ship to
											</Typography>
											<Typography variant="body2" sx={{ color: NAVY, mt: 0.5, lineHeight: 1.55 }}>
												{detailOrder.deliveryAddress}
											</Typography>
										</Box>
									</Stack>
									<Divider sx={{ borderColor: NAVY_BORDER }} />
									<Stack direction="row" spacing={1.5} alignItems="center">
										<PhoneOutlinedIcon sx={{ color: NAVY, fontSize: 22 }} />
										<Box>
											<Typography
												variant="caption"
												sx={{ color: TEXT_MUTED, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}
											>
												Phone
											</Typography>
											<Typography variant="body2" sx={{ color: NAVY, mt: 0.25, fontWeight: 600 }}>
												{detailOrder.phone}
											</Typography>
										</Box>
									</Stack>
								</Stack>
							</Paper>

							{myItems.length === 0 ? (
								<Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: `1px dashed ${NAVY_BORDER}`, bgcolor: NAVY_LIGHT }}>
									<Typography variant="body2" sx={{ color: TEXT_MUTED, textAlign: 'center' }}>
										No line items for your shop in this order.
									</Typography>
								</Paper>
							) : (
								<Box>
									<Typography variant="subtitle2" fontWeight={700} sx={{ color: NAVY, mb: 1.5, letterSpacing: '-0.01em' }}>
										Your line items
									</Typography>
									<TableContainer
										component={Paper}
										elevation={0}
										sx={{
											borderRadius: 2,
											border: `1px solid ${NAVY_BORDER}`,
											overflow: 'hidden',
											bgcolor: '#fff',
										}}
									>
										<Table size="small" sx={{ '& .MuiTableCell-root': { borderColor: NAVY_BORDER } }}>
											<TableHead>
												<TableRow sx={{ bgcolor: NAVY_LIGHT }}>
													<TableCell
														sx={{
															color: NAVY,
															fontWeight: 700,
															fontSize: '0.75rem',
															textTransform: 'uppercase',
															letterSpacing: '0.05em',
															py: 1.25,
														}}
													>
														Product
													</TableCell>
													<TableCell
														align="right"
														sx={{
															color: NAVY,
															fontWeight: 700,
															fontSize: '0.75rem',
															textTransform: 'uppercase',
															letterSpacing: '0.05em',
															py: 1.25,
														}}
													>
														Qty
													</TableCell>
													<TableCell
														align="right"
														sx={{
															color: NAVY,
															fontWeight: 700,
															fontSize: '0.75rem',
															textTransform: 'uppercase',
															letterSpacing: '0.05em',
															py: 1.25,
														}}
													>
														Line total
													</TableCell>
													<TableCell
														sx={{
															color: NAVY,
															fontWeight: 700,
															fontSize: '0.75rem',
															textTransform: 'uppercase',
															letterSpacing: '0.05em',
															py: 1.25,
															minWidth: 160,
														}}
													>
														Delivery
													</TableCell>
													<TableCell
														sx={{
															color: NAVY,
															fontWeight: 700,
															fontSize: '0.75rem',
															textTransform: 'uppercase',
															letterSpacing: '0.05em',
															py: 1.25,
															minWidth: 200,
														}}
													>
														Return
													</TableCell>
												</TableRow>
											</TableHead>
											<TableBody>
												{myItems.map((it: any) => {
													const paid = orderPaid(detailOrder.paymentStatus);
													const canDeliver = paid;
													const ds = normalizeDeliveryStatus(it.deliveryStatus);
													const rs = normalizeReturnStatus(it.returnStatus);
													const nextDelivery = canDeliver ? (ALLOWED_NEXT_DELIVERY[ds] ?? []) : [];
													const nextReturn = ALLOWED_NEXT_RETURN[rs] ?? [];

													return (
														<TableRow
															key={it._id}
															sx={{
																'&:nth-of-type(even)': { bgcolor: 'rgba(248, 250, 252, 0.85)' },
																'&:hover': { bgcolor: NAVY_LIGHT },
															}}
														>
															<TableCell sx={{ color: NAVY, fontWeight: 500, maxWidth: 200 }}>
																{it.productNameSnapshot || it.productId}
															</TableCell>
															<TableCell align="right" sx={{ color: NAVY }}>
																{it.itemQuantity}
															</TableCell>
															<TableCell align="right" sx={{ color: NAVY, fontWeight: 600 }}>
																{formatterStr(it.itemTotal ?? 0)}
															</TableCell>
															<TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
																{!canDeliver ? (
																	<Typography variant="body2" sx={{ color: TEXT_MUTED, fontSize: '0.8125rem' }}>
																		{it.deliveryStatus}
																	</Typography>
																) : ds === DeliveryStatus.DELIVERED ? (
																	<Typography
																		variant="body2"
																		sx={{ color: NAVY, fontSize: '0.8125rem', fontWeight: 600 }}
																	>
																		DELIVERED
																	</Typography>
																) : nextDelivery.length === 0 ? (
																	<Typography variant="body2" sx={{ color: TEXT_MUTED, fontSize: '0.8125rem' }}>
																		{ds}
																	</Typography>
																) : (
																	<FormControl
																		size="small"
																		fullWidth
																		error={false}
																		sx={{ minWidth: 140, maxWidth: 180, ...navySelectFormSx }}
																	>
																		<InputLabel id={`dl-${it._id}`} shrink>
																			Delivery
																		</InputLabel>
																		<Select
																			labelId={`dl-${it._id}`}
																			label="Delivery"
																			notched
																			value={deliverySelectByItemId[it._id] ?? ''}
																			displayEmpty
																			disabled={deliveryLoading}
																			MenuProps={navySelectMenuProps}
																			renderValue={(v) => {
																				if (!v || v === '') {
																					return (
																						<Typography
																							variant="body2"
																							component="span"
																							sx={{ color: NAVY, fontSize: '0.8125rem' }}
																						>
																							{ds}
																						</Typography>
																					);
																				}
																				return String(v);
																			}}
																			onChange={(e) => {
																				const v = e.target.value as DeliveryStatus;
																				setDeliverySelectByItemId((prev) => ({ ...prev, [it._id]: v }));
																				void handleDeliveryChange(it._id, v);
																			}}
																		>
																			{nextDelivery.map((opt) => (
																				<MenuItem key={opt} value={opt}>
																					{opt}
																				</MenuItem>
																			))}
																		</Select>
																	</FormControl>
																)}
															</TableCell>
															<TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
																{nextReturn.length === 0 ? (
																	<Stack spacing={0.5}>
																		<Typography variant="body2" sx={{ color: TEXT_MUTED, fontSize: '0.8125rem' }}>
																			{rs === ReturnStatus.NONE ? (it.returnStatus ?? '—') : rs}
																		</Typography>
																		{it.returnReason && (
																			<Typography variant="caption" sx={{ color: TEXT_MUTED, lineHeight: 1.4 }}>
																				Reason: {it.returnReason}
																			</Typography>
																		)}
																	</Stack>
																) : (
																	<Stack spacing={0.5}>
																		<FormControl
																			size="small"
																			fullWidth
																			error={false}
																			sx={{ minWidth: 168, maxWidth: 200, ...navySelectFormSx }}
																		>
																			<InputLabel id={`rt-${it._id}`} shrink>
																				Return status
																			</InputLabel>
																			<Select
																				key={`rt-${it._id}-${rs}`}
																				labelId={`rt-${it._id}`}
																				label="Return status"
																				notched
																				value={returnSelectByItemId[it._id] ?? ''}
																				displayEmpty
																				disabled={returnLoading}
																				MenuProps={navySelectMenuProps}
																				renderValue={(selected) => {
																					if (selected === '' || selected == null) {
																						return (
																							<Typography
																								variant="body2"
																								component="span"
																								sx={{ color: NAVY, fontSize: '0.8125rem' }}
																							>
																								{rs}
																							</Typography>
																						);
																					}
																					return shopReturnActionLabels[String(selected)] ?? String(selected);
																				}}
																				onChange={(e) => {
																					const v = e.target.value as ReturnStatus;
																					setReturnSelectByItemId((prev) => ({ ...prev, [it._id]: v }));
																					void handleReturnChange(it._id, v);
																				}}
																			>
																				{nextReturn.map((n) => (
																					<MenuItem key={n} value={n}>
																						{shopReturnActionLabels[n] ?? n}
																					</MenuItem>
																				))}
																			</Select>
																		</FormControl>
																		{it.returnReason && (
																			<Typography variant="caption" sx={{ color: TEXT_MUTED, lineHeight: 1.4 }}>
																				Reason: {it.returnReason}
																			</Typography>
																		)}
																	</Stack>
																)}
															</TableCell>
														</TableRow>
													);
												})}
											</TableBody>
										</Table>
									</TableContainer>
								</Box>
							)}

							<Paper
								elevation={0}
								sx={{
									p: 2,
									borderRadius: 2,
									border: `1px solid ${NAVY_BORDER}`,
									bgcolor: NAVY_LIGHT,
									display: 'flex',
									justifyContent: 'flex-end',
									alignItems: 'center',
								}}
							>
								<Typography variant="h6" fontWeight={800} sx={{ color: NAVY, letterSpacing: '-0.02em' }}>
									Order total · {formatterStr(detailOrder.orderTotal ?? 0)}
								</Typography>
							</Paper>
						</Stack>
					)}
				</DialogContent>
				<DialogActions
					sx={{
						bgcolor: '#fafbfc',
						borderTop: `1px solid ${NAVY_BORDER}`,
						px: 3,
						py: 2,
						justifyContent: 'flex-end',
					}}
				>
					<Button
						onClick={handleCloseDetail}
						variant="contained"
						sx={{
							bgcolor: NAVY,
							color: '#fff',
							textTransform: 'none',
							fontWeight: 600,
							px: 3,
							'&:hover': { bgcolor: NAVY_HOVER, color: '#fff' },
						}}
					>
						Close
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default ShopOrders;

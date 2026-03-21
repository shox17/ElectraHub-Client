import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import {
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	DialogContentText,
	Divider,
	Pagination,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Paper,
	TableContainer,
	TextField,
	Typography,
} from '@mui/material';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { GET_MY_ORDERS, GET_MY_ORDER } from '../../../apollo/user/query';
import { CANCEL_ORDER, CHECKOUT_ORDER, REQUEST_RETURN_ITEM } from '../../../apollo/user/mutation';
import { DeliveryStatus, PaymentStatus, ReturnStatus } from '../../enums/order.enum';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { formatterStr } from '../../utils';
import { getJwtToken } from '../../auth';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const NAVY_BORDER = 'rgba(30, 58, 95, 0.12)';
const TEXT_MUTED = '#64748b';

const pageSize = 4;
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

/** Outlined field: navy border (no red error styling), aligned with checkout / My Profile */
const returnReasonFieldSx = {
	width: '100%',
	mt: 0.5,
	'& .MuiInputLabel-root': { color: NAVY },
	'& .MuiInputLabel-root.Mui-focused': { color: NAVY },
	'& .MuiInputBase-input': { color: NAVY, lineHeight: 1.6 },
	'& .MuiFormHelperText-root': { color: TEXT_MUTED, mt: 1, mx: 0 },
	'& .MuiOutlinedInput-root': {
		bgcolor: '#fff',
		alignItems: 'flex-start',
		'& .MuiOutlinedInput-notchedOutline': {
			borderColor: NAVY_BORDER,
			borderWidth: 1,
		},
		'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
		'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
		'&.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
		'&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
	},
} as const;

const MyOrders: React.FC = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [page, setPage] = useState(1);
	const [detailId, setDetailId] = useState<string | null>(null);
	const [returnOpen, setReturnOpen] = useState(false);
	const [returnItemId, setReturnItemId] = useState<string | null>(null);
	const [returnReason, setReturnReason] = useState('');
	/** Avoid SSR / pre-hydration fetch without JWT (Apollo can cache empty results). */
	const [clientReady, setClientReady] = useState(false);
	useEffect(() => {
		setClientReady(true);
	}, []);

	/** GraphQL `Direction` is enum ASC/DESC; TS `Direction` uses numbers (-1) and must not be sent. */
	const ordersInput = useMemo(
		() => ({
			page,
			limit: pageSize,
			sort: 'createdAt',
			direction: 'DESC' as const,
			search: {},
		}),
		[page],
	);

	const { data, loading, error, refetch } = useQuery(GET_MY_ORDERS, {
		variables: { input: ordersInput },
		fetchPolicy: 'network-only',
		notifyOnNetworkStatusChange: true,
		skip: !clientReady || typeof window === 'undefined' || !getJwtToken(),
	});

	const { data: detailData, loading: detailLoading, refetch: refetchMyOrder } = useQuery(GET_MY_ORDER, {
		variables: { input: detailId ?? '' },
		skip: !detailId,
		fetchPolicy: 'network-only',
	});

	const [cancelOrder, { loading: cancelLoading }] = useMutation(CANCEL_ORDER);
	const [checkoutOrder, { loading: payLoading }] = useMutation(CHECKOUT_ORDER);
	const [requestReturnItem, { loading: returnLoading }] = useMutation(REQUEST_RETURN_ITEM);

	const list = data?.getMyOrders?.list ?? [];
	const meta = data?.getMyOrders?.metaCounter;
	const total = useMemo(() => {
		if (!meta) return 0;
		if (Array.isArray(meta)) return meta[0]?.total ?? 0;
		return (meta as { total?: number })?.total ?? 0;
	}, [meta]);
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const detailOrder = detailData?.getMyOrder;

	const handleOpenDetail = (id: string) => {
		setDetailId(id);
	};

	const handleCloseDetail = () => {
		setDetailId(null);
	};

	const refetchAll = async () => {
		await refetch();
	};

	const handleCancel = async (orderId: string) => {
		try {
			if (!user?._id) return;
			await cancelOrder({
				variables: { input: { orderId, memberId: user._id } },
			});
			await sweetTopSmallSuccessAlert('Order cancelled.', 1200);
			await refetchAll();
			if (detailId === orderId) handleCloseDetail();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const handleCheckout = async (orderId: string) => {
		try {
			await checkoutOrder({ variables: { input: orderId } });
			await sweetTopSmallSuccessAlert('Payment completed.', 1500);
			await refetchAll();
			if (detailId === orderId) handleCloseDetail();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const openReturn = (orderItemId: string) => {
		setReturnItemId(orderItemId);
		setReturnReason('');
		setReturnOpen(true);
	};

	const submitReturn = async () => {
		try {
			if (!returnItemId || !returnReason.trim()) {
				await sweetErrorHandling(new Error('Please enter a reason for the return.'));
				return;
			}
			await requestReturnItem({
				variables: {
					input: {
						orderItemId: returnItemId,
						reason: returnReason.trim(),
					},
				},
			});
			await sweetTopSmallSuccessAlert('Return requested.', 1200);
			setReturnOpen(false);
			setReturnItemId(null);
			await refetchAll();
			if (detailId) await refetchMyOrder();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const canPayOrCancel = (paymentStatus?: string) =>
		String(paymentStatus).toUpperCase() === PaymentStatus.PENDING;

	const canRequestReturn = (deliveryStatus?: string, returnStatus?: string) =>
		String(deliveryStatus).toUpperCase() === DeliveryStatus.DELIVERED &&
		(!returnStatus || String(returnStatus).toUpperCase() === ReturnStatus.NONE);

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

	return (
		<Box sx={{ p: 4, maxWidth: 900, width: '100%', alignSelf: 'flex-start' }}>
			<Box mb={3}>
				<Typography
					variant="h5"
					fontWeight={700}
					sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
				>
					My orders
				</Typography>
				<Typography variant="body2" sx={{ color: TEXT_MUTED, mt: 0.5 }}>
					View, pay, cancel, or request returns for your purchases.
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
						Could not load orders
					</Typography>
					<Typography variant="body2" color="text.secondary">
						{error.message}
					</Typography>
					<Button size="small" variant="outlined" sx={{ mt: 1 }} onClick={() => refetch()}>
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
					<ReceiptLongOutlinedIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
					<Typography variant="body1" color="text.secondary">
						You have no orders yet.
					</Typography>
					<Typography variant="body2" color="text.secondary" mt={0.5}>
						When you place an order, it will appear here.
					</Typography>
					<Button
						variant="contained"
						sx={{ mt: 2, bgcolor: NAVY, '&:hover': { bgcolor: NAVY_HOVER } }}
						onClick={() => router.push('/product')}
					>
						Browse products
					</Button>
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
									transition: 'box-shadow 0.2s ease, transform 0.2s ease',
									'&:hover': {
										boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
									},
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
									<ReceiptLongOutlinedIcon sx={{ fontSize: 28, color: NAVY }} />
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
									<Box mt={2} display="flex" flexWrap="wrap" gap={1}>
										<Button
											size="small"
											variant="outlined"
											onClick={() => handleOpenDetail(order._id)}
											sx={{
												borderColor: NAVY,
												color: NAVY,
												textTransform: 'none',
												fontWeight: 600,
												'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
											}}
										>
											View &amp; manage
										</Button>
										{canPayOrCancel(order.paymentStatus) && (
											<>
												<Button
													size="small"
													variant="contained"
													disabled={payLoading}
													onClick={() => handleCheckout(order._id)}
													sx={{
														bgcolor: NAVY,
														color: '#fff',
														textTransform: 'none',
														fontWeight: 600,
														'&:hover': { bgcolor: NAVY_HOVER, color: '#fff' },
														'&.Mui-disabled': { color: 'rgba(255,255,255,0.65)' },
													}}
												>
													Payment
												</Button>
												<Button
													size="small"
													color="error"
													variant="outlined"
													disabled={cancelLoading}
													onClick={() => handleCancel(order._id)}
													sx={{ textTransform: 'none', fontWeight: 600 }}
												>
													Cancel
												</Button>
											</>
										)}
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
					sx: {
						bgcolor: 'rgba(15, 23, 42, 0.45)',
						backdropFilter: 'blur(6px)',
					},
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
					Order details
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
											<Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
												Delivery address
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
											<Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
												Phone
											</Typography>
											<Typography variant="body2" sx={{ color: NAVY, mt: 0.25, fontWeight: 600 }}>
												{detailOrder.phone}
											</Typography>
										</Box>
									</Stack>
								</Stack>
							</Paper>

							<Box>
								<Typography variant="subtitle2" fontWeight={700} sx={{ color: NAVY, mb: 1.5, letterSpacing: '-0.01em' }}>
									Line items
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
												<TableCell sx={{ color: NAVY, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.25 }}>
													Product
												</TableCell>
												<TableCell align="right" sx={{ color: NAVY, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.25 }}>
													Qty
												</TableCell>
												<TableCell align="right" sx={{ color: NAVY, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.25 }}>
													Line total
												</TableCell>
												<TableCell sx={{ color: NAVY, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.25 }}>
													Delivery
												</TableCell>
												<TableCell sx={{ color: NAVY, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.25 }}>
													Return
												</TableCell>
												<TableCell align="right" sx={{ color: NAVY, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.25 }}>
													Action
												</TableCell>
											</TableRow>
										</TableHead>
										<TableBody>
											{(detailOrder.orderItems ?? []).map((it: any) => (
												<TableRow
													key={it._id}
													sx={{
														'&:nth-of-type(even)': { bgcolor: 'rgba(248, 250, 252, 0.85)' },
														'&:hover': { bgcolor: NAVY_LIGHT },
													}}
												>
													<TableCell sx={{ color: NAVY, fontWeight: 500, maxWidth: 220 }}>
														{it.productNameSnapshot || it.productId}
													</TableCell>
													<TableCell align="right" sx={{ color: NAVY }}>
														{it.itemQuantity}
													</TableCell>
													<TableCell align="right" sx={{ color: NAVY, fontWeight: 600 }}>
														{formatterStr(it.itemTotal ?? 0)}
													</TableCell>
													<TableCell sx={{ color: TEXT_MUTED, fontSize: '0.8125rem' }}>{it.deliveryStatus}</TableCell>
													<TableCell sx={{ color: TEXT_MUTED, fontSize: '0.8125rem' }}>{it.returnStatus}</TableCell>
													<TableCell align="right">
														{canRequestReturn(it.deliveryStatus, it.returnStatus) && (
															<Button
																size="small"
																onClick={() => openReturn(it._id)}
																sx={{
																	color: NAVY,
																	textTransform: 'none',
																	fontWeight: 600,
																	'&:hover': { bgcolor: NAVY_LIGHT },
																}}
															>
																Request return
															</Button>
														)}
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</TableContainer>
							</Box>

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
									Total · {formatterStr(detailOrder.orderTotal ?? 0)}
								</Typography>
							</Paper>

							{canPayOrCancel(detailOrder.paymentStatus) && (
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} justifyContent="flex-end" flexWrap="wrap">
									<Button
										variant="contained"
										disabled={payLoading}
										onClick={() => handleCheckout(detailOrder._id)}
										sx={{
											bgcolor: NAVY,
											color: '#fff',
											textTransform: 'none',
											fontWeight: 600,
											px: 2,
											'&:hover': { bgcolor: NAVY_HOVER, color: '#fff' },
											'&.Mui-disabled': { color: 'rgba(255,255,255,0.65)' },
										}}
									>
										Payment
									</Button>
									<Button
										color="error"
										variant="outlined"
										disabled={cancelLoading}
										onClick={() => handleCancel(detailOrder._id)}
										sx={{ textTransform: 'none', fontWeight: 600, px: 2 }}
									>
										Cancel order
									</Button>
								</Stack>
							)}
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

			<Dialog
				open={returnOpen}
				onClose={() => setReturnOpen(false)}
				maxWidth="sm"
				fullWidth
				PaperProps={{
					elevation: 0,
					sx: {
						borderRadius: 3,
						bgcolor: '#ffffff',
						border: `1px solid ${NAVY_BORDER}`,
						boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.18)',
						overflow: 'hidden',
					},
				}}
				BackdropProps={{ sx: { bgcolor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)' } }}
			>
				<DialogTitle
					sx={{
						bgcolor: '#fff',
						color: NAVY,
						fontWeight: 700,
						fontSize: '1.25rem',
						letterSpacing: '-0.02em',
						py: 2.5,
						px: 3,
						borderBottom: `1px solid ${NAVY_BORDER}`,
					}}
				>
					<Stack direction="row" alignItems="center" gap={1.5}>
						<Box
							sx={{
								width: 44,
								height: 44,
								borderRadius: 2,
								bgcolor: NAVY_LIGHT,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								border: `1px solid ${NAVY_BORDER}`,
							}}
						>
							<AssignmentReturnOutlinedIcon sx={{ color: NAVY, fontSize: 26 }} />
						</Box>
						<Box>
							<Typography component="span" variant="h6" sx={{ color: NAVY, fontWeight: 700, display: 'block', lineHeight: 1.3 }}>
								Request a return
							</Typography>
							<Typography variant="caption" sx={{ color: TEXT_MUTED, display: 'block', mt: 0.25 }}>
								The shop will review your request
							</Typography>
						</Box>
					</Stack>
				</DialogTitle>
				<DialogContent
					sx={{
						bgcolor: '#fff',
						px: 3,
						py: 3,
						pt: 3,
						color: NAVY,
						'&.MuiDialogContent-root': { pt: 3 },
					}}
				>
					<DialogContentText
						component="div"
						sx={{ color: TEXT_MUTED, mb: 2, fontSize: '0.9375rem', lineHeight: 1.6 }}
					>
						Please describe the issue (e.g. defective, wrong item, not as described). Clear details help the seller process your return faster.
					</DialogContentText>
					<TextField
						fullWidth
						multiline
						minRows={5}
						error={false}
						label="Reason for return"
						helperText="Add enough detail for the shop to review (required before submit)."
						value={returnReason}
						onChange={(e) => setReturnReason(e.target.value)}
						variant="outlined"
						InputLabelProps={{ shrink: true }}
						sx={returnReasonFieldSx}
					/>
				</DialogContent>
				<DialogActions
					sx={{
						bgcolor: '#fafbfc',
						borderTop: `1px solid ${NAVY_BORDER}`,
						px: 3,
						py: 2,
						gap: 1,
						justifyContent: 'flex-end',
					}}
				>
					<Button
						variant="outlined"
						onClick={() => setReturnOpen(false)}
						sx={{
							borderColor: NAVY,
							color: NAVY,
							textTransform: 'none',
							fontWeight: 600,
							px: 2.5,
							'&:hover': { borderColor: NAVY_HOVER, bgcolor: NAVY_LIGHT },
						}}
					>
						Cancel
					</Button>
					<Button
						variant="contained"
						disabled={returnLoading}
						onClick={() => submitReturn()}
						sx={{
							bgcolor: NAVY,
							color: '#fff',
							textTransform: 'none',
							fontWeight: 600,
							px: 2.5,
							'&:hover': { bgcolor: NAVY_HOVER, color: '#fff' },
							'&.Mui-disabled': { color: 'rgba(255,255,255,0.65)' },
						}}
					>
						Submit request
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default MyOrders;

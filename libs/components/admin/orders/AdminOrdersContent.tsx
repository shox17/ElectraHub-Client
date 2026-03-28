import React, { useCallback, useMemo, useRef, useState } from 'react';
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
	Select,
	Stack,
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
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import SearchIcon from '@mui/icons-material/Search';
import { useApolloClient, useLazyQuery, useMutation, useQuery } from '@apollo/client';
import {
	GET_ALL_ORDERS_BY_ADMIN,
	GET_ORDER_BY_ID_BY_ADMIN,
	GET_ORDER_BY_CODE_BY_ADMIN,
	GET_ORDER_BY_CODE_BY_ADMIN_INPUT_ARG,
} from '../../../../apollo/admin/query';
import { ADMIN_UPDATE_ORDER } from '../../../../apollo/admin/mutation';
import { OrdersInquiry } from '../../../types/order/order.input';
import { AdminOrderUpdate } from '../../../types/order/order.update';
import type { AdminNote, AdminOrder, Order } from '../../../types/order/order';
import { DeliveryStatus, OrderStatus, PaymentStatus, ReturnStatus } from '../../../enums/order.enum';
import type { Direction } from '../../../enums/common.enum';
import { formatterStr } from '../../../utils';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../../sweetAlert';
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

const defaultInquiry: OrdersInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: 'DESC' as unknown as Direction,
	search: {},
};

/** Quick filters (subset); use dropdowns below for any status */
const QUICK_STATUS: Array<'ALL' | OrderStatus> = [
	'ALL',
	OrderStatus.PENDING,
	OrderStatus.PROCESSING,
	OrderStatus.SHIPPED,
	OrderStatus.DELIVERED,
	OrderStatus.CANCELLED,
	OrderStatus.RETURN_REQUESTED,
	OrderStatus.REFUNDED,
];

function statusLabel(s: string) {
	return s.replace(/_/g, ' ');
}

function normalizeOrderLookup(s: string) {
	return s.replace(/\s+/g, '').toUpperCase();
}

const AdminOrdersContent = () => {
	const client = useApolloClient();
	const [inquiry, setInquiry] = useState<OrdersInquiry>(defaultInquiry);
	const [searchCode, setSearchCode] = useState('');

	const [dialogOpen, setDialogOpen] = useState(false);
	const [listOrder, setListOrder] = useState<Order | null>(null);
	const [detailOrder, setDetailOrder] = useState<Order | null>(null);
	const [editStatus, setEditStatus] = useState<OrderStatus>(OrderStatus.PENDING);

	/** Bumped on each open/close so late lazy-query results never toast or setState after the user closed Manage. */
	const manageDetailSessionRef = useRef(0);

	const { data, loading, error: queryError, refetch } = useQuery(GET_ALL_ORDERS_BY_ADMIN, {
		fetchPolicy: 'cache-and-network',
		variables: { input: inquiry },
		notifyOnNetworkStatusChange: true,
	});

	const [fetchOrderById, { loading: loadingDetail }] = useLazyQuery(GET_ORDER_BY_ID_BY_ADMIN, {
		fetchPolicy: 'cache-and-network',
	});

	const [adminUpdateOrder, { loading: saving }] = useMutation(ADMIN_UPDATE_ORDER);
	const [codeSearchLoading, setCodeSearchLoading] = useState(false);

	const orders: Order[] = data?.getAllOrdersByAdmin?.list ?? [];
	const total = data?.getAllOrdersByAdmin?.metaCounter?.[0]?.total ?? 0;

	const applyQuickTab = useCallback((next: 'ALL' | OrderStatus) => {
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.orderStatus;
			else search.orderStatus = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const paymentSelectValue = inquiry.search?.paymentStatus ?? 'ALL';
	const deliverySelectValue = inquiry.search?.deliveryStatus ?? 'ALL';
	const returnSelectValue = inquiry.search?.returnStatus ?? 'ALL';
	const orderStatusSelectValue = inquiry.search?.orderStatus ?? 'ALL';

	const quickButtonActive = useCallback(
		(key: 'ALL' | OrderStatus) =>
			key === 'ALL' ? !inquiry.search?.orderStatus : inquiry.search?.orderStatus === key,
		[inquiry.search?.orderStatus],
	);

	const openManageFromSearch = useCallback(
		(o: Order) => {
			const session = ++manageDetailSessionRef.current;
			setListOrder(o);
			setDetailOrder(null);
			setEditStatus(o.orderStatus);
			setDialogOpen(true);
			fetchOrderById({
				variables: { input: o._id },
				onCompleted: (d) => {
					if (session !== manageDetailSessionRef.current) return;
					const ord = d?.getOrderByIdByAdmin;
					if (ord) {
						setDetailOrder(ord as Order);
						setEditStatus(ord.orderStatus);
					}
				},
				onError: async (e) => {
					if (session !== manageDetailSessionRef.current) return;
					await sweetErrorHandling(e);
				},
			});
		},
		[fetchOrderById],
	);

	const openManage = (order: Order) => openManageFromSearch(order);

	const closeDialog = () => {
		manageDetailSessionRef.current += 1;
		setDialogOpen(false);
		setListOrder(null);
		setDetailOrder(null);
	};

	const displayOrder: Order | null = detailOrder ?? listOrder;

	/** Resolve by code: current table → dedicated query → paginated list (handles schema/API quirks). */
	const searchByCode = async () => {
		const raw = searchCode.trim();
		if (!raw) {
			await sweetErrorHandling(new Error('Enter an order code.'));
			return;
		}
		const wanted = normalizeOrderLookup(raw);

		const matchInList = (list: Order[]) =>
			list.find((o) => normalizeOrderLookup(o.orderCode || '') === wanted || o._id === raw);

		const fromPage = matchInList(orders);
		if (fromPage) {
			openManageFromSearch(fromPage);
			return;
		}

		setCodeSearchLoading(true);
		try {
			try {
				let o: Order | null | undefined;
				try {
					const r = await client.query({
						query: GET_ORDER_BY_CODE_BY_ADMIN,
						variables: { input: raw },
						fetchPolicy: 'cache-and-network',
					});
					o = r.data?.getOrderByCodeByAdmin as Order | undefined;
				} catch {
					const r2 = await client.query({
						query: GET_ORDER_BY_CODE_BY_ADMIN_INPUT_ARG,
						variables: { input: raw },
						fetchPolicy: 'cache-and-network',
					});
					o = r2.data?.getOrderByCodeByAdmin as Order | undefined;
				}
				if (o?._id) {
					openManageFromSearch(o);
					return;
				}
			} catch {
				/* fall back to scanning list */
			}

			const pageSize = 80;
			const maxPages = 50;
			const listInquiry: OrdersInquiry = {
				page: 1,
				limit: pageSize,
				sort: 'createdAt',
				direction: 'DESC' as unknown as Direction,
				search: {},
			};

			for (let page = 1; page <= maxPages; page++) {
				const { data, error } = await client.query({
					query: GET_ALL_ORDERS_BY_ADMIN,
					variables: { input: { ...listInquiry, page } },
					fetchPolicy: 'cache-and-network',
				});
				if (error) throw error;
				const list: Order[] = data?.getAllOrdersByAdmin?.list ?? [];
				const found = matchInList(list);
				if (found) {
					openManageFromSearch(found);
					return;
				}
				const total = data?.getAllOrdersByAdmin?.metaCounter?.[0]?.total ?? 0;
				if (page * pageSize >= total) break;
			}

			await sweetErrorHandling(new Error('No order found for this code.'));
		} catch (e) {
			await sweetErrorHandling(e);
		} finally {
			setCodeSearchLoading(false);
		}
	};

	const saveOrder = async () => {
		if (!displayOrder) return;
		const id = displayOrder._id;
		const base: AdminOrderUpdate = { orderStatus: editStatus };

		try {
			try {
				await adminUpdateOrder({
					variables: { input: { _id: id, ...base } as AdminOrderUpdate },
				});
			} catch (firstErr) {
				try {
					await adminUpdateOrder({
						variables: { input: { orderId: id, ...base } as AdminOrderUpdate },
					});
				} catch {
					throw firstErr;
				}
			}

			await refetch();
			await sweetMixinSuccessAlert('Order updated', 1400);
			closeDialog();
		} catch (e) {
			await sweetErrorHandling(e);
		}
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

	const itemCount = (o: Order) => o.orderItems?.length ?? 0;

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
						Orders
					</Typography>
					<Typography variant="body2" sx={{ color: ADMIN_NAVY, maxWidth: 720, opacity: 0.92 }}>
						Filter by workflow status, payment, delivery, or return. <strong>Manage</strong> opens the order and lets you update{' '}
						<strong>order status</strong> only. Search by <strong>order code</strong> to open any order.
					</Typography>
				</Box>

				<Stack direction="row" flexWrap="wrap" gap={1}>
					{QUICK_STATUS.map((key) => (
						<Button key={key} size="small" variant="contained" onClick={() => applyQuickTab(key)} sx={navyFilterButtonSx(quickButtonActive(key))}>
							{key === 'ALL' ? 'All orders' : statusLabel(key)}
						</Button>
					))}
				</Stack>

				<Box sx={{ ...adminShellPaperSx, p: { xs: 2, sm: 2.5 } }}>
					<Stack spacing={2.5}>
						<Box
							sx={{
								display: 'flex',
								flexDirection: { xs: 'column', sm: 'row' },
								flexWrap: 'wrap',
								alignItems: { xs: 'stretch', sm: 'flex-end' },
								gap: { xs: 2.5, sm: 3 },
							}}
						>
							<FormControl
								size="small"
								sx={{
									minWidth: { xs: '100%', sm: 200 },
									maxWidth: { xs: '100%', sm: 260 },
									flex: { sm: '0 0 auto' },
									...navyOutlinedFieldSx,
								}}
							>
								<InputLabel id="ord-pay">Payment</InputLabel>
								<Select
									labelId="ord-pay"
									label="Payment"
									value={paymentSelectValue}
									error={false}
									onChange={(e) => {
										const v = e.target.value as 'ALL' | PaymentStatus;
										setInquiry((prev) => {
											const search = { ...prev.search };
											if (v === 'ALL') delete search.paymentStatus;
											else search.paymentStatus = v;
											return { ...prev, page: 1, search };
										});
									}}
								>
									<MenuItem value="ALL">All payments</MenuItem>
									{Object.values(PaymentStatus).map((p) => (
										<MenuItem key={p} value={p} sx={{ color: ADMIN_NAVY }}>
											{p}
										</MenuItem>
									))}
								</Select>
							</FormControl>
							<FormControl
								size="small"
								sx={{
									minWidth: { xs: '100%', sm: 200 },
									maxWidth: { xs: '100%', sm: 260 },
									flex: { sm: '0 0 auto' },
									...navyOutlinedFieldSx,
								}}
							>
								<InputLabel id="ord-del">Delivery</InputLabel>
								<Select
									labelId="ord-del"
									label="Delivery"
									value={deliverySelectValue}
									error={false}
									onChange={(e) => {
										const v = e.target.value as 'ALL' | DeliveryStatus;
										setInquiry((prev) => {
											const search = { ...prev.search };
											if (v === 'ALL') delete search.deliveryStatus;
											else search.deliveryStatus = v;
											return { ...prev, page: 1, search };
										});
									}}
								>
									<MenuItem value="ALL">All delivery</MenuItem>
									{Object.values(DeliveryStatus).map((p) => (
										<MenuItem key={p} value={p} sx={{ color: ADMIN_NAVY }}>
											{p}
										</MenuItem>
									))}
								</Select>
							</FormControl>
							<FormControl
								size="small"
								sx={{
									minWidth: { xs: '100%', sm: 200 },
									maxWidth: { xs: '100%', sm: 260 },
									flex: { sm: '0 0 auto' },
									...navyOutlinedFieldSx,
								}}
							>
								<InputLabel id="ord-ret">Return</InputLabel>
								<Select
									labelId="ord-ret"
									label="Return"
									value={returnSelectValue}
									error={false}
									onChange={(e) => {
										const v = e.target.value as 'ALL' | ReturnStatus;
										setInquiry((prev) => {
											const search = { ...prev.search };
											if (v === 'ALL') delete search.returnStatus;
											else search.returnStatus = v;
											return { ...prev, page: 1, search };
										});
									}}
								>
									<MenuItem value="ALL">All returns</MenuItem>
									{Object.values(ReturnStatus).map((p) => (
										<MenuItem key={p} value={p} sx={{ color: ADMIN_NAVY }}>
											{p}
										</MenuItem>
									))}
								</Select>
							</FormControl>
						</Box>

						<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'flex-end' }}>
							<TextField
								size="small"
								label="Order code"
								placeholder="Exact code…"
								value={searchCode}
								onChange={(e) => setSearchCode(e.target.value)}
								onKeyDown={(e) => e.key === 'Enter' && searchByCode()}
								sx={{ ...navyOutlinedFieldSx, flex: 1, maxWidth: { sm: 360 } }}
							/>
							<Button
								variant="contained"
								startIcon={<SearchIcon sx={{ color: '#fff' }} />}
								onClick={searchByCode}
								disabled={codeSearchLoading}
								sx={navyContainedButtonSx}
							>
								Find order
							</Button>
						</Stack>

						<FormControl fullWidth size="small" sx={{ maxWidth: { sm: 400 }, ...navyOutlinedFieldSx }}>
							<InputLabel id="ord-any-status">Any order status</InputLabel>
							<Select
								labelId="ord-any-status"
								label="Any order status"
								value={orderStatusSelectValue}
								error={false}
								onChange={(e) => {
									const v = e.target.value as string;
									if (v === 'ALL') {
										setInquiry((prev) => {
											const search = { ...prev.search };
											delete search.orderStatus;
											return { ...prev, page: 1, search };
										});
									} else {
										const os = v as OrderStatus;
										setInquiry((prev) => ({
											...prev,
											page: 1,
											search: { ...prev.search, orderStatus: os },
										}));
									}
								}}
							>
								<MenuItem value="ALL">All (use quick buttons or pick one)</MenuItem>
								{Object.values(OrderStatus).map((s) => (
									<MenuItem key={s} value={s} sx={{ color: ADMIN_NAVY }}>
										{s}
									</MenuItem>
								))}
							</Select>
						</FormControl>

						{queryError ?
							<Typography variant="caption" sx={{ color: 'error.main' }}>
								Request failed: {queryError.message}
							</Typography>
						:	null}
					</Stack>
				</Box>

				<Box sx={adminShellPaperSx}>
					{loading && orders.length === 0 ?
						<Stack alignItems="center" py={8}>
							<CircularProgress sx={{ color: ADMIN_NAVY }} />
						</Stack>
					:	<>
							<TableContainer>
								<Table size="small" sx={{ minWidth: 1080 }}>
									<TableHead>
										<TableRow sx={{ bgcolor: 'rgba(30, 58, 95, 0.06)' }}>
											<TableCell sx={tableHeadNavySx}>Order code</TableCell>
											<TableCell sx={tableHeadNavySx}>Customer</TableCell>
											<TableCell sx={tableHeadNavySx}>Phone</TableCell>
											<TableCell sx={tableHeadNavySx} align="right">
												Total (KRW)
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Payment
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Status
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Items
											</TableCell>
											<TableCell sx={tableHeadNavySx}>Placed</TableCell>
											<TableCell sx={{ ...tableHeadNavySx, textAlign: 'right', minWidth: 120, whiteSpace: 'nowrap' }}>Actions</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{orders.length === 0 ?
											<TableRow>
												<TableCell colSpan={9} align="center" sx={{ py: 6, color: ADMIN_NAVY }}>
													{queryError ? 'Could not load orders.' : 'No orders found.'}
												</TableCell>
											</TableRow>
										:	orders.map((order, i) => {
												const stripe = i % 2 === 1 ? 'rgba(248, 250, 252, 0.95)' : '#fff';
												return (
													<TableRow
														key={order._id}
														sx={{
															bgcolor: stripe,
															'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.04)' },
															'&:last-child td': { borderBottom: 0 },
														}}
													>
														<TableCell>
															<Tooltip title={order.orderCode || order._id}>
																<Typography sx={{ fontWeight: 700, fontFamily: 'ui-monospace, monospace', fontSize: 13 }}>
																	{order.orderCode || truncateId(order._id)}
																</Typography>
															</Tooltip>
														</TableCell>
														<TableCell sx={{ fontWeight: 600 }}>{order.memberData?.memberNick ?? '—'}</TableCell>
														<TableCell>{order.phone ?? order.memberData?.memberPhone ?? '—'}</TableCell>
														<TableCell align="right" sx={{ fontWeight: 700 }}>
															₩ {formatterStr(order.orderTotal ?? 0)}
														</TableCell>
														<TableCell align="center">
															<Chip
																label={order.paymentStatus ?? '—'}
																size="small"
																sx={{ fontWeight: 600, fontSize: 10, borderColor: ADMIN_NAVY, color: ADMIN_NAVY }}
																variant="outlined"
															/>
														</TableCell>
														<TableCell align="center">
															<Chip
																label={statusLabel(order.orderStatus ?? '')}
																size="small"
																sx={{ fontWeight: 600, fontSize: 10, bgcolor: 'rgba(30,58,95,0.08)', color: ADMIN_NAVY }}
															/>
														</TableCell>
														<TableCell align="center">{itemCount(order)}</TableCell>
														<TableCell sx={{ fontSize: 13, opacity: 0.9 }}>
															{order.createdAt ? new Date(order.createdAt).toLocaleString() : '—'}
														</TableCell>
														<TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
															<Button
																size="small"
																variant="contained"
																startIcon={<EditRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />}
																onClick={() => openManage(order)}
																sx={{ ...navyContainedButtonSx, minWidth: 0, px: 1.25, py: 0.5, fontSize: 12 }}
															>
																Manage
															</Button>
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

			<Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="md" scroll="paper" PaperProps={{ sx: { borderRadius: 2, color: ADMIN_NAVY } }}>
				<DialogTitle sx={{ fontWeight: 800, color: ADMIN_NAVY }}>Order</DialogTitle>
				{displayOrder ?
					<>
						<DialogContent dividers sx={{ pt: 1 }}>
							<Stack spacing={2}>
								{loadingDetail && !detailOrder ?
									<Stack direction="row" alignItems="center" spacing={1} sx={{ py: 0.5 }}>
										<CircularProgress size={22} sx={{ color: ADMIN_NAVY }} />
										<Typography variant="body2" sx={{ color: ADMIN_NAVY, opacity: 0.9 }}>
											Loading full order…
										</Typography>
									</Stack>
								:	null}
								<Typography variant="body2" sx={{ wordBreak: 'break-all', opacity: 0.85 }}>
									<strong>Code:</strong> {displayOrder.orderCode} · <strong>ID:</strong> {displayOrder._id}
								</Typography>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<Typography variant="body2">
										<strong>Customer:</strong> {displayOrder.memberData?.memberNick ?? '—'}
									</Typography>
									<Typography variant="body2">
										<strong>Phone:</strong> {displayOrder.phone ?? displayOrder.memberData?.memberPhone ?? '—'}
									</Typography>
								</Stack>
								<Typography variant="body2">
									<strong>Address:</strong> {displayOrder.deliveryAddress || '—'}
								</Typography>
								<Stack direction="row" flexWrap="wrap" gap={1}>
									<Chip size="small" label={`Total ₩${formatterStr(displayOrder.orderTotal ?? 0)}`} sx={{ color: ADMIN_NAVY, borderColor: ADMIN_NAVY }} variant="outlined" />
									<Chip size="small" label={`Payment: ${displayOrder.paymentStatus}`} sx={{ color: ADMIN_NAVY, borderColor: ADMIN_NAVY }} variant="outlined" />
								</Stack>

								<Typography variant="subtitle2" sx={{ fontWeight: 800, color: ADMIN_NAVY, pt: 1 }}>
									Line items
								</Typography>
								<TableContainer sx={{ border: `1px solid ${ADMIN_BORDER}`, borderRadius: 1, maxHeight: 220 }}>
									<Table size="small" stickyHeader>
										<TableHead>
											<TableRow>
												<TableCell sx={{ fontWeight: 700, color: ADMIN_NAVY }}>Product</TableCell>
												<TableCell sx={{ fontWeight: 700, color: ADMIN_NAVY }} align="right">
													Qty
												</TableCell>
												<TableCell sx={{ fontWeight: 700, color: ADMIN_NAVY }} align="right">
													Line
												</TableCell>
											</TableRow>
										</TableHead>
										<TableBody>
											{(displayOrder.orderItems ?? []).length === 0 ?
												<TableRow>
													<TableCell colSpan={3} align="center">
														No items
													</TableCell>
												</TableRow>
											:	(displayOrder.orderItems ?? []).map((it) => (
													<TableRow key={it._id}>
														<TableCell sx={{ maxWidth: 280 }}>{it.productNameSnapshot ?? it.productId}</TableCell>
														<TableCell align="right">{it.itemQuantity}</TableCell>
														<TableCell align="right">₩ {formatterStr(it.itemTotal ?? 0)}</TableCell>
													</TableRow>
												))
											}
										</TableBody>
									</Table>
								</TableContainer>

								<Divider sx={{ borderColor: ADMIN_BORDER }} />
								<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
									<InputLabel>Order status</InputLabel>
									<Select
										label="Order status"
										value={editStatus}
										error={false}
										onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
									>
										{Object.values(OrderStatus).map((s) => (
											<MenuItem key={s} value={s} sx={{ color: ADMIN_NAVY }}>
												{s}
											</MenuItem>
										))}
									</Select>
								</FormControl>
							</Stack>
						</DialogContent>
						<DialogActions sx={{ px: 3, py: 2, flexShrink: 0 }}>
							<Button type="button" onClick={closeDialog} sx={{ textTransform: 'none', color: 'text.secondary' }}>
								Close
							</Button>
							<Button type="button" variant="contained" onClick={saveOrder} disabled={saving || loadingDetail} sx={navyContainedButtonSx}>
								{saving ? 'Saving…' : 'Save changes'}
							</Button>
						</DialogActions>
					</>
				:	null}
			</Dialog>
		</Box>
	);
};

function truncateId(id: string) {
	if (id.length <= 12) return id;
	return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

export default AdminOrdersContent;

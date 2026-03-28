import React, { useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import {
	Box,
	Button,
	CircularProgress,
	Container,
	Divider,
	Grid,
	Paper,
	Stack,
	TextField,
	Typography,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Link from 'next/link';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import useBasket from '../../libs/hooks/useBasket';
import { userVar } from '../../apollo/store';
import type { CartItem } from '../../libs/types/cart/cart';
import { clearBuyNowItems, loadBuyNowItems } from '../../libs/utils/buyNowCheckout';
import { Messages } from '../../libs/config';
import { sweetErrorHandling, sweetPostOrderConfirmAlert, sweetTopSuccessAlert } from '../../libs/sweetAlert';
import { CANCEL_ORDER, CHECKOUT_ORDER, CREATE_ORDER } from '../../apollo/user/mutation';
import { GET_MY_ORDER } from '../../apollo/user/query';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { formatterStr } from '../../libs/utils';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_BORDER = 'rgba(30, 58, 95, 0.18)';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const TEXT_MUTED = '#64748b';
const SHIPPING_FREE_THRESHOLD = 500000;
const SHIPPING_COST = 3000;

/** Match MyProfile / account forms: outlined inputs, navy focus ring */
const fieldSx = {
	bgcolor: '#fff',
	'& .MuiInputLabel-root': { color: NAVY },
	'& .MuiInputLabel-root.Mui-focused': { color: NAVY },
	'& .MuiInputBase-input': { color: NAVY },
	'& .MuiInputBase-input::placeholder': { color: NAVY, opacity: 0.55 },
	'& .MuiFormHelperText-root': { color: TEXT_MUTED },
	'& .MuiOutlinedInput-root': {
		height: 'auto',
		minHeight: 48,
		'& .MuiOutlinedInput-notchedOutline': {
			borderColor: NAVY_BORDER,
			top: 0,
		},
		'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
		'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
		'&.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
	},
} as const;

const cardSx = {
	p: 3,
	borderRadius: 2,
	borderColor: NAVY_BORDER,
	bgcolor: '#ffffff',
};

/** Static demo payment values — display only, not submitted */
const DEMO_CARD = {
	number: '1234 5678 9012 3456',
	expiry: '12/25',
	cvv: '123',
	name: 'John Doe',
};

export const getStaticProps = async ({ locale }: { locale?: string }) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'en', ['common'])),
	},
});

const CheckoutPage: NextPage = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const { cartItems, onDeleteAll } = useBasket();
	const [deliveryAddress, setDeliveryAddress] = useState('');
	const [phone, setPhone] = useState('');
	/** Loaded from sessionStorage when URL has `?buyNow=1` — isolated from main cart */
	const [buyNowItems, setBuyNowItems] = useState<CartItem[] | null>(null);
	const [createOrder, { loading: orderLoading }] = useMutation(CREATE_ORDER);
	const [checkoutOrder, { loading: checkoutLoading }] = useMutation(CHECKOUT_ORDER);
	const [cancelOrder, { loading: cancelLoading }] = useMutation(CANCEL_ORDER);

	const orderId = useMemo(() => {
		const q = router.query.orderId;
		if (typeof q === 'string' && q) return q;
		if (Array.isArray(q) && q[0]) return q[0];
		return undefined;
	}, [router.query.orderId]);

	const isBuyNowUrl = router.query.buyNow === '1' || router.query.buyNow === 'true';

	useEffect(() => {
		if (!router.isReady || orderId) {
			setBuyNowItems(null);
			return;
		}
		if (!isBuyNowUrl) {
			setBuyNowItems(null);
			return;
		}
		setBuyNowItems(loadBuyNowItems());
	}, [router.isReady, isBuyNowUrl, orderId]);

	const isBuyNowFlow = Boolean(isBuyNowUrl && buyNowItems !== null && buyNowItems.length > 0);

	const buyNowHydrating = Boolean(isBuyNowUrl && buyNowItems === null && router.isReady && !orderId);

	/**
	 * Line items for this checkout: if URL has buyNow, use session snapshot only (never mix with cart).
	 * Empty snapshot → dedicated empty state, not “full cart”.
	 */
	const checkoutItems = useMemo(() => {
		if (orderId) return [];
		if (isBuyNowUrl) {
			if (buyNowItems === null) return [];
			return buyNowItems;
		}
		return cartItems;
	}, [orderId, isBuyNowUrl, buyNowItems, cartItems]);

	const {
		data: orderData,
		loading: orderQueryLoading,
		error: orderQueryError,
	} = useQuery(GET_MY_ORDER, {
		variables: { input: orderId ?? '' },
		skip: !orderId || !user?._id,
		fetchPolicy: 'cache-and-network',
	});

	const order = orderData?.getMyOrder;

	useEffect(() => {
		if (!user?._id) router.push('/account/join').then();
	}, [user?._id, router]);

	// Prefill from profile when creating order on this page (no orderId yet)
	useEffect(() => {
		if (orderId) return;
		setDeliveryAddress(String(user?.memberAddress ?? '').trim());
		setPhone(String(user?.memberPhone ?? '').trim());
	}, [orderId, user?.memberAddress, user?.memberPhone]);

	// When viewing an existing order, sync fields from API (still editable)
	useEffect(() => {
		if (!orderId || !order) return;
		setDeliveryAddress(order.deliveryAddress ?? '');
		setPhone(order.phone ?? '');
	}, [orderId, order]);

	const itemsPrice = checkoutItems.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
	const shippingCost = itemsPrice >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_COST;
	const totalPrice = itemsPrice + shippingCost;
	const totalItems = checkoutItems.reduce((sum, item) => sum + item.quantity, 0);

	const summaryFromCart = {
		items: totalItems,
		subtotal: itemsPrice,
		shipping: shippingCost,
		total: totalPrice,
	};

	const summaryFromOrder = order
		? {
				items: order.orderItems?.reduce(
					(s: number, it: { itemQuantity?: number }) => s + (it.itemQuantity ?? 0),
					0
				) ?? 0,
				subtotal: order.orderSubtotal ?? 0,
				shipping: (order.orderTotal ?? 0) - (order.orderSubtotal ?? 0),
				total: order.orderTotal ?? 0,
			}
		: null;

	const displaySummary = orderId && summaryFromOrder ? summaryFromOrder : summaryFromCart;

	/** Mongo _id for mutations/URL; orderCode is the customer-facing code (e.g. RKT08KM). */
	const getOrCreateOrderContext = async (): Promise<{ id: string; orderCode: string } | null> => {
		if (orderId) {
			const code = order?.orderCode?.trim() || orderId;
			return { id: orderId, orderCode: code };
		}

		try {
			if (!user?._id) {
				await sweetErrorHandling(new Error(Messages.error2));
				return null;
			}
			if (checkoutItems.length === 0) {
				await sweetErrorHandling(new Error('Your cart is empty'));
				return null;
			}
			if (!deliveryAddress.trim()) {
				await sweetErrorHandling(new Error('Please enter your delivery address'));
				return null;
			}
			if (!phone.trim()) {
				await sweetErrorHandling(new Error('Please enter your phone number'));
				return null;
			}

			const { data } = await createOrder({
				variables: {
					input: {
						items: checkoutItems.map((item) => ({ productId: item._id, quantity: item.quantity })),
						deliveryAddress: deliveryAddress.trim(),
						phone: phone.trim(),
					},
				},
			});

			const created = data?.createOrder;
			const newOrderId = created?._id ?? null;
			if (!newOrderId) return null;
			if (isBuyNowFlow) {
				clearBuyNowItems();
			} else {
				onDeleteAll();
			}
			const newCode = (created?.orderCode && String(created.orderCode).trim()) || newOrderId;
			return { id: newOrderId, orderCode: newCode };
		} catch (err: unknown) {
			console.error(err);
			await sweetErrorHandling(err);
			return null;
		}
	};

	const goToMyOrders = () =>
		router.push({ pathname: '/mypage', query: { category: 'myOrders' } });

	/** Creates order (if needed), then modal with human orderCode + total; always leaves checkout for My page → My orders. */
	const handleConfirm = async () => {
		try {
			const totalSnapshot = displaySummary.total;
			const ctx = await getOrCreateOrderContext();
			if (!ctx) return;

			const { id, orderCode: codeForPopup } = ctx;

			await router.replace({ pathname: '/checkout', query: { orderId: id } }, undefined, { shallow: true });

			const choice = await sweetPostOrderConfirmAlert({
				orderCode: codeForPopup,
				totalFormatted: `₩ ${formatterStr(totalSnapshot)}`,
			});

			if (choice === 'pay') {
				try {
					await checkoutOrder({ variables: { input: id } });
					await sweetTopSuccessAlert('Payment completed.', 2000);
				} catch (payErr: unknown) {
					console.error(payErr);
					await sweetErrorHandling(payErr);
				}
			} else if (choice === 'cancel' && user?._id) {
				try {
					await cancelOrder({ variables: { input: { orderId: id } } });
					await sweetTopSuccessAlert('Order cancelled.', 1800);
				} catch (cancelErr: unknown) {
					console.error(cancelErr);
					await sweetErrorHandling(cancelErr);
				}
			}

			await goToMyOrders();
		} catch (err: unknown) {
			console.error(err);
			await sweetErrorHandling(err);
		}
	};

	const confirmBusy = orderLoading || checkoutLoading || cancelLoading;

	if (!user?._id) return null;

	if (!router.isReady) {
		return (
			<Box sx={{ py: 10, display: 'flex', justifyContent: 'center', minHeight: 400 }}>
				<CircularProgress sx={{ color: NAVY }} />
			</Box>
		);
	}

	if (orderId && orderQueryLoading) {
		return (
			<Box sx={{ py: 10, display: 'flex', justifyContent: 'center', minHeight: 400 }}>
				<CircularProgress sx={{ color: NAVY }} />
			</Box>
		);
	}

	if (orderId && orderQueryError) {
		return (
			<Box sx={{ py: 6, minHeight: 400 }}>
				<Container maxWidth="sm">
					<Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
						<Typography color="error" gutterBottom>
							{orderQueryError.message}
						</Typography>
						<Button component={Link} href="/product" variant="contained" sx={{ mt: 2, bgcolor: NAVY }}>
							Back to shop
						</Button>
					</Paper>
				</Container>
			</Box>
		);
	}

	if (orderId && !order && !orderQueryLoading) {
		return (
			<Box sx={{ py: 6, minHeight: 400 }}>
				<Container maxWidth="sm">
					<Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
						<Typography gutterBottom>Order not found.</Typography>
						<Button component={Link} href="/mypage" variant="contained" sx={{ bgcolor: NAVY }}>
							My page
						</Button>
					</Paper>
				</Container>
			</Box>
		);
	}

	if (buyNowHydrating) {
		return (
			<Box sx={{ py: 10, display: 'flex', justifyContent: 'center', minHeight: 400 }}>
				<CircularProgress sx={{ color: NAVY }} />
			</Box>
		);
	}

	const showBuyNowExpired =
		!orderId && isBuyNowUrl && buyNowItems !== null && buyNowItems.length === 0 && !orderLoading;

	if (showBuyNowExpired) {
		return (
			<Box sx={{ py: 6, minHeight: 400 }}>
				<Container maxWidth="sm">
					<Paper variant="outlined" sx={{ p: 6, textAlign: 'center' }}>
						<ShoppingCartIcon sx={{ fontSize: 80, color: 'action.disabled', mb: 2 }} />
						<Typography variant="h6" gutterBottom>
							Buy now link expired
						</Typography>
						<Typography color="text.secondary" sx={{ mb: 3 }}>
							Open the product again and tap <strong>Buy now</strong>, or use your cart to check out multiple items.
						</Typography>
						<Button component={Link} href="/product" variant="contained" size="large" sx={{ bgcolor: NAVY, '&:hover': { bgcolor: NAVY_HOVER } }}>
							Browse products
						</Button>
					</Paper>
				</Container>
			</Box>
		);
	}

	const showEmptyCart = !orderId && !isBuyNowUrl && cartItems.length === 0 && !orderLoading;

	if (showEmptyCart) {
		return (
			<Box sx={{ py: 6, minHeight: 400 }}>
				<Container maxWidth="sm">
					<Paper variant="outlined" sx={{ p: 6, textAlign: 'center' }}>
						<ShoppingCartIcon sx={{ fontSize: 80, color: 'action.disabled', mb: 2 }} />
						<Typography variant="h6" gutterBottom>
							Your cart is empty
						</Typography>
						<Typography color="text.secondary" sx={{ mb: 3 }}>
							Add products from the catalog to place an order
						</Typography>
						<Button component={Link} href="/product" variant="contained" size="large" sx={{ bgcolor: NAVY, '&:hover': { bgcolor: NAVY_HOVER } }}>
							Continue Shopping
						</Button>
					</Paper>
				</Container>
			</Box>
		);
	}

	return (
		<Box sx={{ py: { xs: 3, md: 5 }, minHeight: 400, bgcolor: '#f8fafc' }}>
			<Container maxWidth="lg">
				<Grid container spacing={{ xs: 3, md: 4 }}>
					<Grid item xs={12} md={7}>
						<Stack spacing={3}>
							<Paper variant="outlined" sx={cardSx}>
								<Typography
									variant="h6"
									component="h2"
									sx={{
										color: NAVY,
										fontWeight: 800,
										fontSize: { xs: '1.25rem', sm: '1.4rem' },
										mb: 2.5,
										letterSpacing: '-0.02em',
									}}
								>
									Shipping details
								</Typography>
								<TextField
									fullWidth
									variant="outlined"
									label="Street address"
									required
									value={deliveryAddress}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDeliveryAddress(e.target.value)}
									placeholder="Street, building, unit, city, postal code"
									size="medium"
									sx={{ ...fieldSx, mb: 2.5 }}
								/>
								<TextField
									fullWidth
									variant="outlined"
									label="Mobile phone"
									required
									value={phone}
									onChange={(e) => setPhone(e.target.value)}
									placeholder="e.g. 010-0000-0000"
									size="medium"
									sx={fieldSx}
								/>
							</Paper>

							<Paper variant="outlined" sx={cardSx}>
								<Typography
									variant="h6"
									component="h2"
									sx={{
										color: NAVY,
										fontWeight: 800,
										fontSize: { xs: '1.25rem', sm: '1.4rem' },
										mb: 2.5,
										letterSpacing: '-0.02em',
									}}
								>
									Payment method
								</Typography>
								<Stack
									direction="row"
									spacing={2}
									useFlexGap
									flexWrap="wrap"
									justifyContent="center"
									alignItems="center"
									sx={{ mb: 3, columnGap: 2, rowGap: 1.5 }}
								>
									{['master-card', 'paypal-card', 'visa-card', 'western-card'].map((name) => (
										<Box
											key={name}
											component="img"
											src={`/img/icons/${name}.svg`}
											alt=""
											sx={{ height: 32, width: 'auto', objectFit: 'contain' }}
										/>
									))}
								</Stack>
								<Stack spacing={2}>
									<TextField
										fullWidth
										variant="outlined"
										label="Card number"
										value={DEMO_CARD.number}
										InputProps={{ readOnly: true }}
										sx={fieldSx}
									/>
									<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
										<TextField
											fullWidth
											variant="outlined"
											label="Expiry (MM/YY)"
											value={DEMO_CARD.expiry}
											InputProps={{ readOnly: true }}
											sx={fieldSx}
										/>
										<TextField
											fullWidth
											variant="outlined"
											label="CVV"
											value={DEMO_CARD.cvv}
											InputProps={{ readOnly: true }}
											sx={fieldSx}
										/>
									</Stack>
									<TextField
										fullWidth
										variant="outlined"
										label="Name on card"
										value={DEMO_CARD.name}
										InputProps={{ readOnly: true }}
										sx={fieldSx}
									/>
								</Stack>
							</Paper>
						</Stack>
					</Grid>

					<Grid item xs={12} md={5}>
						<Paper
							variant="outlined"
							sx={{
								...cardSx,
								p: 3,
								position: { md: 'sticky' },
								top: 24,
							}}
						>
							<Typography
								variant="h6"
								component="h2"
								sx={{
									color: NAVY,
									fontWeight: 800,
									fontSize: { xs: '1.25rem', sm: '1.4rem' },
									mb: isBuyNowFlow ? 0.5 : 2,
									letterSpacing: '-0.02em',
								}}
							>
								Order summary
							</Typography>
							{isBuyNowFlow ?
								<Typography variant="caption" sx={{ display: 'block', color: TEXT_MUTED, mb: 2, lineHeight: 1.45 }}>
									Checking out this item only. Items already in your cart stay in your cart.
								</Typography>
							:	null}
							<Stack spacing={1.25}>
								<Stack direction="row" justifyContent="space-between" alignItems="baseline">
									<Typography variant="body2" sx={{ color: TEXT_MUTED }}>
										Line items
									</Typography>
									<Typography variant="body2" fontWeight={600} sx={{ color: NAVY }}>
										{displaySummary.items}
									</Typography>
								</Stack>
								<Stack direction="row" justifyContent="space-between" alignItems="baseline">
									<Typography variant="body2" sx={{ color: TEXT_MUTED }}>
										Subtotal
									</Typography>
									<Typography variant="body2" fontWeight={600} sx={{ color: NAVY }}>
										₩ {formatterStr(displaySummary.subtotal)}
									</Typography>
								</Stack>
								<Stack direction="row" justifyContent="space-between" alignItems="baseline">
									<Typography variant="body2" sx={{ color: TEXT_MUTED }}>
										Delivery
									</Typography>
									<Typography variant="body2" fontWeight={600} sx={{ color: NAVY }}>
										{orderId && summaryFromOrder
											? displaySummary.shipping === 0
												? 'Free'
												: `₩ ${formatterStr(displaySummary.shipping)}`
											: displaySummary.shipping === 0
												? 'Free'
												: `₩ ${formatterStr(displaySummary.shipping)}`}
									</Typography>
								</Stack>
							</Stack>
							<Divider sx={{ my: 2, borderColor: NAVY_BORDER }} />
							<Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2.5 }}>
								<Typography fontWeight={700} sx={{ color: NAVY, fontSize: '1.05rem' }}>
									Total (KRW)
								</Typography>
								<Typography fontWeight={800} sx={{ color: NAVY, fontSize: '1.25rem' }}>
									₩ {formatterStr(displaySummary.total)}
								</Typography>
							</Stack>
							<Button
								variant="contained"
								size="large"
								fullWidth
								onClick={handleConfirm}
								disabled={confirmBusy}
								sx={{
									py: 1.5,
									textTransform: 'none',
									fontWeight: 700,
									fontSize: 16,
									bgcolor: NAVY,
									color: '#fff',
									'&:hover': { bgcolor: NAVY_HOVER },
								}}
							>
								{confirmBusy ? 'Processing…' : 'Confirm order'}
							</Button>
						</Paper>
					</Grid>
				</Grid>
			</Container>
		</Box>
	);
};

export default withLayoutBasic(CheckoutPage);

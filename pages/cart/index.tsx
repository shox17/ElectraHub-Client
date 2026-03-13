import React, { useState } from 'react';
import { NextPage } from 'next';
import {
	Box,
	Button,
	Container,
	Divider,
	IconButton,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TextField,
	Typography,
	Card,
	CardContent,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import useBasket from '../../libs/hooks/useBasket';
import { CartItem } from '../../libs/types/cart/cart';
import { userVar } from '../../apollo/store';
import { REACT_APP_API_URL } from '../../libs/config';
import { Messages } from '../../libs/config';
import { sweetErrorHandling, sweetTopSuccessAlert } from '../../libs/sweetAlert';
import { CREATE_ORDER } from '../../apollo/user/mutation';
import { useMutation } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { formatterStr } from '../../libs/utils';

export const getStaticProps = async ({ locale }: { locale?: string }) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'en', ['common'])),
	},
});

const SHIPPING_FREE_THRESHOLD = 500000;
const SHIPPING_COST = 3000;

const CartPage: NextPage = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = useBasket();
	const [deliveryAddress, setDeliveryAddress] = useState('');
	const [phone, setPhone] = useState('');
	const [createOrder, { loading: orderLoading }] = useMutation(CREATE_ORDER);

	const itemsPrice = cartItems.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
	const shippingCost = itemsPrice >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_COST;
	const totalPrice = itemsPrice + shippingCost;
	const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

	const handlePlaceOrder = async () => {
		try {
			if (!user?._id) {
				await sweetErrorHandling(new Error(Messages.error2));
				return;
			}
			if (cartItems.length === 0) {
				await sweetErrorHandling(new Error('Your cart is empty'));
				return;
			}
			if (!deliveryAddress.trim()) {
				await sweetErrorHandling(new Error('Please enter delivery address'));
				return;
			}
			if (!phone.trim()) {
				await sweetErrorHandling(new Error('Please enter phone number'));
				return;
			}

			const { data } = await createOrder({
				variables: {
					input: {
						items: cartItems.map((item) => ({ productId: item._id, quantity: item.quantity })),
						deliveryAddress: deliveryAddress.trim(),
						phone: phone.trim(),
						memberId: user._id,
					},
				},
			});

			const orderId = data?.createOrder?._id;
			onDeleteAll();
			await sweetTopSuccessAlert('Order created successfully!', 2000);
			if (orderId) {
				router.push(`/mypage?order=${orderId}`);
			} else {
				router.push('/mypage');
			}
		} catch (err: any) {
			console.error(err);
			await sweetErrorHandling(err);
		}
	};

	return (
		<Box sx={{ py: 3, minHeight: 400 }}>
			<Container maxWidth="lg">
				<Stack spacing={3}>
					<Box>
						<Typography variant="h4" fontWeight={700} gutterBottom>
							Shopping Cart
						</Typography>
						<Typography color="text.secondary">Review your selections</Typography>
					</Box>

					{cartItems.length === 0 ? (
						<Paper variant="outlined" sx={{ p: 6, textAlign: 'center' }}>
							<Box sx={{ mb: 2 }}>
								<ShoppingCartIcon sx={{ fontSize: 80, color: 'action.disabled' }} />
							</Box>
							<Typography variant="h6" gutterBottom>
								Your cart is empty
							</Typography>
							<Typography color="text.secondary" sx={{ mb: 3 }}>
								Add products from the catalog to place an order
							</Typography>
							<Button component={Link} href="/product" variant="contained" size="large">
								Continue Shopping
							</Button>
						</Paper>
					) : (
						<Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="flex-start">
							<TableContainer component={Paper} elevation={0} sx={{ flex: 1, border: '1px solid', borderColor: 'divider' }}>
								<Table size="medium">
									<TableHead>
										<TableRow>
											<TableCell>Product</TableCell>
											<TableCell align="right">Price</TableCell>
											<TableCell align="center">Quantity</TableCell>
											<TableCell align="right">Subtotal</TableCell>
											<TableCell align="center" width={56} />
										</TableRow>
									</TableHead>
									<TableBody>
										{cartItems.map((item: CartItem) => {
											const imagePath = item.image ? `${REACT_APP_API_URL}/${item.image}` : '/img/banner/header1.png';
											const subtotal = item.productPrice * item.quantity;
											return (
												<TableRow key={item._id} hover>
													<TableCell>
														<Stack direction="row" spacing={2} alignItems="center">
															<Box
																component="img"
																src={imagePath}
																alt={item.productTitle}
																sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 1 }}
															/>
															<Typography fontWeight={500}>{item.productTitle}</Typography>
														</Stack>
													</TableCell>
													<TableCell align="right">
														<Typography>₩ {formatterStr(item.productPrice)}</Typography>
													</TableCell>
													<TableCell align="center">
														<Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
															<IconButton
																size="small"
																onClick={() => onRemove(item)}
																disabled={item.quantity <= 1}
																aria-label="Decrease"
															>
																<RemoveIcon fontSize="small" />
															</IconButton>
															<Typography sx={{ minWidth: 28 }}>{item.quantity}</Typography>
															<IconButton size="small" onClick={() => onAdd(item)} aria-label="Increase">
																<AddIcon fontSize="small" />
															</IconButton>
														</Stack>
													</TableCell>
													<TableCell align="right">
														<Typography fontWeight={600}>₩ {formatterStr(subtotal)}</Typography>
													</TableCell>
													<TableCell align="center">
														<IconButton size="small" onClick={() => onDelete(item)} color="error" aria-label="Remove">
															<DeleteIcon fontSize="small" />
														</IconButton>
													</TableCell>
												</TableRow>
											);
										})}
									</TableBody>
								</Table>
							</TableContainer>

							<Card elevation={0} sx={{ width: { xs: '100%', md: 360 }, border: '1px solid', borderColor: 'divider' }}>
								<CardContent>
									<Typography variant="h6" fontWeight={700} gutterBottom>
										Order Summary
									</Typography>
									<Divider sx={{ my: 2 }} />
									<Stack spacing={1.5}>
										<Stack direction="row" justifyContent="space-between">
											<Typography color="text.secondary">Items</Typography>
											<Typography>{totalItems}</Typography>
										</Stack>
										<Stack direction="row" justifyContent="space-between">
											<Typography color="text.secondary">Subtotal</Typography>
											<Typography>₩ {formatterStr(itemsPrice)}</Typography>
										</Stack>
										<Stack direction="row" justifyContent="space-between">
											<Typography color="text.secondary">Shipping</Typography>
											<Typography>{shippingCost === 0 ? 'Free' : `₩ ${formatterStr(shippingCost)}`}</Typography>
										</Stack>
									</Stack>
									<Divider sx={{ my: 2 }} />
									<Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
										<Typography fontWeight={700}>Total</Typography>
										<Typography fontWeight={700}>₩ {formatterStr(totalPrice)}</Typography>
									</Stack>

									<TextField
										fullWidth
										label="Delivery address"
										value={deliveryAddress}
										onChange={(e) => setDeliveryAddress(e.target.value)}
										placeholder="Street, city, postal code"
										size="small"
										sx={{ mb: 2 }}
									/>
									<TextField
										fullWidth
										label="Phone"
										value={phone}
										onChange={(e) => setPhone(e.target.value)}
										placeholder="+82 10 0000 0000"
										size="small"
										sx={{ mb: 2 }}
									/>

									<Button
										variant="contained"
										size="large"
										fullWidth
										startIcon={<ShoppingCartIcon />}
										onClick={handlePlaceOrder}
										disabled={orderLoading}
										sx={{
											py: 1.5,
											backgroundColor: '#1e3a5f',
											'&:hover': { backgroundColor: '#16324d' },
										}}
									>
										{orderLoading ? 'Creating order…' : 'Place Order'}
									</Button>

									<Button
										variant="outlined"
										fullWidth
										sx={{ mt: 1 }}
										startIcon={<DeleteIcon />}
										onClick={onDeleteAll}
										color="error"
									>
										Clear cart
									</Button>
								</CardContent>
							</Card>
						</Stack>
					)}
				</Stack>
			</Container>
		</Box>
	);
};

export default withLayoutBasic(CartPage);

import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import {
	Box,
	Button,
	Container,
	Divider,
	Paper,
	Stack,
	TextField,
	Typography,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import useBasket from '../../libs/hooks/useBasket';
import { userVar } from '../../apollo/store';
import { REACT_APP_API_URL } from '../../libs/config';
import { Messages } from '../../libs/config';
import { sweetErrorHandling, sweetTopSuccessAlert } from '../../libs/sweetAlert';
import { CREATE_ORDER } from '../../apollo/user/mutation';
import { useMutation } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { formatterStr } from '../../libs/utils';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const SHIPPING_FREE_THRESHOLD = 500000;
const SHIPPING_COST = 3000;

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
	const [createOrder, { loading: orderLoading }] = useMutation(CREATE_ORDER);

	const itemsPrice = cartItems.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
	const shippingCost = itemsPrice >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_COST;
	const totalPrice = itemsPrice + shippingCost;
	const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

	useEffect(() => {
		if (!user?._id) router.push('/account/join').then();
	}, [user?._id, router]);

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

	if (!user?._id) return null;

	if (cartItems.length === 0 && !orderLoading) {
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
		<Box sx={{ py: 4, minHeight: 400 }}>
			<Container maxWidth="sm">
				<Stack spacing={3}>
					<Box>
						<Typography variant="h5" fontWeight={700} sx={{ color: NAVY }} gutterBottom>
							Checkout
						</Typography>
						<Typography color="text.secondary">Enter your delivery details</Typography>
					</Box>

					<Paper variant="outlined" sx={{ p: 3 }}>
						<Typography variant="subtitle1" fontWeight={700} sx={{ color: NAVY, mb: 2 }}>
							Delivery information
						</Typography>
						<TextField
							fullWidth
							label="Delivery address"
							value={deliveryAddress}
							onChange={(e) => setDeliveryAddress(e.target.value)}
							placeholder="Street, city, postal code"
							size="medium"
							sx={{ mb: 2 }}
						/>
						<TextField
							fullWidth
							label="Phone"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
							placeholder="+82 10 0000 0000"
							size="medium"
						/>
					</Paper>

					<Paper variant="outlined" sx={{ p: 3 }}>
						<Typography variant="subtitle1" fontWeight={700} sx={{ color: NAVY, mb: 2 }}>
							Order summary
						</Typography>
						<Stack spacing={1}>
							<Stack direction="row" justifyContent="space-between">
								<Typography color="text.secondary">Items</Typography>
								<Typography>{totalItems}</Typography>
							</Stack>
							<Stack direction="row" justifyContent="space-between">
								<Typography color="text.secondary">Subtotal</Typography>
								<Typography>₩ {formatterStr(itemsPrice)}</Typography>
							</Stack>
							<Stack direction="row" justifyContent="space-between">
								<Typography color="text.secondary">Delivery fee</Typography>
								<Typography>{shippingCost === 0 ? 'Free' : `₩ ${formatterStr(shippingCost)}`}</Typography>
							</Stack>
						</Stack>
						<Divider sx={{ my: 2 }} />
						<Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
							<Typography fontWeight={700} sx={{ color: NAVY, fontSize: 18 }}>
								Total
							</Typography>
							<Typography fontWeight={700} sx={{ color: NAVY, fontSize: 18 }}>
								₩ {formatterStr(totalPrice)}
							</Typography>
						</Stack>
						<Button
							variant="contained"
							size="large"
							fullWidth
							startIcon={<ShoppingCartIcon />}
							onClick={handlePlaceOrder}
							disabled={orderLoading}
							sx={{
								py: 1.5,
								bgcolor: NAVY,
								'&:hover': { bgcolor: NAVY_HOVER },
							}}
						>
							{orderLoading ? 'Creating order…' : 'Place Order'}
						</Button>
					</Paper>
				</Stack>
			</Container>
		</Box>
	);
};

export default withLayoutBasic(CheckoutPage);

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Divider, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import useBasket from '../../hooks/useBasket';
import { CartItem } from '../../types/cart/cart';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const SHIPPING_FREE_THRESHOLD = 500000;
const SHIPPING_COST = 3000;

const CartDropdown: React.FC = () => {
	const router = useRouter();
	const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = useBasket();
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const menuOpen = Boolean(anchorEl);

	const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
	const itemsPrice = cartItems.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
	const shippingCost = itemsPrice >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_COST;
	const totalPrice = itemsPrice + shippingCost;
	const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

	const handleIconClick = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	const handleProceedToCheckout = () => {
		handleClose();
		void router.push('/checkout');
	};

	const handleClearCart = (e: React.MouseEvent) => {
		e.stopPropagation();
		onDeleteAll();
	};

	return (
		<>
			<Box component="span" sx={{ position: 'relative', display: 'inline-flex' }}>
				<IconButton
					size="large"
					onClick={handleIconClick}
					sx={{ color: 'inherit' }}
					aria-label="Shopping cart"
					className="header-premium__icon-btn"
				>
					<ShoppingCartOutlinedIcon />
				</IconButton>
				{cartCount > 0 && (
					<Box
						component="span"
						sx={{
							position: 'absolute',
							top: -4,
							right: -4,
							minWidth: 18,
							height: 18,
							px: 0.5,
							fontSize: 11,
							fontWeight: 700,
							color: 'white',
							bgcolor: 'error.main',
							borderRadius: '50%',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						{cartCount > 99 ? '99+' : cartCount}
					</Box>
				)}
			</Box>

			<Menu
				anchorEl={anchorEl}
				open={menuOpen}
				onClose={handleClose}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				PaperProps={{
					sx: {
						mt: 1.5,
						width: 420,
						maxHeight: 560,
						bgcolor: '#ffffff',
						borderRadius: 3,
						boxShadow: '0 18px 45px rgba(15,23,42,0.22)',
						border: '1px solid rgba(148,163,184,0.4)',
					},
				}}
			>
				{/* Header */}
				<Box
					px={2}
					pt={1.5}
					pb={1.5}
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						borderBottom: '1px solid rgba(148,163,184,0.3)',
					}}
				>
					<Typography
						variant="subtitle1"
						fontWeight={700}
						sx={{ color: NAVY, fontSize: 16, textAlign: 'center' }}
					>
						Shopping Cart
					</Typography>
				</Box>

				{/* Items list - scrollable */}
				<Box sx={{ maxHeight: 280, overflowY: 'auto' }}>
					{cartItems.length === 0 ? (
						<Box px={2} py={4} textAlign="center">
							<ShoppingCartOutlinedIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
							<Typography variant="body2" color="text.secondary">
								Your cart is empty
							</Typography>
							<Button
								component={Link}
								href="/product"
								onClick={handleClose}
								size="small"
								sx={{ mt: 2, color: NAVY, fontWeight: 600 }}
							>
								Browse products
							</Button>
						</Box>
					) : (
						cartItems.map((item: CartItem) => {
							const imagePath = item.image ? `${NEXT_PUBLIC_API_URL}/${item.image}` : '/img/banner/header1.png';
							const subtotal = item.productPrice * item.quantity;
							return (
								<MenuItem
									key={item._id}
									disableRipple
									sx={{
										alignItems: 'flex-start',
										py: 1.25,
										px: 2,
										borderTop: '1px solid rgba(191,219,254,0.7)',
										borderLeft: '3px solid #1e3a5f',
										bgcolor: '#ffffff',
										'&:hover': { bgcolor: 'rgba(148,163,184,0.12)' },
									}}
								>
									<Box
										component="img"
										src={imagePath}
										alt={item.productTitle}
										sx={{
											width: 52,
											height: 52,
											borderRadius: 1.5,
											objectFit: 'cover',
											flexShrink: 0,
											border: '1px solid rgba(30,58,95,0.12)',
										}}
									/>
									<Stack flex={1} minWidth={0} ml={1.5} spacing={0.25}>
										<Typography
											variant="body2"
											fontWeight={600}
											sx={{
												color: '#0f172a',
												display: '-webkit-box',
												WebkitLineClamp: 2,
												WebkitBoxOrient: 'vertical',
												overflow: 'hidden',
											}}
										>
											{item.productTitle}
										</Typography>
										<Typography variant="caption" sx={{ color: NAVY, fontWeight: 600 }}>
											₩ {formatterStr(item.productPrice)}
										</Typography>
										<Stack
											direction="row"
											alignItems="center"
											justifyContent="space-between"
											sx={{ mt: 0.5 }}
										>
											<Stack direction="row" alignItems="center" spacing={0.5}>
												<IconButton
													size="small"
													onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
														e.stopPropagation();
														onRemove(item);
													}}
													disabled={item.quantity <= 1}
													sx={{ p: 0.25, color: NAVY }}
													aria-label="Decrease"
												>
													<RemoveIcon sx={{ fontSize: 16 }} />
												</IconButton>
												<Typography
													variant="body2"
													sx={{ minWidth: 24, textAlign: 'center', fontWeight: 600, color: NAVY }}
												>
													{item.quantity}
												</Typography>
												<IconButton
													size="small"
													onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
														e.stopPropagation();
														onAdd(item);
													}}
													sx={{ p: 0.25, color: NAVY }}
													aria-label="Increase"
												>
													<AddIcon sx={{ fontSize: 16 }} />
												</IconButton>
											</Stack>
											<Typography variant="body2" fontWeight={700} sx={{ color: NAVY }}>
												₩ {formatterStr(subtotal)}
											</Typography>
										</Stack>
									</Stack>
									<IconButton
										size="small"
										onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
											e.stopPropagation();
											onDelete(item);
										}}
										sx={{ color: 'error.main', ml: 0.5, flexShrink: 0 }}
										aria-label="Remove item"
									>
										<DeleteOutlineIcon sx={{ fontSize: 20 }} />
									</IconButton>
								</MenuItem>
							);
						})
					)}
				</Box>

				{/* Order summary & actions - only when cart has items */}
				{cartItems.length > 0 && (
					<>
						<Divider sx={{ borderColor: 'rgba(148,163,184,0.4)' }} />
						<Box px={2} py={1.5}>
							<Typography
								variant="overline"
								sx={{ color: NAVY, fontWeight: 700, fontSize: 12, letterSpacing: 0.6 }}
							>
								Total
							</Typography>
							<Stack direction="row" justifyContent="space-between" sx={{ mt: 0.75, mb: 1.5 }}>
								<Typography
									variant="subtitle1"
									fontWeight={700}
									sx={{ color: NAVY, fontSize: 15 }}
								>
									Order total
								</Typography>
								<Typography
									variant="subtitle1"
									fontWeight={700}
									sx={{ color: NAVY, fontSize: 16 }}
								>
									₩ {formatterStr(totalPrice)}
								</Typography>
							</Stack>
							<Stack direction="row" spacing={1}>
								<Button
									variant="contained"
									fullWidth
									onClick={handleProceedToCheckout}
									sx={{
										py: 1.25,
										bgcolor: NAVY,
										color: '#ffffff',
										'&:hover': { bgcolor: NAVY_HOVER },
									}}
								>
									Proceed to Checkout
								</Button>
								<Button
									variant="outlined"
									onClick={handleClearCart}
									sx={{
										borderColor: 'error.main',
										color: 'error.main',
										'&:hover': { borderColor: 'error.dark', bgcolor: 'error.light' },
									}}
								>
									Clear all
								</Button>
							</Stack>
						</Box>
					</>
				)}
			</Menu>
		</>
	);
};

export default CartDropdown;

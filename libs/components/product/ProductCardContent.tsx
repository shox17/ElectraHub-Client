import React from 'react';
import { Stack, Typography, Box, Divider, Button } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import CategoryIcon from '@mui/icons-material/Category';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import IconButton from '@mui/material/IconButton';
import { Product } from '../../types/product/product';
import Link from 'next/link';
import { formatterStr } from '../../utils';
import { NEXT_PUBLIC_API_URL, topProductRank } from '../../config';
import { ProductStatus } from '../../enums/product.enum';

export interface ProductCardContentProps {
	product: Product;
	likeProductHandler?: any;
	myFavorites?: boolean;
	recentlyVisited?: boolean;
	user: any;
	imagePath: string;
	/** Called when Add to Cart is clicked. If provided, button adds to cart instead of linking to detail. */
	onAddToCart?: (product: Product, imagePath: string) => void;
}

const iconSx = { fontSize: 16, color: '#64748b', flexShrink: 0 };
const statIconSx = { fontSize: 18, color: '#64748b' };

export function ProductCardContent(props: ProductCardContentProps) {
	const { product, likeProductHandler, myFavorites, recentlyVisited, user, imagePath, onAddToCart } = props;

	return (<Stack component="div" className="card-config product-card" sx={{ display: 'block' }}>
		<Stack className="top">
				<Link href={{ pathname: '/product/detail', query: { id: product?._id } }}>
					<img src={imagePath} alt={product?.productTitle ?? ''} />
				</Link>
				{product?.productRank >= topProductRank && (
					<Box component="div" className="top-badge">
						<img src="/img/icons/electricity.svg" alt="" />
						<Typography>TOP</Typography>
					</Box>
				)}
				<Box component="div" className="price-box">
					<Typography>₩ {formatterStr(product?.productPrice)}</Typography>
				</Box>
			</Stack>
			<Stack className="bottom">
				<Stack className="name-address">
					<Stack className="name">
						<Link href={{ pathname: '/product/detail', query: { id: product?._id } }}>
							<Typography>{product?.productTitle}</Typography>
						</Link>
					</Stack>
					<Stack className="address">
						<LocationOnIcon sx={iconSx} />
						<Typography>
							{product?.storeAddress && `${product.storeAddress}, `}
							{product?.storeCity ?? '—'}
						</Typography>
					</Stack>
				</Stack>
				<Stack className="options">
					<Stack className="option">
						<CategoryIcon sx={iconSx} />
						<Typography>{product?.productCategory ?? '—'}</Typography>
					</Stack>
					<Stack className="option">
						<LocationOnIcon sx={iconSx} />
						<Typography>{product?.storeCity ?? '—'}</Typography>
					</Stack>
					<Stack className="option">
						<VerifiedUserIcon sx={iconSx} />
						<Typography>{product?.warrantyMonths ?? 0} mo warranty</Typography>
					</Stack>
				</Stack>
				<Divider className="card-divider" flexItem />
				<Stack className="type-buttons">
					<Stack className="type">
						<Typography
							sx={{
								fontWeight: 500,
								fontSize: '13px',
								color:
									product?.productStatus === ProductStatus.ACTIVE
										? '#16a34a'
										: product?.productStatus === ProductStatus.OUT_OF_STOCK
											? '#dc2626'
											: 'inherit',
							}}
						>
							{product?.productStatus === ProductStatus.ACTIVE
								? 'Available'
								: product?.productStatus === ProductStatus.OUT_OF_STOCK
									? 'Out of Stock'
									: '—'}
						</Typography>
					</Stack>
					{!recentlyVisited && (
						<Stack className="stats-row">
							<Stack className="stat-item" direction="row" alignItems="center" gap={0.5}>
								<RemoveRedEyeIcon sx={statIconSx} />
								<Typography className="view-cnt">{product?.productViews ?? 0}</Typography>
							</Stack>
							<Stack className="stat-item" direction="row" alignItems="center" gap={0.5}>
								<IconButton
									size="small"
									onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
										e.preventDefault();
										e.stopPropagation();
										likeProductHandler?.(user, product?._id);
									}}
									sx={{
										color: myFavorites || product?.meLiked?.[0]?.myFavorite ? '#e11d48' : '#64748b',
										p: 0.25,
										'&:hover': {
											color: myFavorites || product?.meLiked?.[0]?.myFavorite ? '#be123c' : '#181a20',
										},
									}}
								>
									{myFavorites || product?.meLiked?.[0]?.myFavorite ? (
										<FavoriteIcon sx={{ fontSize: 18 }} />
									) : (
										<FavoriteBorderIcon sx={{ fontSize: 18 }} />
									)}
								</IconButton>
								<Typography className="view-cnt">{product?.productLikes ?? 0}</Typography>
							</Stack>
						</Stack>
					)}
				</Stack>
				<Box sx={{ mt: 1 }}>
					{onAddToCart ? (
						<Button
							className="product-card-add-cart"
							variant="contained"
							size="medium"
							fullWidth
							startIcon={<ShoppingCartIcon sx={{ fontSize: 18 }} />}
							disabled={product?.productStatus === ProductStatus.OUT_OF_STOCK}
							onClick={() => onAddToCart(product, imagePath)}
							sx={{
								textTransform: 'none',
								fontWeight: 600,
								fontSize: 14,
								py: 0.75,
								borderRadius: '10px',
								backgroundColor: '#1e3a5f',
								color: '#fff',
								'&:hover': {
									backgroundColor: '#16324d',
									color: '#fff',
								},
								'&.Mui-disabled': {
									backgroundColor: 'rgba(24, 26, 32, 0.2)',
									color: 'rgba(24, 26, 32, 0.5)',
								},
							}}
						>
							Add to Cart
						</Button>
					) : (
						<Link
							href={{ pathname: '/product/detail', query: { id: product?._id } }}
							style={{ textDecoration: 'none' }}
						>
							<Button
								className="product-card-add-cart"
								variant="contained"
								size="medium"
								fullWidth
								startIcon={<ShoppingCartIcon sx={{ fontSize: 18 }} />}
								disabled={product?.productStatus === ProductStatus.OUT_OF_STOCK}
								sx={{
									textTransform: 'none',
									fontWeight: 600,
									fontSize: 14,
									py: 0.75,
									borderRadius: '10px',
									backgroundColor: '#1e3a5f',
									color: '#fff',
									'&:hover': {
										backgroundColor: '#16324d',
										color: '#fff',
									},
									'&.Mui-disabled': {
										backgroundColor: 'rgba(24, 26, 32, 0.2)',
										color: 'rgba(24, 26, 32, 0.5)',
									},
								}}
							>
								Add to Cart
							</Button>
						</Link>
					)}
				</Box>
			</Stack>
		</Stack>
	);
}

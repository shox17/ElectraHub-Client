import React from 'react';
import { Stack, Typography, Box, Divider } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import CategoryIcon from '@mui/icons-material/Category';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import IconButton from '@mui/material/IconButton';
import { Product } from '../../types/product/product';
import Link from 'next/link';
import { formatterStr } from '../../utils';
import { REACT_APP_API_URL, topProductRank } from '../../config';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { ProductStatus } from '../../enums/product.enum';

interface ProductCardType {
	product: Product;
	likeProductHandler?: any;
	myFavorites?: boolean;
	recentlyVisited?: boolean;
}

const iconSx = { fontSize: 16, color: '#64748b', flexShrink: 0 };
const statIconSx = { fontSize: 18, color: '#64748b' };

const ProductCard = (props: ProductCardType) => {
	const { product, likeProductHandler, myFavorites, recentlyVisited } = props;
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const imagePath: string = product?.productImages?.[0]
		? `${REACT_APP_API_URL}/${product.productImages[0]}`
		: '/img/banner/header1.png';

	if (device === 'mobile') {
		return <div>PRODUCT CARD</div>;
	}

	return (
		<Stack className="card-config product-card">
			<Stack className="top">
				<Link
					href={{
						pathname: '/product/detail',
						query: { id: product?._id },
					}}
				>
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
						<Link
							href={{
								pathname: '/product/detail',
								query: { id: product?._id },
							}}
						>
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
									onClick={(e: React.MouseEvent) => {
										e.preventDefault();
										e.stopPropagation();
										likeProductHandler?.(user, product?._id);
									}}
									sx={{
										color: myFavorites || product?.meLiked?.[0]?.myFavorite ? '#e11d48' : '#64748b',
										p: 0.25,
										'&:hover': { color: myFavorites || product?.meLiked?.[0]?.myFavorite ? '#be123c' : '#181a20' },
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
			</Stack>
		</Stack>
	);
};

export default ProductCard;

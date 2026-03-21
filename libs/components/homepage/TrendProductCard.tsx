import React, { useState } from 'react';
import { Stack, Box, Typography, IconButton } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import StarIcon from '@mui/icons-material/Star';
import { Product } from '../../types/product/product';
import { NEXT_PUBLIC_API_URL, topProductRank } from '../../config';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { formatterStr } from '../../utils';

interface TrendProductCardProps {
	product: Product;
	likeProductHandler: (user: any, id: string) => Promise<void>;
	onAddToCart?: (product: Product) => void;
}

const TrendProductCard = (props: TrendProductCardProps) => {
	const { product, likeProductHandler, onAddToCart } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [isHovered, setIsHovered] = useState(false);

	const imagePath = product?.productImages?.[0]
		? `${NEXT_PUBLIC_API_URL}/${product.productImages[0]}`
		: '/img/banner/header1.png';

	const goToDetail = () => router.push(`/product/detail?id=${product._id}`);

	// Optional: show discount badge for high-rank products
	const showDiscount = product?.productRank >= topProductRank;
	const oldPrice = showDiscount ? Math.round(product?.productPrice * 1.3) : null;

	const handleLike = (e: React.MouseEvent) => {
		e.stopPropagation();
		e.preventDefault();
		likeProductHandler(user, product._id);
	};

	if (device === 'mobile') {
		return (
			<Stack className="trend-card" onClick={goToDetail}>
				<Box className="trend-card__img" sx={{ backgroundImage: `url(${imagePath})` }}>
					{showDiscount && <span className="trend-card__badge">-30%</span>}
					<span className="trend-card__price">₩ {formatterStr(product?.productPrice)}</span>
				</Box>
				<Box className="trend-card__body">
					<Typography className="trend-card__title">{product?.productTitle}</Typography>
				<Stack className="trend-card__stats" direction="row" alignItems="center" gap={2}>
						<Stack className="trend-card__stat" direction="row" alignItems="center" gap={0.5} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleLike(e); }}>
							{product?.meLiked?.[0]?.myFavorite ? (
								<FavoriteIcon className="trend-card__stat-icon trend-card__stat-icon--liked" />
							) : (
								<FavoriteBorderIcon className="trend-card__stat-icon" />
							)}
							<Typography className="trend-card__stat-count">{product?.productLikes ?? 0}</Typography>
						</Stack>
						<Stack className="trend-card__stat" direction="row" alignItems="center" gap={0.5}>
							<RemoveRedEyeIcon className="trend-card__stat-icon" />
							<Typography className="trend-card__stat-count">{product?.productViews ?? 0}</Typography>
						</Stack>
					</Stack>
					<Stack className="trend-card__rating" direction="row">
						{[1, 2, 3, 4, 5].map((i) => (
							<StarIcon key={i} className="trend-card__star" />
						))}
					</Stack>
					<Stack className="trend-card__price-row" direction="row" alignItems="center" gap={1}>
						<Typography className="trend-card__price-current">₩{formatterStr(product?.productPrice)}</Typography>
						{oldPrice && (
							<Typography className="trend-card__price-old">₩{formatterStr(oldPrice)}</Typography>
						)}
					</Stack>
					<Box
						component="button"
						className="trend-card__btn"
						onClick={(e: React.MouseEvent) => {
							e.stopPropagation();
							if (onAddToCart) onAddToCart(product);
							else goToDetail();
						}}
					>
						ADD TO CART
					</Box>
				</Box>
			</Stack>
		);
	}

	return (
		<Stack
			className="trend-card"
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
			onClick={goToDetail}
		>
			<Box className="trend-card__img" sx={{ backgroundImage: `url(${imagePath})` }}>
				{showDiscount && <span className="trend-card__badge">-30%</span>}
				<span className="trend-card__price">₩ {formatterStr(product?.productPrice)}</span>
				{isHovered && (
					<Stack className="trend-card__actions" direction="row" gap={0.5}>
						<IconButton size="small" className="trend-card__action-btn" onClick={handleLike}>
							{product?.meLiked?.[0]?.myFavorite ? (
								<FavoriteIcon className="trend-card__action-icon trend-card__action-icon--liked" />
							) : (
								<FavoriteBorderIcon className="trend-card__action-icon" />
							)}
						</IconButton>
					</Stack>
				)}
			</Box>
			<Box className="trend-card__body">
				<Typography className="trend-card__title">{product?.productTitle}</Typography>
				<Stack className="trend-card__stats" direction="row" alignItems="center" gap={2}>
						<Stack className="trend-card__stat" direction="row" alignItems="center" gap={0.5} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleLike(e); }}>
							{product?.meLiked?.[0]?.myFavorite ? (
								<FavoriteIcon className="trend-card__stat-icon trend-card__stat-icon--liked" />
							) : (
								<FavoriteBorderIcon className="trend-card__stat-icon" />
							)}
							<Typography className="trend-card__stat-count">{product?.productLikes ?? 0}</Typography>
						</Stack>
						<Stack className="trend-card__stat" direction="row" alignItems="center" gap={0.5}>
							<RemoveRedEyeIcon className="trend-card__stat-icon" />
							<Typography className="trend-card__stat-count">{product?.productViews ?? 0}</Typography>
						</Stack>
					</Stack>
				<Stack className="trend-card__rating" direction="row">
					{[1, 2, 3, 4, 5].map((i) => (
						<StarIcon key={i} className="trend-card__star" />
					))}
				</Stack>
				<Stack className="trend-card__price-row" direction="row" alignItems="center" gap={1}>
					<Typography className="trend-card__price-current">₩{formatterStr(product?.productPrice)}</Typography>
					{oldPrice && (
						<Typography className="trend-card__price-old">₩{formatterStr(oldPrice)}</Typography>
					)}
				</Stack>
				<Box
					component="button"
					className="trend-card__btn"
					onClick={(e: React.MouseEvent) => {
						e.stopPropagation();
						if (onAddToCart) onAddToCart(product);
						else goToDetail();
					}}
				>
					ADD TO CART
				</Box>
			</Box>
		</Stack>
	);
};

export default TrendProductCard;

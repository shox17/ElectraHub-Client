import React from 'react';
import { Stack, Box, Divider, Typography } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import CategoryIcon from '@mui/icons-material/Category';
import StoreIcon from '@mui/icons-material/Store';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { Product } from '../../types/product/product';
import { REACT_APP_API_URL, topProductRank } from '../../config';
import { formatterStr } from '../../utils';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { useRouter } from 'next/router';

interface ProductBigCardProps {
	product: Product;
	likeProductHandler?: any;
}

const ProductBigCard = (props: ProductBigCardProps) => {
	const { product, likeProductHandler } = props;
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const router = useRouter();

	/** HANDLERS **/
	const goProductDetatilPage = (productId: string) => {
		router.push(`/product/detail?id=${productId}`);
	};

	if (device === 'mobile') {
		return <div>PRODUCT BIG CARD</div>;
	} else {
		return (
			<Stack className="product-big-card-box" onClick={() => goProductDetatilPage(product?._id)}>
				<Box
					component={'div'}
					className={'card-img'}
					style={{ backgroundImage: `url(${REACT_APP_API_URL}/${product?.productImages?.[0]})` }}
				>
					{product && product?.productRank >= topProductRank && (
						<div className={'status'}>
							<img src="/img/icons/electricity.svg" alt="" />
							<span>top</span>
						</div>
					)}

					<div className={'price'}>₩{formatterStr(product?.productPrice)}</div>
				</Box>
				<Box component={'div'} className={'info'}>
					<strong className={'title'}>{product?.productTitle}</strong>
					<p className={'desc'}>{product?.storeAddress}</p>
					<div className={'options'}>
						<div>
							<CategoryIcon sx={{ fontSize: 18, color: '#64748b', mr: 0.5 }} />
							<span>{product?.productCategory}</span>
						</div>
						<div>
							<StoreIcon sx={{ fontSize: 18, color: '#64748b', mr: 0.5 }} />
							<span>{product?.storeCity} store</span>
						</div>
						<div>
							<VerifiedUserIcon sx={{ fontSize: 18, color: '#64748b', mr: 0.5 }} />
							<span>{product?.warrantyMonths} months warranty</span>
						</div>
					</div>
					<Divider sx={{ mt: '15px', mb: '17px' }} />
					<div className={'bott'}>
						<div>
							{product?.pickupAvailable ? <p>Pickup</p> : <span></span>}
							{product?.deliveryAvailable ? <p>Delivery</p> : <span></span>}
						</div>
						<div className="buttons-box">
							<span className="stat-item">
								<RemoveRedEyeIcon sx={{ fontSize: 20, color: '#64748b' }} />
								<Typography className="view-cnt">{product?.productViews ?? 0}</Typography>
							</span>
							<span className="stat-item">
								<IconButton
									size="small"
									onClick={(e: any) => {
										e.stopPropagation();
										likeProductHandler?.(user, product?._id);
									}}
									sx={{ color: product?.meLiked?.[0]?.myFavorite ? '#e11d48' : '#64748b', p: 0.25 }}
								>
									{product?.meLiked && product?.meLiked[0]?.myFavorite ? (
										<FavoriteIcon sx={{ fontSize: 20 }} />
									) : (
										<FavoriteBorderIcon sx={{ fontSize: 20 }} />
									)}
								</IconButton>
								<Typography className="view-cnt">{product?.productLikes ?? 0}</Typography>
							</span>
						</div>
					</div>
				</Box>
			</Stack>
		);
	}
};

export default ProductBigCard;

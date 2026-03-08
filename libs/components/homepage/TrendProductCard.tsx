import React from 'react';
import { Stack, Box, Divider, Typography } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import FavoriteIcon from '@mui/icons-material/Favorite';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import PhoneAndroidOutlinedIcon from '@mui/icons-material/PhoneAndroidOutlined';
import LaptopOutlinedIcon from '@mui/icons-material/LaptopOutlined';
import TabletOutlinedIcon from '@mui/icons-material/TabletOutlined';
import WatchOutlinedIcon from '@mui/icons-material/WatchOutlined';
import MonitorOutlinedIcon from '@mui/icons-material/MonitorOutlined';
import CableOutlinedIcon from '@mui/icons-material/CableOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { Product } from '../../types/product/product';
import { ProductCategory } from '../../enums/product.enum';
import { REACT_APP_API_URL } from '../../config';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';

const CATEGORY_ICONS: Record<ProductCategory, React.ReactNode> = {
	[ProductCategory.PHONE]: <PhoneAndroidOutlinedIcon sx={{ fontSize: 18 }} />,
	[ProductCategory.LAPTOP]: <LaptopOutlinedIcon sx={{ fontSize: 18 }} />,
	[ProductCategory.TABLET]: <TabletOutlinedIcon sx={{ fontSize: 18 }} />,
	[ProductCategory.WEARABLE]: <WatchOutlinedIcon sx={{ fontSize: 18 }} />,
	[ProductCategory.MONITOR]: <MonitorOutlinedIcon sx={{ fontSize: 18 }} />,
	[ProductCategory.ACCESSORY]: <CableOutlinedIcon sx={{ fontSize: 18 }} />,
};

const getCategoryIcon = (category: ProductCategory | undefined) => {
	if (!category || !(category in CATEGORY_ICONS)) return <CableOutlinedIcon sx={{ fontSize: 18 }} />;
	return CATEGORY_ICONS[category as ProductCategory];
};

interface TrendProductCardProps {
	product: Product;
	likeProductHandler: any;
}

const TrendProductCard = (props: TrendProductCardProps) => {
	const { product, likeProductHandler } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);

	/** HANDLERS **/
	const pushDetailHandler = async (productId: string) => {
		console.log('productId:', productId);
		await router.push({ pathname: '/product/detail', query: { id: productId } });
	};

	if (device === 'mobile') {
		return (
			<Stack className="trend-card-box" key={product._id}>
				<Box
					component={'div'}
					className={'card-img'}
					style={{ backgroundImage: `url(${REACT_APP_API_URL}/${product?.productImages[0]})` }}
					onClick={() => pushDetailHandler(product._id)}
				>
					<div>${product.productPrice}</div>
				</Box>
				<Box component={'div'} className={'info'}>
					<strong className={'title'} onClick={() => pushDetailHandler(product._id)}>
						{product.productTitle}
					</strong>
					<p className={'desc'}>{product.productDesc ?? 'no description'}</p>
					<div className={'options'}>
						<div>
							{getCategoryIcon(product.productCategory)}
							<span>{product.productCategory ?? '-'}</span>
						</div>
						<div>
							<LocationOnOutlinedIcon sx={{ fontSize: 18 }} />
							<span>{product.storeCity ?? '-'}</span>
						</div>
						<div>
							<VerifiedUserOutlinedIcon sx={{ fontSize: 18 }} />
							<span>{product.warrantyMonths ? `${product.warrantyMonths} mo` : '-'}</span>
						</div>
					</div>
					<Divider sx={{ mt: '15px', mb: '17px' }} />
					<div className={'bott'}>
						<p>
							{product.deliveryAvailable ? 'Delivery' : ''} {product.deliveryAvailable && product.pickupAvailable && '/'}{' '}
							{product.pickupAvailable ? 'Pickup' : ''}
						</p>
						<div className="view-like-box">
							<IconButton color={'default'}>
								<RemoveRedEyeIcon />
							</IconButton>
							<Typography className="view-cnt">{product?.productViews}</Typography>
							<IconButton color={'default'} onClick={() => likeProductHandler(user, product?._id)}>
								{product?.meLiked && product?.meLiked[0]?.myFavorite ? (
									<FavoriteIcon style={{ color: 'red' }} />
								) : (
									<FavoriteIcon />
								)}
							</IconButton>
							<Typography className="view-cnt">{product?.productLikes}</Typography>
						</div>
					</div>
				</Box>
			</Stack>
		);
	} else {
		return (
			<Stack className="trend-card-box" key={product._id}>
				<Box
					component={'div'}
					className={'card-img'}
					style={{ backgroundImage: `url(${REACT_APP_API_URL}/${product?.productImages[0]})` }}
					onClick={() => pushDetailHandler(product._id)}
				>
					<div>${product.productPrice}</div>
				</Box>
				<Box component={'div'} className={'info'}>
					<strong className={'title'} onClick={() => pushDetailHandler(product._id)}>
						{product.productTitle}
					</strong>
					<p className={'desc'}>{product.productDesc ?? 'no description'}</p>
					<div className={'options'}>
						<div>
							{getCategoryIcon(product.productCategory)}
							<span>{product.productCategory ?? '-'}</span>
						</div>
						<div>
							<LocationOnOutlinedIcon sx={{ fontSize: 18 }} />
							<span>{product.storeCity ?? '-'}</span>
						</div>
						<div>
							<VerifiedUserOutlinedIcon sx={{ fontSize: 18 }} />
							<span>{product.warrantyMonths ? `${product.warrantyMonths} mo` : '-'}</span>
						</div>
					</div>
					<Divider sx={{ mt: '15px', mb: '17px' }} />
					<div className={'bott'}>
						<p>
							{product.deliveryAvailable ? 'Delivery' : ''} {product.deliveryAvailable && product.pickupAvailable && '/'}{' '}
							{product.pickupAvailable ? 'Pickup' : ''}
						</p>
						<div className="view-like-box">
							<IconButton color={'default'}>
								<RemoveRedEyeIcon />
							</IconButton>
							<Typography className="view-cnt">{product?.productViews}</Typography>
							<IconButton color={'default'} onClick={() => likeProductHandler(user, product?._id)}>
								{product?.meLiked && product?.meLiked[0]?.myFavorite ? (
									<FavoriteIcon style={{ color: 'red' }} />
								) : (
									<FavoriteIcon />
								)}
							</IconButton>
							<Typography className="view-cnt">{product?.productLikes}</Typography>
						</div>
					</div>
				</Box>
			</Stack>
		);
	}
};

export default TrendProductCard;

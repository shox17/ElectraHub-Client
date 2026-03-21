import React from 'react';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { Product } from '../../types/product/product';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { ProductCardContent } from './ProductCardContent';

interface ProductCardType {
	product: Product;
	likeProductHandler?: any;
	myFavorites?: boolean;
	recentlyVisited?: boolean;
	onAddToCart?: (product: Product, imagePath: string) => void;
}

const ProductCard = (props: ProductCardType) => {
	const { product, likeProductHandler, myFavorites, recentlyVisited, onAddToCart } = props;
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const imagePath = product?.productImages?.[0]
		? `${NEXT_PUBLIC_API_URL}/${product.productImages[0]}`
		: '/img/banner/header1.png';

	if (device === 'mobile') {
		return <div>PRODUCT CARD</div>;
	}

	return (
		<ProductCardContent
			product={product}
			likeProductHandler={likeProductHandler}
			myFavorites={myFavorites}
			recentlyVisited={recentlyVisited}
			user={user}
			imagePath={imagePath}
			onAddToCart={onAddToCart}
		/>
	);
};

export default ProductCard;

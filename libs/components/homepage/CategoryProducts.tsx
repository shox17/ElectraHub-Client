import React, { useState, useMemo, useEffect } from 'react';
import { Stack, Box, Button } from '@mui/material';
import { Direction } from '../../enums/common.enum';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import TrendProductCard from './TrendProductCard';
import { useMutation, useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { T } from '../../types/common';
import { LIKE_TARGET_PRODUCT } from '../../../apollo/user/mutation';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { Message } from '../../enums/common.enum';
import { ProductCategory } from '../../enums/product.enum';
import useBasket from '../../hooks/useBasket';

const PRODUCTS_PER_PAGE = 3;
const SORT_DESC: Direction = 'DESC' as unknown as Direction;

const CATEGORY_LABELS: Record<ProductCategory, string> = {
	[ProductCategory.PHONE]: 'Phones',
	[ProductCategory.LAPTOP]: 'Laptops',
	[ProductCategory.TABLET]: 'Tablets',
	[ProductCategory.WEARABLE]: 'Wearables',
	[ProductCategory.MONITOR]: 'Monitors',
	[ProductCategory.ACCESSORY]: 'Accessories',
};

const CategoryProducts = () => {
	const [activeCategory, setActiveCategory] = useState<ProductCategory>(ProductCategory.PHONE);
	const [currentPage, setCurrentPage] = useState(1);

	const currentInput = useMemo<ProductsInquiry>(
		() => ({
			page: currentPage,
			limit: PRODUCTS_PER_PAGE,
			sort: 'createdAt',
			direction: SORT_DESC,
			search: { categoryList: [activeCategory] },
		}),
		[activeCategory, currentPage],
	);

	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	const {
		loading: getProductsLoading,
		data: getProductsData,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: currentInput },
		notifyOnNetworkStatusChange: true,
	});

	const categoryProducts = useMemo(
		() => (getProductsData?.getProducts?.list ?? []) as Product[],
		[getProductsData],
	);

	const totalProducts = useMemo(
		() => getProductsData?.getProducts?.metaCounter?.[0]?.total ?? 0,
		[getProductsData],
	);
	const totalPages = Math.ceil(totalProducts / PRODUCTS_PER_PAGE);
	const canGoPrev = currentPage > 1;
	const canGoNext = currentPage < totalPages;

	/** CART **/
	const { onAdd } = useBasket();
	const handleAddToCart = (product: Product) => {
		const image = product?.productImages?.[0] ?? '';
		onAdd({
			_id: product._id,
			quantity: 1,
			productTitle: product.productTitle ?? '',
			productPrice: product.productPrice ?? 0,
			image,
		});
		sweetTopSmallSuccessAlert('Added to cart', 1500).then();
	};

	useEffect(() => {
		setCurrentPage(1);
	}, [activeCategory]);

	const likeProductHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProduct({ variables: { input: id } });
			await getProductsRefetch({ input: currentInput });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const handlePrev = () => {
		if (canGoPrev) setCurrentPage((p) => p - 1);
	};

	const handleNext = () => {
		if (canGoNext) setCurrentPage((p) => p + 1);
	};

	const categories = Object.values(ProductCategory);

	return (
		<Stack className="category-products">
			<Stack className="category-products__container" direction="row">
				<Stack className="category-products__left">
					<h2 className="category-products__title">Category Products</h2>
					<Stack className="category-products__controls" direction="row" alignItems="center" flexWrap="wrap" gap={1}>
						<Stack className="category-products__categories" direction="row" flexWrap="wrap">
							{categories.map((cat) => (
								<button
									key={cat}
									type="button"
									className={`category-products__category-btn ${activeCategory === cat ? 'active' : ''}`}
									onClick={() => setActiveCategory(cat)}
								>
									{CATEGORY_LABELS[cat]}
								</button>
							))}
						</Stack>
						<Stack className="category-products__arrows" direction="row" gap={0.5}>
							<Button
								className="category-products__arrow"
								onClick={handlePrev}
								aria-label="Previous page"
								disabled={!canGoPrev}
							>
								<WestIcon className="category-products__arrow-icon" />
							</Button>
							<Button
								className="category-products__arrow"
								onClick={handleNext}
								aria-label="Next page"
								disabled={!canGoNext}
							>
								<EastIcon className="category-products__arrow-icon" />
							</Button>
						</Stack>
					</Stack>
					<Stack className="category-products__grid">
						{getProductsLoading ? (
							<Box className="category-products__empty">Loading...</Box>
						) : categoryProducts.length === 0 ? (
							<Box className="category-products__empty">No products in this category</Box>
						) : (
							categoryProducts.map((product) => (
								<TrendProductCard
									product={product}
									likeProductHandler={likeProductHandler}
									onAddToCart={handleAddToCart}
									key={product._id}
								/>
							))
						)}
					</Stack>
				</Stack>
				<Box className="category-products__right" />
			</Stack>
		</Stack>
	);
};

export default CategoryProducts;

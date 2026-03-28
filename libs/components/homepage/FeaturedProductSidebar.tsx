import React from 'react';
import { Stack, Box, Typography } from '@mui/material';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { useRouter } from 'next/router';
import StarIcon from '@mui/icons-material/Star';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';
import { Direction } from '../../enums/common.enum';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';

const SORT_DESC: Direction = 'DESC' as unknown as Direction;

const FEATURED_PRODUCTS_INPUT: ProductsInquiry = {
	page: 1,
	limit: 2,
	sort: 'productRank',
	direction: SORT_DESC,
	search: {},
};

const FeaturedProductSidebar = () => {
	const router = useRouter();

	const {
		data,
		loading: featuredProductsLoading,
		error: featuredProductsError,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		nextFetchPolicy: 'cache-first',
		variables: { input: FEATURED_PRODUCTS_INPUT },
	});

	const featuredProducts = (data?.getProducts?.list ?? []) as Product[];

	const goToProduct = (id: string) => router.push(`/product/detail?id=${id}`);

	return (
		<Box className="trend-products__sidebar-section trend-products__sidebar-section--latest">
			<h3 className="trend-products__sidebar-title">Featured Product</h3>
			<Stack className="trend-products__latest-list" gap={1.5}>
				{featuredProducts.map((p) => (
					<Box key={p._id} className="trend-products__latest-card" onClick={() => goToProduct(p._id)}>
						<Box
							className="trend-products__latest-img"
							sx={{
								backgroundImage: `url(${p?.productImages?.[0] ? `${NEXT_PUBLIC_API_URL}/${p.productImages[0]}` : '/img/banner/header1.png'})`,
							}}
						/>
						<Box className="trend-products__latest-body">
							<Typography className="trend-products__latest-card-title">{p.productTitle}</Typography>
							<Stack direction="row" gap={0.5}>
								{[1, 2, 3, 4, 5].map((i) => (
									<StarIcon key={i} sx={{ fontSize: 14, color: '#fbbf24' }} />
								))}
							</Stack>
							<Typography className="trend-products__latest-price">₩{formatterStr(p?.productPrice ?? 0)}</Typography>
						</Box>
					</Box>
				))}
				{featuredProducts.length === 0 && featuredProductsLoading && (
					<Typography className="trend-products__latest-empty">Loading...</Typography>
				)}
				{featuredProducts.length === 0 && !featuredProductsLoading && featuredProductsError && (
					<Typography className="trend-products__latest-empty">Failed to load products.</Typography>
				)}
				{featuredProducts.length === 0 && !featuredProductsLoading && !featuredProductsError && (
					<Typography className="trend-products__latest-empty">No products yet</Typography>
				)}
			</Stack>
		</Box>
	);
};

export default FeaturedProductSidebar;

import React, { useState } from 'react';
import { Stack, Box, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Product } from '../../types/product/product';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { T } from '../../types/common';
import { useRouter } from 'next/router';
import StarIcon from '@mui/icons-material/Star';
import { formatterStr } from '../../utils';
import { Direction } from '../../enums/common.enum';

const SORT_DESC: Direction = 'DESC' as unknown as Direction;

const LATEST_PRODUCTS_INPUT = {
	page: 1,
	limit: 2,
	sort: 'createdAt',
	direction: SORT_DESC,
	search: {},
};

const LatestProducts = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const [latestProducts, setLatestProducts] = useState<Product[]>([]);

	useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: LATEST_PRODUCTS_INPUT },
		onCompleted: (data: T) => {
			setLatestProducts(data?.getProducts?.list ?? []);
		},
	});

	const goToProduct = (id: string) => router.push(`/product/detail?id=${id}`);

	if (device === 'mobile') {
		return (
			<Stack className="latest-products">
				<Stack className="latest-products__container">
					<Typography className="latest-products__title">Latest Products</Typography>
					<Stack className="latest-products__grid" gap={2}>
						{latestProducts.map((p) => (
							<Box
								key={p._id}
								className="latest-products__card"
								onClick={() => goToProduct(p._id)}
							>
								<Box
									className="latest-products__img"
									sx={{
										backgroundImage: `url(${p?.productImages?.[0] ? `${NEXT_PUBLIC_API_URL}/${p.productImages[0]}` : '/img/banner/header1.png'})`,
									}}
								/>
								<Box className="latest-products__body">
									<Typography className="latest-products__card-title">{p.productTitle}</Typography>
									<Stack direction="row" gap={0.5}>
										{[1, 2, 3, 4, 5].map((i) => (
											<StarIcon key={i} sx={{ fontSize: 14, color: '#fbbf24' }} />
										))}
									</Stack>
									<Typography className="latest-products__price">
										₩{formatterStr(p?.productPrice ?? 0)}
									</Typography>
								</Box>
							</Box>
						))}
					</Stack>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className="latest-products">
			<Stack className="latest-products__container">
				<Typography className="latest-products__title">Latest Products</Typography>
				<Stack className="latest-products__grid" direction="row" gap={2}>
					{latestProducts.map((p) => (
						<Box
							key={p._id}
							className="latest-products__card"
							onClick={() => goToProduct(p._id)}
						>
							<Box
								className="latest-products__img"
								sx={{
									backgroundImage: `url(${p?.productImages?.[0] ? `${NEXT_PUBLIC_API_URL}/${p.productImages[0]}` : '/img/banner/header1.png'})`,
								}}
							/>
							<Box className="latest-products__body">
								<Typography className="latest-products__card-title">{p.productTitle}</Typography>
								<Stack direction="row" gap={0.5}>
									{[1, 2, 3, 4, 5].map((i) => (
										<StarIcon key={i} sx={{ fontSize: 14, color: '#fbbf24' }} />
									))}
								</Stack>
								<Typography className="latest-products__price">
									₩{formatterStr(p?.productPrice ?? 0)}
								</Typography>
							</Box>
						</Box>
					))}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default LatestProducts;

import React, { useMemo, useState } from 'react';
import { Stack, Box, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import { Product } from '../../types/product/product';
import Link from 'next/link';
import { ProductsInquiry } from '../../types/product/product.input';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { T } from '../../types/common';
import PopularProductCard from './PopularProductCard';

interface PopularProductsProps {
	initialInput: ProductsInquiry;
}

const PopularProducts = (props: PopularProductsProps) => {
	const { initialInput } = props;
	const device = useDeviceDetect();
	const [popularProducts, setPopularProducts] = useState<Product[]>([]);
	const NAVY = '#1e3a5f';

	/** APOLLO REQUESTS **/
	const {
		loading: getProductsLoading,
		data: getProductsData,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setPopularProducts(data?.getProducts?.list);
		},
	});
	/** HANDLERS **/

	const hasProducts = useMemo(() => (popularProducts?.length ?? 0) > 0, [popularProducts?.length]);
	if (!popularProducts) return null;

	if (device === 'mobile') {
		return (
			<Stack className={'popular-properties'}>
				<Stack className={'container'}>
					<Box sx={{ width: '100%', px: 1 }}>
						<Typography variant="h6" fontWeight={800} sx={{ color: NAVY, letterSpacing: '-0.02em' }}>
							Popular products
						</Typography>
						<Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
							Trending now based on views
						</Typography>
					</Box>
					<Stack className={'card-box'}>
						<Swiper
							className={'popular-property-swiper'}
							slidesPerView={'auto'}
							centeredSlides={true}
							spaceBetween={25}
							modules={[Autoplay]}
						>
							{popularProducts.map((product: Product) => (
								<SwiperSlide key={product._id} className={'popular-property-slide'}>
									<PopularProductCard product={product} />
								</SwiperSlide>
							))}
						</Swiper>
					</Stack>
				</Stack>
			</Stack>
		);
	} else {
		return (
			<Stack className={'popular-properties'}>
				<Stack className={'container'}>
					<Stack className={'info-box'}>
						<Box component={'div'} className={'left'}>
							<Typography variant="h5" fontWeight={900} sx={{ color: NAVY, letterSpacing: '-0.02em' }}>
								Popular products
							</Typography>
							<Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>
								Trending now based on views
							</Typography>
						</Box>
						<Box component={'div'} className={'right'}>
							<div className={'more-box'}>
								<Link href={'/product'}>
									<span>Browse all products</span>
								</Link>
								<img src="/img/icons/rightup.svg" alt="" />
							</div>
						</Box>
					</Stack>
					<Stack className={'card-box'}>
						<Swiper
							className={'popular-property-swiper'}
							slidesPerView={'auto'}
							spaceBetween={25}
							modules={[Autoplay, Navigation, Pagination]}
							navigation={{
								nextEl: '.swiper-popular-next',
								prevEl: '.swiper-popular-prev',
							}}
							pagination={{
								el: '.swiper-popular-pagination',
							}}
						>
							{popularProducts.map((product: Product) => (
								<SwiperSlide key={product._id} className={'popular-property-slide'}>
									<PopularProductCard product={product} />
								</SwiperSlide>
							))}
						</Swiper>
					</Stack>
					{hasProducts && (
						<Stack className={'pagination-box'}>
							<WestIcon className={'swiper-popular-prev'} />
							<div className={'swiper-popular-pagination'}></div>
							<EastIcon className={'swiper-popular-next'} />
						</Stack>
					)}
				</Stack>
			</Stack>
		);
	}
};

PopularProducts.defaultProps = {
	initialInput: {
		page: 1,
		limit: 7,
		sort: 'productViews',
		direction: 'DESC',
		search: {},
	},
};

export default PopularProducts;

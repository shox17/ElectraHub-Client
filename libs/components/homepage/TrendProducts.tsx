import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Stack, Box, Button, Typography } from '@mui/material';
import { Direction } from '../../enums/common.enum';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import HeadsetMicIcon from '@mui/icons-material/HeadsetMic';
import PaymentIcon from '@mui/icons-material/Payment';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';
import StarIcon from '@mui/icons-material/Star';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import TrendProductCard from './TrendProductCard';
import { useMutation, useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { T } from '../../types/common';
import { LIKE_TARGET_PRODUCT } from '../../../apollo/user/mutation';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { Message } from '../../enums/common.enum';
import Link from 'next/link';
import { useRouter } from 'next/router';
import TopCategoriesLatest from './TopCategoriesLatest';
import PromoBanner from './PromoBanner';
import CategoryProducts from './CategoryProducts';
import DiscountBanner from './DiscountBanner';
import NewsletterBanner from './NewsletterBanner';
import OurBlog from './OurBlog';
import AppleWatchSeriesCard from './AppleWatchSeriesCard';
import FeaturedProductSidebar from './FeaturedProductSidebar';
import LatestProductsSidebar from './LatestProductsSidebar';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { formatterStr } from '../../utils';
import useBasket from '../../hooks/useBasket';

type TabKey = 'best-seller' | 'featured' | 'new';

const PRODUCTS_PER_PAGE = 3;
const SORT_DESC: Direction = 'DESC' as unknown as Direction;

const TAB_CONFIG: Record<TabKey, { label: string; input: Omit<ProductsInquiry, 'page' | 'limit'> }> = {
	'best-seller': {
		label: 'Best Seller',
		input: {
			sort: 'productLikes',
			direction: SORT_DESC,
			search: {},
		},
	},
	featured: {
		label: 'Featured Product',
		input: {
			sort: 'productRank',
			direction: SORT_DESC,
			search: {},
		},
	},
	new: {
		label: 'New Product',
		input: {
			sort: 'createdAt',
			direction: SORT_DESC,
			search: {},
		},
	},
};

const MOST_LIKES_INPUT: ProductsInquiry = {
	page: 1,
	limit: 1,
	sort: 'productLikes',
	direction: SORT_DESC,
	search: {},
};

const TESTIMONIALS = [
	{ name: 'Darrel Austin', image: '/img/products/t1.jpg', quote: 'It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout.' },
	{ name: 'Marcus Chen', image: '/img/products/t2.jpg', quote: 'The quality of products and customer service exceeded my expectations. I will definitely be ordering again!' },
	{ name: 'Sarah Mitchell', image: '/img/products/t3.jpg', quote: 'Fast delivery and great packaging. ElectraHub has become my go-to for electronics.' },
];

const TrendProducts = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const [activeTab, setActiveTab] = useState<TabKey>('featured');
	const [currentPage, setCurrentPage] = useState(1);
	const [testimonialIndex, setTestimonialIndex] = useState(0);
	const retryAttemptRef = useRef(0);

	const currentInput = useMemo(
		() => ({
			...TAB_CONFIG[activeTab].input,
			page: currentPage,
			limit: PRODUCTS_PER_PAGE,
		}),
		[activeTab, currentPage],
	);

	/** APOLLO REQUESTS **/
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	const {
		loading: getProductsLoading,
		data: getProductsData,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		nextFetchPolicy: 'cache-first',
		variables: { input: currentInput },
		notifyOnNetworkStatusChange: true,
	});

	const {
		data: mostLikesData,
		loading: mostLikesLoading,
		error: mostLikesError,
		refetch: refetchMostLikes,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-first',
		variables: { input: MOST_LIKES_INPUT },
	});

	const trendProducts = useMemo(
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

	/** Reset page when tab changes */
	useEffect(() => {
		setCurrentPage(1);
	}, [activeTab]);

	const topProduct = useMemo(
		() => ((mostLikesData?.getProducts?.list ?? []) as Product[])[0] ?? null,
		[mostLikesData],
	);

	const shouldShowProductsLoading = getProductsLoading || (!getProductsError && !getProductsData);

	// Some first-load requests can fail transiently; try once so the user doesn't need to refresh.
	useEffect(() => {
		if (!getProductsError) {
			retryAttemptRef.current = 0;
			return;
		}

		if (retryAttemptRef.current >= 1) return;
		retryAttemptRef.current += 1;

		const t = setTimeout(() => {
			void getProductsRefetch({ input: currentInput });
		}, 800);

		return () => clearTimeout(t);
	}, [getProductsError, currentInput, getProductsRefetch]);

	/** Testimonial auto-rotate */
	useEffect(() => {
		const timer = setInterval(() => {
			setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length);
		}, 4000);
		return () => clearInterval(timer);
	}, []);

	/** HANDLERS **/
	const likeProductHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProduct({ variables: { input: id } });
			await getProductsRefetch({ input: currentInput });
			await refetchMostLikes();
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

	if (device === 'mobile') {
		return (
			<Stack className="trend-products">
				<Stack className="trend-products__container">
					<span className="trend-products__title">Trending Products</span>
					<Stack className="trend-products__tabs">
						{(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => (
							<button
								key={key}
								type="button"
								className={`trend-products__tab ${activeTab === key ? 'active' : ''}`}
								onClick={() => setActiveTab(key)}
							>
								{TAB_CONFIG[key].label}
							</button>
						))}
					</Stack>
					<Stack className="trend-products__grid">
						{shouldShowProductsLoading ? (
							<Box className="trend-products__empty">Loading...</Box>
						) : getProductsError ? (
							<Box className="trend-products__empty">Failed to load products.</Box>
						) : trendProducts.length === 0 ? (
							<Box className="trend-products__empty">No products yet</Box>
						) : (
							trendProducts.map((product) => (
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
			</Stack>
		);
	}

	return (
		<Stack className="trend-products">
			<Stack className="trend-products__container" direction="row">
				<Stack className="trend-products__main" flex={1}>
					<Stack className="trend-products__header">
						<div className="trend-products__title-wrap">
							<h2 className="trend-products__title">Trending Products</h2>
						</div>
						<Stack className="trend-products__tabs-wrap" direction="row" alignItems="center" gap={1}>
							<Stack className="trend-products__tabs" direction="row">
								{(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => (
									<button
										key={key}
										type="button"
										className={`trend-products__tab ${activeTab === key ? 'active' : ''}`}
										onClick={() => setActiveTab(key)}
									>
										{TAB_CONFIG[key].label}
									</button>
								))}
							</Stack>
							<Stack className="trend-products__arrows" direction="row" gap={0.5}>
								<Button
									className="trend-products__arrow"
									onClick={handlePrev}
									aria-label="Previous page"
									disabled={!canGoPrev}
								>
									<WestIcon className="trend-products__arrow-icon" />
								</Button>
								<Button
									className="trend-products__arrow"
									onClick={handleNext}
									aria-label="Next page"
									disabled={!canGoNext}
								>
									<EastIcon className="trend-products__arrow-icon" />
								</Button>
							</Stack>
						</Stack>
					</Stack>

					<Stack className="trend-products__grid">
						{shouldShowProductsLoading ? (
							<Box className="trend-products__empty">Loading...</Box>
						) : getProductsError ? (
							<Box className="trend-products__empty">Failed to load products.</Box>
						) : trendProducts.length === 0 ? (
							<Box className="trend-products__empty">No products yet</Box>
						) : (
							trendProducts.map((product) => (
								<TrendProductCard
									product={product}
									likeProductHandler={likeProductHandler}
									onAddToCart={handleAddToCart}
									key={product._id}
								/>
							))
						)}
					</Stack>

					<Stack className="trend-products__banners" direction="row" gap={2}>
						<Link
							href={`/product?input=${encodeURIComponent(JSON.stringify({ page: 1, limit: 9, sort: 'createdAt', direction: 'DESC', search: { categoryList: ['WEARABLE'] } }))}`}
							className="trend-products__banner trend-products__banner--left"
							style={{ backgroundImage: 'url(/img/products/watch.jpg)' }}
						>
							<div className="trend-products__banner-content">
								<span className="trend-products__banner-tag">BIG SCREEN</span>
								<h3 className="trend-products__banner-title">SMART WATCH</h3>
								<p className="trend-products__banner-subtitle">SERIES 7</p>
								<span className="trend-products__banner-price">₩35,000</span>
							</div>
						</Link>
						<Link
							href={`/product?input=${encodeURIComponent(JSON.stringify({ page: 1, limit: 9, sort: 'createdAt', direction: 'DESC', search: { categoryList: ['ACCESSORY'] } }))}`}
							className="trend-products__banner trend-products__banner--right"
							style={{ backgroundImage: 'url(/img/products/display.jpg)' }}
						>
							<div className="trend-products__banner-content">
								<span className="trend-products__banner-tag">STUDIO DISPLAY</span>
								<h3 className="trend-products__banner-title">600 NITS OF</h3>
								<p className="trend-products__banner-subtitle">BRIGHTNESS</p>
								<span className="trend-products__banner-price">₩50,000</span>
							</div>
						</Link>
					</Stack>

					<Box className="trend-products__top-categories-wrap">
						<TopCategoriesLatest />
					</Box>

					<Box className="trend-products__promo-wrap">
						<PromoBanner />
					</Box>

					<Box className="trend-products__category-wrap">
						<CategoryProducts />
					</Box>

					<Box className="trend-products__discount-banner-wrap">
						<DiscountBanner />
					</Box>

					<Box className="trend-products__newsletter-wrap">
						<NewsletterBanner />
					</Box>

					<OurBlog />
				</Stack>

				<Stack className="trend-products__sidebar">
					<Box className="trend-products__sidebar-section">
						<h3 className="trend-products__sidebar-title">Special Trend Products</h3>
						{mostLikesLoading ? (
							<Box className="trend-products__special-placeholder">Loading...</Box>
						) : mostLikesError ? (
							<Box className="trend-products__special-placeholder">Failed to load product.</Box>
						) : topProduct ? (
							<Box
								className="trend-products__special-card"
								onClick={() => router.push(`/product/detail?id=${topProduct._id}`)}
							>
								<Box
									className="trend-products__special-img"
									sx={{
										backgroundImage: `url(${topProduct?.productImages?.[0] ? `${NEXT_PUBLIC_API_URL}/${topProduct.productImages[0]}` : '/img/banner/header1.png'})`,
									}}
								/>
								<Box className="trend-products__special-body">
									<Typography className="trend-products__special-title">{topProduct.productTitle}</Typography>
									<Stack className="trend-products__special-rating" direction="row">
										{[1, 2, 3, 4, 5].map((i) => (
											<StarIcon key={i} className="trend-products__special-star" />
										))}
									</Stack>
									<Typography className="trend-products__special-price">₩ {formatterStr(topProduct.productPrice)}</Typography>
									<Box component="span" className="trend-products__special-cta">View Product</Box>
								</Box>
							</Box>
						) : (
							<Box className="trend-products__special-placeholder">No products yet</Box>
						)}
					</Box>

					<Box className="trend-products__sidebar-section trend-products__sidebar-section--services">
						<h3 className="trend-products__sidebar-title">Our Services</h3>
						<Stack className="trend-products__services" gap={1.5}>
							<Box className="trend-products__service">
								<Box className="trend-products__service-icon-wrap">
									<HeadsetMicIcon className="trend-products__service-icon" />
								</Box>
								<Box className="trend-products__service-content">
									<Typography className="trend-products__service-title">24/7 Support</Typography>
									<Typography className="trend-products__service-desc">Round-the-clock customer assistance</Typography>
								</Box>
							</Box>
							<Box className="trend-products__service">
								<Box className="trend-products__service-icon-wrap">
									<PaymentIcon className="trend-products__service-icon" />
								</Box>
								<Box className="trend-products__service-content">
									<Typography className="trend-products__service-title">Secure Payment</Typography>
									<Typography className="trend-products__service-desc">Safe and encrypted transactions</Typography>
								</Box>
							</Box>
							<Box className="trend-products__service">
								<Box className="trend-products__service-icon-wrap">
									<LocalShippingIcon className="trend-products__service-icon" />
								</Box>
								<Box className="trend-products__service-content">
									<Typography className="trend-products__service-title">Free Delivery</Typography>
									<Typography className="trend-products__service-desc">Free delivery for orders over ₩500,000</Typography>
								</Box>
							</Box>
						</Stack>
					</Box>

					<LatestProductsSidebar />

					<Box className="trend-products__sidebar-section trend-products__sidebar-section--testimonials">
						<h3 className="trend-products__sidebar-title">Our Testimonials</h3>
						<Box className="trend-products__testimonials">
							<Box key={testimonialIndex} className="trend-products__testimonial-card trend-products__testimonial-animate">
								<Box className="trend-products__testimonial-card-inner">
									<Box className="trend-products__testimonial-avatar-wrap">
										<img
											src={TESTIMONIALS[testimonialIndex].image}
											alt={TESTIMONIALS[testimonialIndex].name}
											className="trend-products__testimonial-avatar"
										/>
									</Box>
									<Stack direction="row" className="trend-products__testimonial-stars">
										{[1, 2, 3, 4, 5].map((j) => (
											<StarIcon key={j} className="trend-products__testimonial-star" sx={{ color: '#fbbf24' }} />
										))}
									</Stack>
									<Typography className="trend-products__testimonial-quote">&quot;{TESTIMONIALS[testimonialIndex].quote}&quot;</Typography>
									<Typography className="trend-products__testimonial-name">{TESTIMONIALS[testimonialIndex].name}</Typography>
								</Box>
								<Stack direction="row" justifyContent="center" gap={0.5} className="trend-products__testimonial-dots">
									{TESTIMONIALS.map((_, dotIdx) => (
										<Box
											key={dotIdx}
											className={`trend-products__testimonial-dot ${dotIdx === testimonialIndex ? 'active' : ''}`}
											onClick={() => setTestimonialIndex(dotIdx)}
										/>
									))}
								</Stack>
							</Box>
						</Box>
					</Box>

					<Box className="trend-products__sidebar-section trend-products__sidebar-section--apple-watch">
						<AppleWatchSeriesCard />
					</Box>

					<FeaturedProductSidebar />

					<Box className="trend-products__sidebar-section trend-products__sidebar-section--inquiry">
						<h3 className="trend-products__sidebar-title">Inquiry Number</h3>
						<Stack className="trend-products__inquiry-card" gap={1.25} alignItems="center">
							<Box className="trend-products__inquiry-divider" />
							<Typography className="trend-products__inquiry-label">Call Us:</Typography>
							<Typography className="trend-products__inquiry-number">+82 10 5698 0844</Typography>
							<Typography className="trend-products__inquiry-or">Or</Typography>
							<Box component="button" type="button" className="trend-products__inquiry-btn">
								Inquiry Now
							</Box>
						</Stack>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default TrendProducts;

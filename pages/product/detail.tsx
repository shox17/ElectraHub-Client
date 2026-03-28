import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { Backdrop, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutFull from '../../libs/components/layout/LayoutFull';
import { NextPage } from 'next';
import Review from '../../libs/components/product/Review';
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore, { Autoplay, Navigation, Pagination } from 'swiper';
import ProductBigCard from '../../libs/components/common/ProductBigCard';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import moment from 'moment';
import { formatterStr } from '../../libs/utils';
import { NEXT_PUBLIC_API_URL } from '../../libs/config';
import { userVar } from '../../apollo/store';
import { CommentInput, CommentsInquiry } from '../../libs/types/comment/comment.input';
import { Comment } from '../../libs/types/comment/comment';
import { Pagination as MuiPagination } from '@mui/material';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import StorefrontIcon from '@mui/icons-material/Storefront';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CategoryIcon from '@mui/icons-material/Category';
import SecurityIcon from '@mui/icons-material/Security';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import StarIcon from '@mui/icons-material/Star';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import HomeIcon from '@mui/icons-material/Home';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import 'swiper/css';
import 'swiper/css/pagination';
import { GET_COMMENTS, GET_PRODUCTS, GET_PRODUCT } from '../../apollo/user/query';
import { Direction, Message } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import {
	sweetConfirmAlert,
	sweetErrorHandling,
	sweetMixinErrorAlert,
	sweetTopSmallSuccessAlert,
} from '../../libs/sweetAlert';
import { CREATE_COMMENT, LIKE_TARGET_PRODUCT, UPDATE_COMMENT } from '../../apollo/user/mutation';
import { CommentGroup, CommentStatus } from '../../libs/enums/comment.enum';
import { Product } from '../../libs/types/product/product';
import { findCommentById } from '../../libs/utils/commentTree';
import useBasket from '../../libs/hooks/useBasket';
import { ProductStatus } from '../../libs/enums/product.enum';
import { saveBuyNowItems } from '../../libs/utils/buyNowCheckout';

const PRODUCT_COMMENT_EDIT_MAX = 100;

SwiperCore.use([Autoplay, Navigation, Pagination]);

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const ProductDetail: NextPage = ({ initialComment, ...props }: any) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [productId, setProductId] = useState<string | null>(null);
	const [product, setProduct] = useState<Product | null>(null);
	const [slideImage, setSlideImage] = useState<string>('');
	const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
	const [commentInquiry, setCommentInquiry] = useState<CommentsInquiry>(initialComment);
	const [productComments, setProductComments] = useState<Comment[]>([]);
	const [commentTotal, setCommentTotal] = useState<number>(0);
	const [insertCommentData, setInsertCommentData] = useState<CommentInput>({
		commentGroup: CommentGroup.PRODUCT,
		commentContent: '',
		commentRefId: '',
	});
	/** Same edit modal pattern as community article comments */
	const [openCommentEditBackdrop, setOpenCommentEditBackdrop] = useState(false);
	const [updatedComment, setUpdatedComment] = useState('');
	const [updatedCommentId, setUpdatedCommentId] = useState('');
	const [updatedCommentWordsCnt, setUpdatedCommentWordsCnt] = useState(0);

	const { onAdd } = useBasket();
	const handleAddToCart = useCallback(() => {
		if (!product?._id) return;
		const image = product.productImages?.[0] ?? '';
		onAdd({
			_id: product._id,
			quantity: 1,
			productTitle: product.productTitle ?? '',
			productPrice: product.productPrice ?? 0,
			image,
		});
		sweetTopSmallSuccessAlert('Added to cart', 1500).then();
	}, [onAdd, product]);

	/** Checkout with this product only — does not add to cart or change existing cart items. */
	const handleBuyNow = useCallback(() => {
		if (!product?._id) return;
		const image = product.productImages?.[0] ?? '';
		saveBuyNowItems([
			{
				_id: product._id,
				quantity: 1,
				productTitle: product.productTitle ?? '',
				productPrice: product.productPrice ?? 0,
				image,
			},
		]);
		void router.push('/checkout?buyNow=1');
	}, [product, router]);

	/** APOLLO REQUESTS **/
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);
	const [createComment] = useMutation(CREATE_COMMENT);
	const [updateComment] = useMutation(UPDATE_COMMENT);

	const {
		loading: getProductLoading,
		data: getProductData,
		error: getProductError,
		refetch: getProductRefetch,
	} = useQuery(GET_PRODUCT, {
		fetchPolicy: 'cache-and-network',
		variables: { input: productId },
		skip: !productId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getProduct) setProduct(data?.getProduct);
			if (data?.getProduct?.productImages?.[0]) setSlideImage(data.getProduct.productImages[0]);
		},
	});

	const {
		loading: getProductsLoading,
		data: getProductsData,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 5,
				sort: 'createdAt',
				direction: ('DESC' as unknown) as Direction,
				search: {
					categoryList: product?.productCategory ? [product.productCategory] : [],
				},
			},
		},
		skip: !productId || !product,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getProducts?.list) {
				const list = data.getProducts.list as Product[];
				const filtered = productId ? list.filter((p: Product) => p._id !== productId) : list;
				setSimilarProducts(filtered.slice(0, 4));
			}
		},
	});

	const {
		loading: getCommentsLoading,
		data: getCommentsData,
		error: getCommentsError,
		refetch: getCommentsRefetch,
	} = useQuery(GET_COMMENTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialComment },
		skip: !commentInquiry.search.commentRefId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getComments?.list) setProductComments(data.getComments.list);
			setCommentTotal(data?.getComments?.metaCounter[0]?.total ?? 0);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (router.query.id) {
			const id = router.query.id as string;
			setProductId(id);
			setCommentInquiry({
				...commentInquiry,
				search: { commentRefId: id, commentGroup: CommentGroup.PRODUCT },
			});
			setInsertCommentData({
				...insertCommentData,
				commentRefId: id,
			});
		}
	}, [router]);

	useEffect(() => {
		if (commentInquiry.search.commentRefId) {
			getCommentsRefetch({ input: commentInquiry });
		}
	}, [commentInquiry]);

	/** HANDLERS **/
	const changeImageHandler = (image: string) => {
		setSlideImage(image);
	};

	const likeProductHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);

			await likeTargetProduct({ variables: { input: id } });
			await getProductRefetch({ variables: { input: id } });
			await getProductsRefetch({
				variables: {
					input: {
						page: 1,
						limit: 5,
						sort: 'createdAt',
						direction: ('DESC' as unknown) as Direction,
						search: {
							categoryList: product?.productCategory ? [product.productCategory] : [],
						},
					},
				},
			});
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			sweetMixinErrorAlert(err?.message ?? '').then();
		}
	};

	const createCommentHandler = async () => {
		try {
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);
			await createComment({ variables: { input: insertCommentData } });

			setInsertCommentData({ ...insertCommentData, commentContent: '' });

			await getCommentsRefetch({ input: commentInquiry });
		} catch (err) {
			await sweetErrorHandling(err);
		}
	};

	const createReplyHandler = async (parentId: string, content: string) => {
		try {
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);
			if (!commentInquiry.search.commentRefId) return;
			await createComment({
				variables: {
					input: {
						commentGroup: CommentGroup.PRODUCT,
						commentRefId: commentInquiry.search.commentRefId,
						commentContent: content,
						parentId,
					},
				},
			});
			await getCommentsRefetch({ input: commentInquiry });
			await sweetTopSmallSuccessAlert('Reply posted', 800);
		} catch (err) {
			await sweetErrorHandling(err);
		}
	};

	const requestEditComment = (commentId: string, content: string) => {
		const v = content.slice(0, PRODUCT_COMMENT_EDIT_MAX);
		setUpdatedComment(v);
		setUpdatedCommentWordsCnt(v.length);
		setUpdatedCommentId(commentId);
		setOpenCommentEditBackdrop(true);
	};

	const cancelCommentEditHandler = () => {
		setOpenCommentEditBackdrop(false);
		setUpdatedComment('');
		setUpdatedCommentWordsCnt(0);
		setUpdatedCommentId('');
	};

	const updateCommentInputHandler = (value: string) => {
		const v = value.slice(0, PRODUCT_COMMENT_EDIT_MAX);
		setUpdatedCommentWordsCnt(v.length);
		setUpdatedComment(v);
	};

	const saveUpdatedComment = async () => {
		try {
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);
			if (!updatedCommentId) return;
			const existing = findCommentById(productComments, updatedCommentId)?.commentContent;
			if (updatedComment === existing) {
				cancelCommentEditHandler();
				return;
			}
			await updateComment({
				variables: {
					input: {
						_id: updatedCommentId,
						commentContent: updatedComment,
					},
				},
			});
			await getCommentsRefetch({ input: commentInquiry });
			await sweetTopSmallSuccessAlert('Successfully updated!', 800);
			cancelCommentEditHandler();
		} catch (err) {
			await sweetErrorHandling(err);
		}
	};

	const deleteCommentHandler = async (commentId: string) => {
		try {
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);
			if (!(await sweetConfirmAlert('Delete this comment?'))) return;
			await updateComment({
				variables: {
					input: {
						_id: commentId,
						commentStatus: CommentStatus.DELETE,
					},
				},
			});
			await getCommentsRefetch({ input: commentInquiry });
			await sweetTopSmallSuccessAlert('Comment removed', 800);
		} catch (err) {
			await sweetErrorHandling(err);
		}
	};

	if (getProductLoading) {
		return (
			<Stack sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '1080px' }}>
				<CircularProgress size={'4rem'} />
			</Stack>
		);
	}

	if (!product && !getProductLoading) {
		return null;
	}

	const commentPaginationChangeHandler = async (event: ChangeEvent<unknown>, value: number) => {
		commentInquiry.page = value;
		setCommentInquiry({ ...commentInquiry });
	};

	if (device === 'mobile') {
		return <div>PRODUCT DETAIL PAGE</div>;
	} else {
		return (
			<div id={'property-detail-page'}>
				<div className={'container'}>
					<Stack className={'property-detail-config'}>
						<Stack className={'property-info-config'}>
							<Stack className={'detail-header'}>
								<Stack className={'detail-breadcrumb'} direction="row" alignItems="center" flexWrap="wrap">
									<Link href="/" className={'breadcrumb-link'}>
										<HomeIcon sx={{ fontSize: 16 }} /> Home
									</Link>
									<ChevronRightIcon className={'breadcrumb-sep'} sx={{ fontSize: 18 }} />
									<Link href="/product" className={'breadcrumb-link'}>
										Products
									</Link>
									{product?.productCategory && (
										<>
											<ChevronRightIcon className={'breadcrumb-sep'} sx={{ fontSize: 18 }} />
											<Link href={`/product?category=${encodeURIComponent(product.productCategory)}`} className={'breadcrumb-link'}>
												{product.productCategory}
											</Link>
										</>
									)}
									<ChevronRightIcon className={'breadcrumb-sep'} sx={{ fontSize: 18 }} />
									<Typography component="span" className={'breadcrumb-current'}>
										{product?.productTitle ?? 'Product Detail'}
									</Typography>
								</Stack>
								<Typography className={'detail-title'}>Product Detail</Typography>
								<Typography className={'detail-tagline'}>View details and specifications</Typography>
							</Stack>
							<Stack className={'images-and-card'}>
								<Stack className={'images'}>
									<Stack className={'main-image'}>
										<img
											src={slideImage ? `${NEXT_PUBLIC_API_URL}/${slideImage}` : '/img/product/placeholder.png'}
											alt={'main-image'}
										/>
									</Stack>
									<Stack className={'sub-images'}>
										{product?.productImages?.map((subImg: string) => {
											const imagePath: string = `${NEXT_PUBLIC_API_URL}/${subImg}`;
											const isSelected = slideImage === subImg;
											return (
												<Stack
													className={`sub-img-box${isSelected ? ' sub-img-box--active' : ''}`}
													onClick={() => changeImageHandler(subImg)}
													key={subImg}
												>
													<img src={imagePath} alt={'sub-image'} />
												</Stack>
											);
										})}
									</Stack>
								</Stack>
								<Stack className={'product-purchase-card-wrap'}>
								<Stack className={'product-purchase-card'}>
									<Typography className={'card-title'}>{product?.productTitle}</Typography>
									<Stack className={'card-top-row'}>
										<Stack direction="row" alignItems="center" gap={0.5}>
											<LocationOnIcon sx={{ fontSize: 18, color: '#64748b' }} />
											<Typography className={'card-meta-text'}>{product?.storeCity ?? '—'}</Typography>
										</Stack>
										<Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
											{product?.pickupAvailable && (
												<Stack direction="row" alignItems="center" gap={0.5}>
													<StorefrontIcon sx={{ fontSize: 18, color: '#1e3a5f' }} />
													<Typography className={'card-badge'}>Pickup</Typography>
												</Stack>
											)}
											{product?.deliveryAvailable && (
												<Stack direction="row" alignItems="center" gap={0.5}>
													<LocalShippingIcon sx={{ fontSize: 18, color: '#1e3a5f' }} />
													<Typography className={'card-badge'}>Delivery</Typography>
												</Stack>
											)}
											<Stack direction="row" alignItems="center" gap={0.5}>
												<AccessTimeIcon sx={{ fontSize: 18, color: '#64748b' }} />
												<Typography className={'card-meta-text'}>{moment().diff(product?.createdAt, 'days')} days ago</Typography>
											</Stack>
										</Stack>
									</Stack>
									<Typography className={'card-price'}>${formatterStr(product?.productPrice ?? 0)}</Typography>
									<Stack className={'card-meta'}>
										<Stack direction="row" alignItems="center" gap={0.5}>
											<CategoryIcon sx={{ fontSize: 18, color: '#64748b' }} />
											<Typography className={'card-meta-text'}>{product?.productCategory ?? '—'}</Typography>
										</Stack>
										<Stack direction="row" alignItems="center" gap={0.5}>
											<LocationOnIcon sx={{ fontSize: 18, color: '#64748b' }} />
											<Typography className={'card-meta-text'}>{product?.storeCity ?? '—'}</Typography>
										</Stack>
										<Stack direction="row" alignItems="center" gap={0.5}>
											<SecurityIcon sx={{ fontSize: 18, color: '#64748b' }} />
											<Typography className={'card-meta-text'}>{product?.warrantyMonths != null ? `${product.warrantyMonths} mo` : '—'}</Typography>
										</Stack>
										{product?.brand && (
											<Typography className={'card-meta-text'}>Brand: {product.brand}</Typography>
										)}
										{product?.model && (
											<Typography className={'card-meta-text'}>Model: {product.model}</Typography>
										)}
									</Stack>
									<Stack className={'card-views-likes'}>
										<Stack direction="row" alignItems="center" gap={0.5}>
											<RemoveRedEyeIcon sx={{ fontSize: 18, color: '#64748b' }} />
											<Typography className={'card-meta-text'}>{product?.productViews ?? 0} views</Typography>
										</Stack>
										<Stack direction="row" alignItems="center" gap={0.5}>
											{product?.meLiked && product?.meLiked[0]?.myFavorite ? (
												<FavoriteIcon color="primary" fontSize="small" />
											) : (
												<FavoriteBorderIcon
													fontSize="small"
													// @ts-ignore
													onClick={() => likeProductHandler(user, product?._id)}
												/>
											)}
											<Typography className={'card-meta-text'}>{product?.productLikes ?? 0} likes</Typography>
										</Stack>
									</Stack>
									<Stack className={'card-actions'}>
										<Button
											className={'btn-add-cart'}
											variant="outlined"
											startIcon={<ShoppingCartIcon />}
											disabled={product?.productStatus === ProductStatus.OUT_OF_STOCK}
											onClick={handleAddToCart}
										>
											Add to Cart
										</Button>
										<Button
											className={'btn-buy-now'}
											variant="contained"
											disabled={product?.productStatus === ProductStatus.OUT_OF_STOCK}
											onClick={handleBuyNow}
										>
											Buy Now
										</Button>
									</Stack>
								</Stack>
								</Stack>
							</Stack>
						</Stack>
						<Stack className={'property-desc-config'}>
							<Stack className={'left-config'}>
								<Stack className={'options-config'}>
									<Stack className={'option'}>
										<Stack className={'svg-box'}>
											<SecurityIcon sx={{ fontSize: 24, color: '#1e3a5f' }} />
										</Stack>
										<Stack className={'option-includes'}>
											<Typography className={'title'}>Warranty</Typography>
											<Typography className={'option-data'}>{product?.warrantyMonths != null ? `${product.warrantyMonths} mo` : '—'}</Typography>
										</Stack>
									</Stack>
									<Stack className={'option'}>
										<Stack className={'svg-box'}>
											<StorefrontIcon sx={{ fontSize: 24, color: '#1e3a5f' }} />
										</Stack>
										<Stack className={'option-includes'}>
											<Typography className={'title'}>Pickup Available</Typography>
											<Typography className={'option-data'}>{product?.pickupAvailable ? 'Yes' : 'No'}</Typography>
										</Stack>
									</Stack>
									<Stack className={'option'}>
										<Stack className={'svg-box'}>
											<CalendarTodayIcon sx={{ fontSize: 24, color: '#1e3a5f' }} />
										</Stack>
										<Stack className={'option-includes'}>
											<Typography className={'title'}>Year Manufactured</Typography>
											<Typography className={'option-data'}>{moment(product?.createdAt).format('YYYY')}</Typography>
										</Stack>
									</Stack>
									<Stack className={'option'}>
										<Stack className={'svg-box'}>
											<SecurityIcon sx={{ fontSize: 24, color: '#1e3a5f' }} />
										</Stack>
										<Stack className={'option-includes'}>
											<Typography className={'title'}>Warranty</Typography>
											<Typography className={'option-data'}>{product?.warrantyMonths != null ? `${product.warrantyMonths} mo` : '—'}</Typography>
										</Stack>
									</Stack>
									<Stack className={'option'}>
										<Stack className={'svg-box'}>
											<CategoryIcon sx={{ fontSize: 24, color: '#1e3a5f' }} />
										</Stack>
										<Stack className={'option-includes'}>
											<Typography className={'title'}>Product Category</Typography>
											<Typography className={'option-data'}>{product?.productCategory}</Typography>
										</Stack>
									</Stack>
								</Stack>
								<Stack className={'prop-desc-config'}>
									<Stack className={'top'}>
										<Typography className={'title'}>Product Description</Typography>
										<Typography className={'desc'}>{product?.productDesc ?? 'No Description!'}</Typography>
									</Stack>
									<Stack className={'bottom'}>
										<Typography className={'title'}>Product Details</Typography>
										<Stack className={'info-box'}>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Category</Typography>
												<Typography className={'data'}>{product?.productCategory ?? '—'}</Typography>
											</Box>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Brand</Typography>
												<Typography className={'data'}>{product?.brand ?? '—'}</Typography>
											</Box>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Model</Typography>
												<Typography className={'data'}>{product?.model ?? '—'}</Typography>
											</Box>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Price</Typography>
												<Typography className={'data'}>${formatterStr(product?.productPrice ?? 0)}</Typography>
											</Box>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Delivery & Pickup</Typography>
												<Typography className={'data'}>
													{product?.pickupAvailable && 'Pickup'}
													{product?.pickupAvailable && product?.deliveryAvailable && ', '}
													{product?.deliveryAvailable && 'Delivery'}
													{!product?.pickupAvailable && !product?.deliveryAvailable && '—'}
												</Typography>
											</Box>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Warranty</Typography>
												<Typography className={'data'}>{product?.warrantyMonths != null ? `${product.warrantyMonths} months` : '—'}</Typography>
											</Box>
											<Box component={'div'} className={'info'}>
												<Typography className={'title'}>Listed</Typography>
												<Typography className={'data'}>{product?.createdAt ? moment(product.createdAt).format('YYYY-MM-DD') : '—'}</Typography>
											</Box>
										</Stack>
										{product?.specs && typeof product.specs === 'object' && Object.keys(product.specs).length > 0 && (
											<Stack className={'specs-box'}>
												{Object.entries(product.specs).map(([specName, specValue]) => (
													<Box component={'div'} className={'info'} key={specName}>
														<Typography className={'title'}>{specName}</Typography>
														<Typography className={'data'}>
															{specValue != null && specValue !== '' ? String(specValue) : '—'}
														</Typography>
													</Box>
												))}
											</Stack>
										)}
									</Stack>
								</Stack>
								<Stack className={'address-config'}>
									<Typography className={'title'}>Store location</Typography>
									{product?.storeAddress && (
										<Typography className={'address-text'}>{product.storeAddress}</Typography>
									)}
									<Stack className={'map-box'}>
										<iframe
											title="Store location"
											src={`https://www.google.com/maps?q=${encodeURIComponent(
												product?.storeAddress?.trim() || product?.storeCity || 'Seoul, South Korea'
											)}&output=embed`}
											width="100%"
											height="100%"
											style={{ border: 0 }}
											allowFullScreen={true}
											loading="lazy"
											referrerPolicy="no-referrer-when-downgrade"
										></iframe>
									</Stack>
								</Stack>
								{commentTotal !== 0 && (
									<Stack className={'reviews-config'}>
										<Stack className={'filter-box'}>
											<Stack className={'review-cnt'}>
												<StarIcon sx={{ fontSize: 18, color: '#1e3a5f' }} />
												<Typography className={'reviews'}>{commentTotal} reviews</Typography>
											</Stack>
										</Stack>
										<Stack className={'review-list'}>
											{productComments?.map((comment: Comment) => {
												return (
													<Review
														comment={comment}
														key={comment?._id}
														onReply={createReplyHandler}
														onRequestEdit={requestEditComment}
														onRequestDelete={deleteCommentHandler}
													/>
												);
											})}
											<Box component={'div'} className={'pagination-box'}>
												<MuiPagination
													page={commentInquiry.page}
													count={Math.ceil(commentTotal / commentInquiry.limit)}
													onChange={commentPaginationChangeHandler}
													shape="circular"
													color="primary"
												/>
											</Box>
										</Stack>
									</Stack>
								)}
								<Stack className={'leave-review-config'}>
									<Typography className={'main-title'}>Leave A Review</Typography>
									<Typography className={'review-title'}>Review</Typography>
									<textarea
										onChange={({ target: { value } }: any) => {
											setInsertCommentData({ ...insertCommentData, commentContent: value });
										}}
										value={insertCommentData.commentContent}
									></textarea>
									<Box className={'submit-btn'} component={'div'}>
										<Button
											className={'submit-review'}
											disabled={insertCommentData.commentContent === '' || user?._id === ''}
											onClick={createCommentHandler}
										>
											<Typography className={'title'}>Submit</Typography>
										</Button>
									</Box>
								</Stack>
							</Stack>

							<Backdrop open={openCommentEditBackdrop} sx={{ zIndex: 1300 }}>
								<Stack className="update-comment-modal">
									<Typography className="update-comment-title">Update comment</Typography>
									<input
										autoFocus
										value={updatedComment}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
											updateCommentInputHandler(e.target.value)
										}
										className="update-comment-input"
									/>
									<Stack direction="row" justifyContent="space-between" alignItems="center">
										<Typography className="update-char-count">
											{updatedCommentWordsCnt}/{PRODUCT_COMMENT_EDIT_MAX}
										</Typography>
										<Stack direction="row" gap={1}>
											<Button variant="outlined" onClick={cancelCommentEditHandler}>
												Cancel
											</Button>
											<Button variant="contained" onClick={() => void saveUpdatedComment()}>
												Update
											</Button>
										</Stack>
									</Stack>
								</Stack>
							</Backdrop>
						</Stack>
						{similarProducts.length !== 0 && (
							<Stack className={'similar-properties-config'}>
								<Stack className={'title-pagination-box'}>
									<Stack className={'title-box'}>
										<Typography className={'main-title'}>You May Also Like</Typography>
										<Typography className={'sub-title'}>Same category products</Typography>
									</Stack>
									<Stack className={'pagination-box'}>
										<WestIcon className={'swiper-similar-prev'} />
										<div className={'swiper-similar-pagination'}></div>
										<EastIcon className={'swiper-similar-next'} />
									</Stack>
								</Stack>
								<Stack className={'cards-box'}>
									<Swiper
										className={'similar-homes-swiper'}
										slidesPerView={'auto'}
										spaceBetween={35}
										modules={[Autoplay, Navigation, Pagination]}
										navigation={{
											nextEl: '.swiper-similar-next',
											prevEl: '.swiper-similar-prev',
										}}
										pagination={{
											el: '.swiper-similar-pagination',
										}}
									>
										{similarProducts.map((item: Product) => (
											<SwiperSlide className={'similar-homes-slide'} key={item.productTitle ?? item._id}>
												<ProductBigCard
													product={item}
													likeProductHandler={likeProductHandler}
													variant="similar"
												/>
											</SwiperSlide>
										))}
									</Swiper>
								</Stack>
							</Stack>
						)}
					</Stack>
				</div>
			</div>
		);
	}
};

ProductDetail.defaultProps = {
	initialComment: {
		page: 1,
		limit: 5,
		sort: 'createdAt',
		direction: 'DESC',
		search: {
			commentRefId: '',
		},
	},
};

export default withLayoutFull(ProductDetail);

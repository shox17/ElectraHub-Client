import React, { ChangeEvent, useEffect, useState } from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import ProductBigCard from '../../libs/components/common/ProductBigCard';
import ReviewCard from '../../libs/components/agent/ReviewCard';
import { Box, Button, Pagination, Stack, Typography } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import StorefrontIcon from '@mui/icons-material/Storefront';
import VerifiedIcon from '@mui/icons-material/Verified';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useRouter } from 'next/router';
import { Product } from '../../libs/types/product/product';
import { Member } from '../../libs/types/member/member';
import { sweetErrorHandling, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { userVar } from '../../apollo/store';
import { ProductsInquiry } from '../../libs/types/product/product.input';
import { CommentInput, CommentsInquiry } from '../../libs/types/comment/comment.input';
import { Comment } from '../../libs/types/comment/comment';
import { CommentGroup } from '../../libs/enums/comment.enum';
import { Messages, NEXT_PUBLIC_API_URL } from '../../libs/config';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { CREATE_COMMENT, LIKE_TARGET_PRODUCT } from '../../apollo/user/mutation';
import { GET_COMMENTS, GET_MEMBER, GET_PRODUCTS } from '../../apollo/user/query';
import { T } from '../../libs/types/common';
import { Message } from '../../libs/enums/common.enum';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const AgentDetail: NextPage = ({ initialInput, initialComment, ...props }: any) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [agentId, setAgentId] = useState<string | null>(null);
	const [agent, setAgent] = useState<Member | null>(null);
	const [searchFilter, setSearchFilter] = useState<ProductsInquiry>(initialInput);
	const [agentProperties, setAgentProperties] = useState<Product[]>([]);
	const [productTotal, setProductTotal] = useState<number>(0);
	const [commentInquiry, setCommentInquiry] = useState<CommentsInquiry>(initialComment);
	const [agentComments, setAgentComments] = useState<Comment[]>([]);
	const [commentTotal, setCommentTotal] = useState<number>(0);
	const [insertCommentData, setInsertCommentData] = useState<CommentInput>({
		commentGroup: CommentGroup.MEMBER,
		commentContent: '',
		commentRefId: '',
	});

	/** APOLLO REQUESTS **/
	const [createComment] = useMutation(CREATE_COMMENT);
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	const {
		loading: getMemberLoading,
		data: getMemberData,
		error: getMemberError,
		refetch: getMemberRefetch,
	} = useQuery(GET_MEMBER, {
		fetchPolicy: 'cache-and-network',
		variables: { input: agentId },
		skip: !agentId,
		onCompleted: (data: T) => {
			setAgent(data?.getMember);
			setSearchFilter({
				...searchFilter,
				search: {
					memberId: data?.getMember?._id,
				},
			});
			setCommentInquiry({
				...commentInquiry,
				search: {
					commentRefId: data?.getMember?._id,
					commentGroup: CommentGroup.MEMBER,
				},
			});
			setInsertCommentData({
				...insertCommentData,
				commentRefId: data?.getMember?._id,
				commentGroup: CommentGroup.MEMBER,
			});
		},
	});

	const {
		loading: getProductsLoading,
		data: getProductsData,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
		skip: !searchFilter.search.memberId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setAgentProperties(data?.getProducts?.list);
			setProductTotal(data?.getProducts?.metaCounter[0]?.total ?? 0);
		},
	});

	const {
		loading: getCommentsLoading,
		data: getCommentsData,
		error: getCommentsError,
		refetch: getCommentsRefetch,
	} = useQuery(GET_COMMENTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: commentInquiry },
		skip: !commentInquiry.search.commentRefId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setAgentComments(data?.getComments?.list);
			setCommentTotal(data?.getComments?.metaCounter[0]?.total ?? 0);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (router.query.agentId) setAgentId(router.query.agentId as string);
	}, [router]);

	useEffect(() => {
		if (searchFilter.search.memberId) {
			getProductsRefetch({ variables: { input: searchFilter } }).then();
		}
	}, [searchFilter]);
	useEffect(() => {
		if (commentInquiry.search.commentRefId) {
			getCommentsRefetch({ variables: { input: commentInquiry } }).then();
		}
	}, [commentInquiry]);

	/** HANDLERS **/
	const redirectToMemberPageHandler = async (memberId: string) => {
		try {
			if (memberId === user?._id) await router.push(`/mypage?memberId=${memberId}`);
			else await router.push(`/member?memberId=${memberId}`);
		} catch (error) {
			await sweetErrorHandling(error);
		}
	};

	const productPaginationChangeHandler = async (event: ChangeEvent<unknown>, value: number) => {
		searchFilter.page = value;
		setSearchFilter({ ...searchFilter });
	};

	const commentPaginationChangeHandler = async (event: ChangeEvent<unknown>, value: number) => {
		commentInquiry.page = value;
		setCommentInquiry({ ...commentInquiry });
	};

	const createCommentHandler = async () => {
		try {
			if (!user?._id) throw new Error(Messages.error2);
			if (user?._id === agentId) throw new Error('Cannot write review for yourself');

			await createComment({
				variables: {
					input: insertCommentData,
				},
			});
			setInsertCommentData({ ...insertCommentData, commentContent: '' });
			await getCommentsRefetch({ input: commentInquiry });
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	};

	const createReplyHandler = async (parentId: string, content: string) => {
		try {
			if (!user?._id) throw new Error(Messages.error2);
			if (!commentInquiry.search.commentRefId) return;

			await createComment({
				variables: {
					input: {
						commentGroup: CommentGroup.MEMBER,
						commentRefId: commentInquiry.search.commentRefId,
						commentContent: content,
						parentId,
					},
				},
			});
			await getCommentsRefetch({ input: commentInquiry });
			await sweetTopSmallSuccessAlert('Reply posted', 800);
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	};

	const likeProductHandler = async (user: any, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Messages.error2);

			await likeTargetProduct({
				variables: { input: id },
			});

			await getProductsRefetch({ input: searchFilter });

			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error, likeProductHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const shopName = agent?.shopProfile?.shopName || agent?.memberFullName || agent?.memberNick;
	const shopCity = agent?.shopProfile?.shopCity || agent?.memberAddress;
	const rating = agent?.shopProfile?.ratingAvg;
	const totalReviews = agent?.shopProfile?.totalReviews;
	const isVerified = agent?.shopProfile?.isVerified;

	if (!agentId) return null;
	if (getMemberLoading && !agent) {
		return (
			<Stack className={'shop-detail-page'}>
				<Stack className={'container'} sx={{ justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
					<Typography color="textSecondary">Loading shop...</Typography>
				</Stack>
			</Stack>
		);
	}
	if (!agent) return null;
	if (device === 'mobile') {
		return <div>SHOP DETAIL PAGE MOBILE</div>;
	} else {
		return (
			<Stack className={'shop-detail-page'}>
				<Stack className={'container'}>
					{/* Shop header card */}
					<Box component={'div'} className={'shop-header-card'}>
						<Box
							component={'div'}
							className={'shop-avatar'}
							onClick={() => redirectToMemberPageHandler(agent?._id as string)}
							sx={{
								backgroundImage: `url(${agent?.memberImage ? `${NEXT_PUBLIC_API_URL}/${agent?.memberImage}` : '/img/profile/defaultUser.svg'})`,
							}}
						/>
						<Box component={'div'} className={'shop-meta'}>
							<Box component={'div'} className={'shop-name-row'}>
								<Typography component={'strong'} className={'shop-name'}>
									{shopName}
								</Typography>
								{isVerified && (
									<span className={'verified-badge'}>
										<VerifiedIcon sx={{ fontSize: 16 }} />
										Verified
									</span>
								)}
							</Box>
							{shopCity && (
								<Box component={'div'} className={'meta-item'}>
									<LocationOnIcon sx={{ fontSize: 18, color: '#64748b' }} />
									<span>{shopCity}</span>
								</Box>
							)}
							{agent?.memberPhone && (
								<Box component={'div'} className={'meta-item'}>
									<PhoneIcon sx={{ fontSize: 18, color: '#64748b' }} />
									<span>{agent.memberPhone}</span>
								</Box>
							)}
							<Box component={'div'} className={'shop-stats'}>
								{rating != null && rating > 0 && (
									<span className={'stat'}>
										<StarIcon sx={{ fontSize: 18, color: '#f59e0b' }} />
										{rating.toFixed(1)}
										{totalReviews != null && totalReviews > 0 && ` (${totalReviews})`}
									</span>
								)}
								<span className={'stat'}>
									<StorefrontIcon sx={{ fontSize: 18, color: '#64748b' }} />
									{agent?.memberProducts ?? 0} products
								</span>
							</Box>
						</Box>
					</Box>

					{/* Products section */}
					<Stack className={'products-section'}>
						<Box component={'div'} className={'section-header'}>
							<span className={'section-title'}>Products</span>
							<p className={'section-desc'}>Browse products from this shop</p>
						</Box>
						<Stack className={'products-grid'}>
							{agentProperties.map((product: Product) => (
								<Box component={'div'} className={'product-card-wrap'} key={product?._id}>
									<ProductBigCard
										product={product}
										likeProductHandler={likeProductHandler}
										variant="similar"
									/>
								</Box>
							))}
						</Stack>
						{productTotal ? (
							<Stack className={'pagination-row'}>
								<Pagination
									page={searchFilter.page}
									count={Math.ceil(productTotal / searchFilter.limit) || 1}
									onChange={productPaginationChangeHandler}
									shape="circular"
									color="primary"
								/>
								<span className={'pagination-label'}>
									Total {productTotal} product{productTotal > 1 ? 's' : ''} available
								</span>
							</Stack>
						) : (
							<Box component={'div'} className={'no-data'}>
								<img src="/img/icons/icoAlert.svg" alt="" />
								<p>No products found!</p>
							</Box>
						)}
					</Stack>

					{/* Reviews section */}
					<Stack className={'reviews-section'}>
						<Box component={'div'} className={'section-header'}>
							<span className={'section-title'}>Reviews</span>
							<p className={'section-desc'}>What customers say about this shop</p>
						</Box>
						{commentTotal !== 0 && (
							<Box component={'div'} className={'reviews-card'}>
								<Box component={'div'} className={'reviews-header'}>
									<StarIcon sx={{ fontSize: 22, color: '#f59e0b' }} />
									<span>
										{commentTotal} review{commentTotal > 1 ? 's' : ''}
									</span>
								</Box>
								<Stack className={'reviews-list'}>
									{agentComments?.map((comment: Comment) => (
										<ReviewCard comment={comment} key={comment?._id} onReply={createReplyHandler} />
									))}
								</Stack>
								<Box component={'div'} className={'reviews-pagination'}>
									<Pagination
										page={commentInquiry.page}
										count={Math.ceil(commentTotal / commentInquiry.limit) || 1}
										onChange={commentPaginationChangeHandler}
										shape="circular"
										color="primary"
									/>
								</Box>
							</Box>
						)}

						<Box component={'div'} className={'leave-review-card'}>
							<Typography className={'review-card-title'}>Leave a Review</Typography>
							<Typography className={'review-label'}>Your review</Typography>
							<textarea
								placeholder="Share your experience with this shop..."
								onChange={({ target: { value } }: any) => {
									setInsertCommentData({ ...insertCommentData, commentContent: value });
								}}
								value={insertCommentData.commentContent}
							/>
							<Button
								className={'submit-review-btn'}
								disabled={insertCommentData.commentContent === '' || !user?._id}
								onClick={createCommentHandler}
								variant="contained"
							>
								Submit
							</Button>
						</Box>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

AgentDetail.defaultProps = {
	initialInput: {
		page: 1,
		limit: 3,
		search: {
			memberId: '',
		},
	},
	initialComment: {
		page: 1,
		limit: 5,
		sort: 'createdAt',
		direction: 'ASC',
		search: {
			commentRefId: '',
		},
	},
};

export default withLayoutBasic(AgentDetail);

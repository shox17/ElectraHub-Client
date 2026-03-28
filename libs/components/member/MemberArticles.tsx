import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import {
	Box,
	Button,
	CircularProgress,
	IconButton,
	Pagination,
	Stack,
	Typography,
} from '@mui/material';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import EditIcon from '@mui/icons-material/Edit';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { T } from '../../types/common';
import { BoardArticle } from '../../types/board-article/board-article';
import { BoardArticlesInquiry } from '../../types/board-article/board-article.input';
import { LIKE_TARGET_BOARD_ARTICLE } from '../../../apollo/user/mutation';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { Messages, NEXT_PUBLIC_API_URL } from '../../config';
import Moment from 'react-moment';
import { BoardArticleCategory } from '../../enums/board-article.enum';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const listMinHeight = 380;
const paginationBarHeight = 56;

const categoryLabels: Record<string, string> = {
	[BoardArticleCategory.FREE]: 'Free Board',
	[BoardArticleCategory.DEALS]: 'Hot Deals',
	[BoardArticleCategory.REVIEW]: 'Product Reviews',
	[BoardArticleCategory.QNA]: 'Q&A',
	[BoardArticleCategory.GUIDE]: 'Buying Guides',
	[BoardArticleCategory.NEWS]: 'Tech News',
};

function stripHtml(html: string): string {
	if (!html) return '';
	return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function excerpt(text: string, maxLength: number): string {
	const plain = stripHtml(text);
	if (plain.length <= maxLength) return plain;
	return plain.slice(0, maxLength).trim() + '…';
}

const MemberArticles: NextPage = ({ initialInput }: { initialInput?: BoardArticlesInquiry }) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const { memberId } = router.query;
	const memberIdStr = typeof memberId === 'string' ? memberId : Array.isArray(memberId) ? memberId[0] : '';

	const baseInput = useMemo(
		() => ({
			page: 1,
			limit: 6,
			sort: 'createdAt',
			direction: 'DESC',
			search: {},
			...initialInput,
		}),
		[initialInput],
	);

	const [searchFilter, setSearchFilter] = useState<BoardArticlesInquiry>(() => ({
		...(baseInput as BoardArticlesInquiry),
		search: { ...baseInput.search, memberId: memberIdStr },
	}));

	const [boardArticles, setBoardArticles] = useState<BoardArticle[]>([]);
	const [totalCount, setTotalCount] = useState(0);
	const totalPages = Math.max(1, Math.ceil(totalCount / (searchFilter.limit || 6)));

	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);

	const {
		loading: boardArticlesLoading,
		data: boardArticlesData,
		refetch: boardArticlesRefetch,
	} = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
		skip: !memberIdStr,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setBoardArticles(data?.getBoardArticles?.list ?? []);
			setTotalCount(data?.getBoardArticles?.metaCounter?.[0]?.total ?? 0);
		},
	});

	useEffect(() => {
		if (!memberIdStr) return;
		setSearchFilter({
			...baseInput as BoardArticlesInquiry,
			page: 1,
			search: { ...baseInput.search, memberId: memberIdStr },
		});
	}, [memberIdStr, baseInput]);

	const paginationHandler = useCallback((_e: unknown, value: number) => {
		setSearchFilter((prev) => ({ ...prev, page: value }));
	}, []);

	const likeBoardArticleHandler = useCallback(
		async (e: React.MouseEvent, u: { _id?: string } | null | undefined, id: string) => {
			try {
				e.stopPropagation();
				if (!id) return;
				if (!u?._id) throw new Error(Messages.error2);

				await likeTargetBoardArticle({ variables: { input: id } });
				await boardArticlesRefetch({ input: { ...searchFilter, page: searchFilter.page } });
				await sweetTopSmallSuccessAlert('Success', 750);
			} catch (err: any) {
				console.log('Error, likeBoardArticleHandler', err.message);
				sweetMixinErrorAlert(err.message).then();
			}
		},
		[likeTargetBoardArticle, boardArticlesRefetch, searchFilter],
	);

	if (device === 'mobile') {
		return (
			<Box sx={{ p: 2 }}>
				<Typography variant="h6" sx={{ color: NAVY }}>
					Articles
				</Typography>
				<Typography variant="body2" color="text.secondary">
					Mobile view coming soon.
				</Typography>
			</Box>
		);
	}

	return (
		<Box
			id="member-articles-page"
			sx={{
				p: 4,
				maxWidth: 900,
				width: '100%',
				alignSelf: 'flex-start',
			}}
		>
			<Box sx={{ minHeight: boardArticles?.length ? 0 : listMinHeight }}>
				{!memberIdStr ? (
					<Box
						sx={{
							py: 6,
							px: 3,
							borderRadius: 2,
							border: '1px dashed rgba(30, 58, 95, 0.2)',
							bgcolor: NAVY_LIGHT,
							textAlign: 'center',
						}}
					>
						<Typography variant="body1" color="text.secondary">
							Member not found
						</Typography>
					</Box>
				) : boardArticlesLoading && !boardArticles.length ? (
					<Box
						sx={{
							py: 8,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							flexDirection: 'column',
							gap: 2,
						}}
					>
						<CircularProgress size={32} sx={{ color: NAVY }} />
						<Typography variant="body2" color="text.secondary">
							Loading articles…
						</Typography>
					</Box>
				) : !boardArticles.length ? (
					<Box
						sx={{
							py: 6,
							px: 3,
							borderRadius: 2,
							border: '1px dashed rgba(30, 58, 95, 0.2)',
							bgcolor: NAVY_LIGHT,
							textAlign: 'center',
						}}
					>
						<ArticleOutlinedIcon sx={{ fontSize: 48, color: NAVY, mb: 1 }} />
						<Typography variant="body1" color="text.secondary">
							No articles yet
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							This member hasn&apos;t published any articles.
						</Typography>
					</Box>
				) : (
					<Stack gap={2}>
						{boardArticles.map((boardArticle: BoardArticle) => {
							const imagePath = boardArticle?.articleImage
								? `${NEXT_PUBLIC_API_URL}/${boardArticle.articleImage}`
								: '/img/community/communityImg.png';

							const authorImage = boardArticle?.memberData?.memberImage
								? `${NEXT_PUBLIC_API_URL}/${boardArticle.memberData.memberImage}`
								: '/img/profile/defaultUser.svg';

							const authorId = boardArticle?.memberData?._id as string | undefined;
							const isCurrentUser = Boolean(user?._id && authorId && user._id === authorId);
							const isLiked = boardArticle?.meLiked?.[0]?.myFavorite === true;

							return (
								<Box
									key={boardArticle?._id}
									onClick={() =>
										router.push({
											pathname: '/community/detail',
											query: { articleCategory: boardArticle?.articleCategory, id: boardArticle?._id },
										})
									}
									sx={{
										display: 'flex',
										flexDirection: 'row',
										gap: 2,
										p: 2,
										pl: 2.5,
										borderRadius: 2,
										border: '1px solid rgba(30, 58, 95, 0.12)',
										bgcolor: '#fff',
										boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
										position: 'relative',
										overflow: 'hidden',
										cursor: 'pointer',
										'&::before': {
											content: '""',
											position: 'absolute',
											left: 0,
											top: 0,
											bottom: 0,
											width: 4,
											bgcolor: NAVY,
											borderRadius: '4px 0 0 4px',
										},
										'&:hover': {
											boxShadow: '0 6px 18px rgba(15, 23, 42, 0.1)',
										},
									}}
								>
									<Box
										component="img"
										src={imagePath}
										alt={boardArticle?.articleTitle ?? ''}
										sx={{
											width: 96,
											height: 96,
											borderRadius: 1.5,
											objectFit: 'cover',
											flexShrink: 0,
											border: '1px solid rgba(30, 58, 95, 0.1)',
										}}
									/>

									<Box flex={1} minWidth={0}>
										<Typography
											variant="subtitle1"
											fontWeight={600}
											sx={{
												color: NAVY,
												cursor: 'pointer',
												'&:hover': { color: NAVY_HOVER },
											}}
										>
											{boardArticle?.articleTitle ?? 'Untitled'}
										</Typography>

										<Typography
											variant="body2"
											color="text.secondary"
											sx={{
												mt: 0.5,
												overflow: 'hidden',
												display: '-webkit-box',
												WebkitLineClamp: 2,
												WebkitBoxOrient: 'vertical',
											}}
										>
											{excerpt(boardArticle?.articleContent ?? '', 110)}
										</Typography>

										<Box mt={1} display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
											<Box
												display="flex"
												alignItems="center"
												gap={1}
												sx={{ cursor: 'pointer' }}
												onClick={(e: React.MouseEvent<HTMLDivElement>) => {
													e.stopPropagation();
													if (!authorId) return;
													if (isCurrentUser) router.push('/mypage');
													else router.push(`/member?memberId=${authorId}`);
												}}
											>
												<Box
													component="img"
													src={authorImage}
													alt=""
													sx={{
														width: 24,
														height: 24,
														borderRadius: '50%',
														objectFit: 'cover',
														border: '2px solid rgba(30, 58, 95, 0.1)',
													}}
												/>
												<Typography variant="caption" sx={{ fontWeight: 600, color: NAVY }}>
													{boardArticle?.memberData?.memberNick ?? 'Author'}
												</Typography>
											</Box>

											<Typography variant="caption" color="text.secondary">
												<Moment format="DD MMM YYYY">{boardArticle?.createdAt}</Moment>
											</Typography>
										</Box>

										<Box mt={1.5} display="flex" flexWrap="wrap" gap={2} alignItems="center">
											<Typography
												variant="caption"
												sx={{
													px: 1,
													py: 0.25,
													borderRadius: 1,
													bgcolor: NAVY_LIGHT,
													color: NAVY,
													fontWeight: 500,
												}}
											>
												{categoryLabels[String(boardArticle?.articleCategory)] ??
													boardArticle?.articleCategory ??
													'—'}
											</Typography>

											<Box display="flex" alignItems="center" gap={0.5}>
												<RemoveRedEyeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
												<Typography variant="caption" color="text.secondary">
													{boardArticle?.articleViews ?? 0} views
												</Typography>
											</Box>

											<Box display="flex" alignItems="center" gap={0.5}>
												<IconButton
													size="small"
													onClick={(e: React.MouseEvent<HTMLButtonElement>) =>
														likeBoardArticleHandler(e, user, boardArticle?._id as string)
													}
													sx={{
														p: 0.25,
														color: 'text.secondary',
														'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.08)' },
													}}
												>
													{isLiked ? (
														<FavoriteIcon sx={{ fontSize: 18, color: '#e11d48' }} />
													) : (
														<FavoriteBorderIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
													)}
												</IconButton>
												<Typography variant="caption" color="text.secondary">
													{boardArticle?.articleLikes ?? 0}
												</Typography>
											</Box>

											<Box display="flex" alignItems="center" gap={0.5}>
												<ChatBubbleOutlineIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
												<Typography variant="caption" color="text.secondary">
													{boardArticle?.articleComments ?? 0}
												</Typography>
											</Box>

											{isCurrentUser && (
												<Button
													size="small"
													variant="contained"
													startIcon={<EditIcon sx={{ fontSize: 18 }} />}
													onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
														e.stopPropagation();
														router.push({
															pathname: '/mypage',
															query: { category: 'writeArticle', articleId: boardArticle?._id as string },
														});
													}}
													sx={{
														ml: 'auto',
														bgcolor: NAVY,
														color: '#fff',
														'&:hover': { bgcolor: NAVY_HOVER },
													}}
												>
													Edit
												</Button>
											)}
										</Box>
									</Box>
								</Box>
							);
						})}
					</Stack>
				)}
			</Box>

			<Box
				sx={{
					minHeight: paginationBarHeight,
					mt: 2,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexWrap: 'wrap',
				}}
			>
				{boardArticles.length > 0 && totalPages >= 1 && (
					<Pagination
						count={totalPages}
						page={searchFilter.page ?? 1}
						onChange={paginationHandler}
						size="medium"
						sx={{
							'& .MuiPaginationItem-root': {
								fontSize: '1rem',
								minWidth: 36,
								height: 36,
								'&:hover': { bgcolor: NAVY_LIGHT, color: NAVY },
							},
							'& .MuiPaginationItem-root.Mui-selected': {
								bgcolor: NAVY,
								color: '#fff',
								'&:hover': { bgcolor: NAVY_HOVER },
							},
						}}
					/>
				)}
			</Box>
		</Box>
	);
};

MemberArticles.defaultProps = {
	initialInput: {
		page: 1,
		limit: 6,
		sort: 'createdAt',
		direction: 'DESC',
		search: {},
	},
};

export default MemberArticles;

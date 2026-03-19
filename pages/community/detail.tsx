import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { Button, Chip, Stack, Typography, IconButton, Backdrop, Pagination } from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import Moment from 'react-moment';
import { userVar } from '../../apollo/store';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import { CommentInput, CommentsInquiry } from '../../libs/types/comment/comment.input';
import { Comment } from '../../libs/types/comment/comment';
import dynamic from 'next/dynamic';
import { CommentGroup, CommentStatus } from '../../libs/enums/comment.enum';
import { T } from '../../libs/types/common';
import EditIcon from '@mui/icons-material/Edit';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { CREATE_COMMENT, LIKE_TARGET_BOARD_ARTICLE, UPDATE_COMMENT } from '../../apollo/user/mutation';
import { GET_BOARD_ARTICLE, GET_COMMENTS } from '../../apollo/user/query';
import { Messages, REACT_APP_API_URL } from '../../libs/config';
import {
	sweetConfirmAlert,
	sweetMixinErrorAlert,
	sweetMixinSuccessAlert,
	sweetTopSmallSuccessAlert,
} from '../../libs/sweetAlert';
import { CommentUpdate } from '../../libs/types/comment/comment.update';
const ToastViewerComponent = dynamic(() => import('../../libs/components/community/TViewer'), { ssr: false });

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const CommunityDetail: NextPage = ({ initialInput, ...props }: T) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const { query } = router;

	const articleId = query?.id as string;
	const articleCategory = query?.articleCategory as string;

	const [comment, setComment] = useState<string>('');
	const [wordsCnt, setWordsCnt] = useState<number>(0);
	const [updatedCommentWordsCnt, setUpdatedCommentWordsCnt] = useState<number>(0);
	const user = useReactiveVar(userVar);
	const [comments, setComments] = useState<Comment[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [searchFilter, setSearchFilter] = useState<CommentsInquiry>({
		...initialInput,
	});
	const [memberImage, setMemberImage] = useState<string>('/img/community/articleImg.png');
	const [anchorEl, setAnchorEl] = useState<any | null>(null);
	const open = Boolean(anchorEl);
	const id = open ? 'simple-popover' : undefined;
	const [openBackdrop, setOpenBackdrop] = useState<boolean>(false);
	const [updatedComment, setUpdatedComment] = useState<string>('');
	const [updatedCommentId, setUpdatedCommentId] = useState<string>('');
	const [likeLoading, setLikeLoading] = useState<boolean>(false);
	const [boardArticle, setBoardArticle] = useState<BoardArticle>();

	/** APOLLO REQUESTS **/
	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);
	const [createComment] = useMutation(CREATE_COMMENT);
	const [updateComment] = useMutation(UPDATE_COMMENT);

	const {
		loading: boardArticleLoading,
		data: boardArticleData,
		error: boardArticleError,
		refetch: boardArticleRefetch,
	} = useQuery(GET_BOARD_ARTICLE, {
		fetchPolicy: 'network-only',
		variables: { input: articleId },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: any) => {
			setBoardArticle(data?.getBoardArticle);
			if (data?.getBoardArticle?.memberData?.memberImage) {
				setMemberImage(`${process.env.REACT_APP_API_URL}/${data?.getBoardArticle?.memberData?.memberImage}`);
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
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: any) => {
			setComments(data?.getComments?.list);
			setTotal(data?.getComments?.metaCounter?.[0]?.total || 0);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (articleId) setSearchFilter({ ...searchFilter, search: { commentRefId: articleId, commentGroup: CommentGroup.ARTICLE } });
	}, [articleId]);

	/** HANDLERS **/
	const likeBoardArticleHandler = async (user: any, id: any) => {
		try {
			if (likeLoading) return;
			if (!id) return;
			if (!user?._id) throw new Error(Messages.error2);

			setLikeLoading(true);

			await likeTargetBoardArticle({
				variables: {
					input: id,
				},
			});

			await boardArticleRefetch({ input: articleId });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('ERROR, likePropertyHandler:', err.message);
			sweetMixinErrorAlert(err.message).then();
		} finally {
			setLikeLoading(false);
		}
	};

	const createCommentHandler = async () => {
		if (!comment) return;
		try {
			if (!user?._id) throw new Error(Messages.error2);
			const commentInput: CommentInput = {
				commentContent: comment,
				commentRefId: articleId,
				commentGroup: CommentGroup.ARTICLE,
			};

			await createComment({
				variables: {
					input: commentInput,
				},
			});

			await getCommentsRefetch({ input: searchFilter });
			await boardArticleRefetch({ input: articleId });
			setComment('');
			await sweetMixinSuccessAlert('Successfully commented!');
		} catch (error: any) {
			sweetMixinErrorAlert(error.message);
		}
	};

	const updateButtonHandler = async (commentId: string, commentStatus?: CommentStatus.DELETE) => {
		try {
			if (!user?._id) throw new Error(Messages.error2);	
			if (!commentId) throw new Error('Select a comment to update!');
			if (updatedComment === comments?.find((comment) => comment?._id === commentId)?.commentContent) return;

			const updateData: CommentUpdate = {
				_id: commentId,
				...(commentStatus && { commentStatus: commentStatus }),
				...(updatedComment && { commentContent: updatedComment }),
			};

			if (!updateData?.commentContent && !updateData?.commentStatus)
				throw new Error('Provide data to update your comment!');

			if (commentStatus) {
				if (await sweetConfirmAlert('Do you want to delete the comment?')) {
					await updateComment({
						variables: {
							input: updateData,
						},
					});
					await sweetMixinSuccessAlert('Successfully deleted!');
				} else return;
			} else {
				await updateComment({
					variables: {
						input: updateData,
					},
				});
				await sweetMixinSuccessAlert('Successfully updated!');
			}
			await getCommentsRefetch({ input: searchFilter });
		} catch (error: any) {
			sweetMixinErrorAlert(error.message);
		} finally {
			setOpenBackdrop(false);
			setUpdatedComment('');
			setUpdatedCommentWordsCnt(0);
			setUpdatedCommentId('');
		}
	};

	const getCommentMemberImage = (imageUrl: string | undefined) => {
		if (imageUrl) return `${process.env.REACT_APP_API_URL}/${imageUrl}`;
		else return '/img/community/articleImg.png';
	};

	const goMemberPage = (id: any) => {
		if (id === user?._id) router.push('/mypage');
		else router.push(`/member?memberId=${id}`);
	};

	const cancelButtonHandler = () => {
		setOpenBackdrop(false);
		setUpdatedComment('');
		setUpdatedCommentWordsCnt(0);
	};

	const updateCommentInputHandler = (value: string) => {
		if (value.length > 100) return;
		setUpdatedCommentWordsCnt(value.length);
		setUpdatedComment(value);
	};

	const paginationHandler = (e: T, value: number) => {
		setSearchFilter({ ...searchFilter, page: value });
	};

	const categoryLabels: Record<string, string> = {
		FREE: 'Free Board',
		DEALS: 'Hot Deals',
		REVIEW: 'Product Reviews',
		QNA: 'Q&A',
		GUIDE: 'Buying Guides',
		NEWS: 'Tech News',
	};
	if (device === 'mobile') {
		return <div>COMMUNITY DETAIL PAGE MOBILE</div>;
	}

	return (
		<div id="community-detail-page">
			<div className="container">
				{/* Breadcrumb + back */}
				<Stack className="article-breadcrumb">
					<Link href="/community" className="breadcrumb-back">
						<span className="breadcrumb-back-icon">
							<ArrowBackIosNewRoundedIcon />
						</span>
						Community
					</Link>
					<span className="breadcrumb-sep">/</span>
					<span className="breadcrumb-current">
						{categoryLabels[articleCategory as string] || articleCategory}
					</span>
				</Stack>

				{/* Article card */}
				<Stack className="article-card">
					<Stack className="article-header">
						<span className="article-category">{categoryLabels[articleCategory as string] || articleCategory}</span>
						<Typography className="article-title" component="h1">
							{boardArticle?.articleTitle}
						</Typography>
						<Stack className="article-meta" direction="row">
							<Stack
								className="article-author"
								direction="row"
								onClick={() => goMemberPage(boardArticle?.memberData?._id)}
							>
								<img src={memberImage} alt="" className="article-author-avatar" />
								<span className="article-author-name">{boardArticle?.memberData?.memberNick}</span>
							</Stack>
							<Moment className="article-date" format="MMMM D, YYYY">
								{boardArticle?.createdAt}
							</Moment>
						</Stack>
						<Stack className="article-stats" direction="row">
							<span className="article-stat">
								<VisibilityIcon className="article-stat-icon" />
								{boardArticle?.articleViews ?? 0}
							</span>
							<span className="article-stat" onClick={() => likeBoardArticleHandler(user, boardArticle?._id)}>
								{boardArticle?.meLiked?.[0]?.myFavorite ? (
									<ThumbUpAltIcon className="article-stat-icon liked" />
								) : (
									<ThumbUpOffAltIcon className="article-stat-icon" />
								)}
								{boardArticle?.articleLikes ?? 0}
							</span>
							<span className="article-stat">
								<ChatBubbleOutlineRoundedIcon className="article-stat-icon" />
								{total}
							</span>
						</Stack>
					</Stack>

					<Stack className="article-body">
						<ToastViewerComponent markdown={boardArticle?.articleContent || ''} className="article-content" />
						{boardArticle?.articleTags?.length ? (
							<Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
								{boardArticle.articleTags.map((tag: string) => (
									<Chip
										key={tag}
										label={tag.startsWith('#') ? tag : `#${tag}`}
										size="small"
										sx={{
											bgcolor: 'rgba(30, 58, 95, 0.08)',
											color: '#1e3a5f',
											fontWeight: 700,
											border: '1px solid rgba(30, 58, 95, 0.12)',
										}}
									/>
								))}
							</Stack>
						) : null}
					</Stack>

					<Stack className="article-actions">
						<Button
							variant="contained"
							className="article-like-btn"
							onClick={() => likeBoardArticleHandler(user, boardArticle?._id)}
							startIcon={
								boardArticle?.meLiked?.[0]?.myFavorite ? (
									<ThumbUpAltIcon sx={{ fontSize: 20 }} />
								) : (
									<ThumbUpOffAltIcon sx={{ fontSize: 20 }} />
								)
							}
						>
							Like
						</Button>
						<Button
							variant="outlined"
							className="article-write-btn"
							onClick={() => router.push({ pathname: '/mypage', query: { category: 'writeArticle' } })}
						>
							Write Article
						</Button>
					</Stack>
				</Stack>

				{/* Comments */}
				<Stack className="comments-card">
					<Typography className="comments-card-title">Comments ({total})</Typography>
					<Stack className="leave-comment">
						<input
							type="text"
							placeholder="Leave a comment..."
							value={comment}
							onChange={(e) => {
								if (e.target.value.length > 100) return;
								setWordsCnt(e.target.value.length);
								setComment(e.target.value);
							}}
						/>
						<Stack className="leave-comment-footer">
							<Typography className="char-count">{wordsCnt}/100</Typography>
							<Button className="submit-comment-btn" onClick={createCommentHandler}>
								Submit
							</Button>
						</Stack>
					</Stack>

					{comments?.length > 0 && (
						<Stack className="comments-list">
							{comments.map((commentData) => (
								<Stack className="comment-item" key={commentData?._id}>
									<Stack className="comment-header">
										<Stack
											className="comment-author"
											direction="row"
											onClick={() => goMemberPage(commentData?.memberData?._id as string)}
										>
											<img src={getCommentMemberImage(commentData?.memberData?.memberImage)} alt="" />
											<Stack>
												<Typography className="comment-author-name">{commentData?.memberData?.memberNick}</Typography>
												<Typography className="comment-date">
													<Moment format="MMM D, YYYY · HH:mm">{commentData?.createdAt}</Moment>
												</Typography>
											</Stack>
										</Stack>
										{commentData?.memberId === user?._id && (
											<Stack direction="row">
												<IconButton
													size="small"
													onClick={() => {
														setUpdatedCommentId(commentData?._id);
														updateButtonHandler(commentData?._id, CommentStatus.DELETE);
													}}
												>
													<DeleteForeverIcon sx={{ fontSize: 20, color: '#64748b' }} />
												</IconButton>
												<IconButton
													size="small"
													onClick={() => {
														setUpdatedComment(commentData?.commentContent || '');
														setUpdatedCommentWordsCnt(commentData?.commentContent?.length || 0);
														setUpdatedCommentId(commentData?._id);
														setOpenBackdrop(true);
													}}
												>
													<EditIcon sx={{ fontSize: 20, color: '#64748b' }} />
												</IconButton>
											</Stack>
										)}
									</Stack>
									<Typography className="comment-content">{commentData?.commentContent}</Typography>
								</Stack>
							))}
						</Stack>
					)}

					<Backdrop open={openBackdrop} sx={{ zIndex: 1300 }}>
						<Stack className="update-comment-modal">
							<Typography className="update-comment-title">Update comment</Typography>
							<input
								autoFocus
								value={updatedComment}
								onChange={(e) => updateCommentInputHandler(e.target.value)}
								className="update-comment-input"
							/>
							<Stack direction="row" justifyContent="space-between" alignItems="center">
								<Typography className="update-char-count">{updatedCommentWordsCnt}/100</Typography>
								<Stack direction="row" gap={1}>
									<Button variant="outlined" onClick={cancelButtonHandler}>
										Cancel
									</Button>
									<Button variant="contained" onClick={() => updateButtonHandler(updatedCommentId, undefined)}>
										Update
									</Button>
								</Stack>
							</Stack>
						</Stack>
					</Backdrop>

					{total > 0 && (
						<Stack className="comments-pagination">
							<span className="comments-pagination-label">
								Page {searchFilter.page} of {Math.ceil(total / searchFilter.limit) || 1}
							</span>
							<Pagination
								count={Math.ceil(total / searchFilter.limit) || 1}
								page={searchFilter.page}
								shape="rounded"
								color="primary"
								onChange={paginationHandler}
								showFirstButton
								showLastButton
							/>
						</Stack>
					)}
				</Stack>
			</div>
		</div>
	);
};
CommunityDetail.defaultProps = {
	initialInput: {
		page: 1,
		limit: 5,
		sort: 'createdAt',
		direction: 'DESC',
		search: { commentRefId: '' },
	},
};

export default withLayoutBasic(CommunityDetail);

import React from 'react';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Stack, Box, Typography } from '@mui/material';
import { BoardArticle } from '../../types/board-article/board-article';
import Moment from 'react-moment';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import IconButton from '@mui/material/IconButton';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { BoardArticleCategory } from '../../enums/board-article.enum';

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
	const stripped = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	return stripped;
}

function excerpt(text: string, maxLength: number = 100): string {
	const plain = stripHtml(text);
	if (plain.length <= maxLength) return plain;
	return plain.slice(0, maxLength).trim() + '…';
}

interface CommunityCardProps {
	boardArticle: BoardArticle;
	size?: string;
	likeArticleHandler: any;
}

const CommunityCard = (props: CommunityCardProps) => {
	const { boardArticle, size = 'normal', likeArticleHandler } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const imagePath: string = boardArticle?.articleImage
		? `${NEXT_PUBLIC_API_URL}/${boardArticle?.articleImage}`
		: '/img/community/communityImg.png';
	const authorImage: string = boardArticle?.memberData?.memberImage
		? `${NEXT_PUBLIC_API_URL}/${boardArticle.memberData.memberImage}`
		: '/img/profile/defaultUser.svg';

	const chooseArticleHandler = (e: React.SyntheticEvent, boardArticle: BoardArticle) => {
		router.push(
			{
				pathname: '/community/detail',
				query: { articleCategory: boardArticle?.articleCategory, id: boardArticle?._id },
			},
			undefined,
			{ shallow: true },
		);
	};

	const goMemberPage = (e: React.SyntheticEvent, id: string) => {
		e.stopPropagation();
		if (id === user?._id) router.push('/mypage');
		else router.push(`/member?memberId=${id}`);
	};

	if (device === 'mobile') {
		return <div>COMMUNITY CARD MOBILE</div>;
	}

	return (
		<Stack
			sx={{ width: size === 'small' ? '285px' : '100%' }}
			className="community-general-card-config"
			onClick={(e: React.MouseEvent) => chooseArticleHandler(e, boardArticle)}
		>
			<Box className="card-image-wrap">
				<img src={imagePath} alt="" className="card-img" />
				<Stack className="card-date">
					<Moment format="MMM">{boardArticle?.createdAt}</Moment>
					<Moment format="DD">{boardArticle?.createdAt}</Moment>
				</Stack>
				{boardArticle?.articleCategory && (
					<span className="card-category">{categoryLabels[boardArticle.articleCategory] || boardArticle.articleCategory}</span>
				)}
			</Box>
			<Stack className="card-body">
				<Stack className="card-author" onClick={(e: React.MouseEvent<HTMLDivElement>) => goMemberPage(e, boardArticle?.memberData?._id as string)}>
					<img src={authorImage} alt="" className="card-avatar" />
					<span className="card-author-name">{boardArticle?.memberData?.memberNick || 'Author'}</span>
				</Stack>
				<Typography className="card-title" component="h3">
					{boardArticle?.articleTitle}
				</Typography>
				{boardArticle?.articleContent && (
					<Typography className="card-excerpt">{excerpt(boardArticle.articleContent, 90)}</Typography>
				)}
				<Stack className="card-meta" direction="row">
					<span className="card-meta-item">
						<RemoveRedEyeIcon className="card-meta-icon" />
						{boardArticle?.articleViews ?? 0}
					</span>
					<span className="card-meta-item">
						<IconButton
							size="small"
							onClick={(e: React.MouseEvent) => {
								e.stopPropagation();
								likeArticleHandler(e, user, boardArticle?._id);
							}}
							className="card-like-btn"
							sx={{ color: boardArticle?.meLiked?.[0]?.myFavorite ? '#e11d48' : 'inherit' }}
						>
							{boardArticle?.meLiked?.[0]?.myFavorite ? (
								<FavoriteIcon sx={{ fontSize: 18 }} />
							) : (
								<FavoriteBorderIcon sx={{ fontSize: 18 }} />
							)}
						</IconButton>
						{boardArticle?.articleLikes ?? 0}
					</span>
					<span className="card-meta-item">
						<ChatBubbleOutlineIcon className="card-meta-icon" />
						{boardArticle?.articleComments ?? 0}
					</span>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default CommunityCard;

import React from 'react';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Stack, Box, Typography } from '@mui/material';
import Link from 'next/link';
import { NEXT_PUBLIC_API_URL } from '../../config';
import IconButton from '@mui/material/IconButton';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import StorefrontIcon from '@mui/icons-material/Storefront';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import StarIcon from '@mui/icons-material/Star';
import VerifiedIcon from '@mui/icons-material/Verified';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';

interface AgentCardProps {
	agent: any;
	likeMemberHandler: any;
}

const AgentCard = (props: AgentCardProps) => {
	const { agent, likeMemberHandler } = props;
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const imagePath: string = agent?.memberImage
		? `${NEXT_PUBLIC_API_URL}/${agent?.memberImage}`
		: '/img/profile/defaultUser.svg';
	const shopName = agent?.shopProfile?.shopName || agent?.memberFullName || agent?.memberNick;
	const shopCity = agent?.shopProfile?.shopCity || agent?.memberAddress;
	const rating = agent?.shopProfile?.ratingAvg;
	const totalReviews = agent?.shopProfile?.totalReviews;
	const isVerified = agent?.shopProfile?.isVerified;

	if (device === 'mobile') {
		return <div>SHOP CARD</div>;
	} else {
		return (
			<Stack className="agent-general-card">
				<Link
					href={{
						pathname: '/agent/detail',
						query: { agentId: agent?._id },
					}}
				>
					<Box
						component={'div'}
						className={'agent-img'}
						style={{
							backgroundImage: `url(${imagePath})`,
							backgroundSize: 'cover',
							backgroundPosition: 'center',
							backgroundRepeat: 'no-repeat',
						}}
					>
						<div className="badge products-badge">
							<StorefrontIcon sx={{ fontSize: 14 }} />
							<span>{agent?.memberProducts ?? 0} products</span>
						</div>
						{isVerified && (
							<div className="badge verified-badge">
								<VerifiedIcon sx={{ fontSize: 12 }} />
								<span>Verified</span>
							</div>
						)}
					</Box>
				</Link>

				<Stack className={'agent-desc'}>
					<Box component={'div'} className={'agent-info'}>
						<Link
							href={{
								pathname: '/agent/detail',
								query: { agentId: agent?._id },
							}}
							className="shop-name-link"
						>
							<strong>{shopName}</strong>
						</Link>
						{shopCity && (
							<span className="shop-city">
								<LocationOnIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
								{shopCity}
							</span>
						)}
						{rating != null && rating > 0 && (
							<span className="shop-rating">
								<StarIcon sx={{ fontSize: 14, color: '#f59e0b', verticalAlign: 'middle', mr: 0.25 }} />
								{rating.toFixed(1)}
								{totalReviews != null && totalReviews > 0 && (
									<span className="review-count"> ({totalReviews})</span>
								)}
							</span>
						)}
					</Box>
					<Box component={'div'} className={'stats-row'}>
						<span className="stat-item">
							<RemoveRedEyeIcon sx={{ fontSize: 18, color: '#64748b' }} />
							<Typography className="view-cnt">{agent?.memberViews ?? 0}</Typography>
						</span>
						<span className="stat-item">
							<IconButton
								size="small"
								onClick={(e: React.MouseEvent) => {
									e.preventDefault();
									e.stopPropagation();
									likeMemberHandler(user, agent?._id);
								}}
								sx={{ color: agent?.meLiked?.[0]?.myFavorite ? '#e11d48' : '#64748b', p: 0.25 }}
							>
								{agent?.meLiked && agent?.meLiked[0]?.myFavorite ? (
									<FavoriteIcon sx={{ fontSize: 18 }} />
								) : (
									<FavoriteBorderIcon sx={{ fontSize: 18 }} />
								)}
							</IconButton>
							<Typography className="view-cnt">{agent?.memberLikes ?? 0}</Typography>
						</span>
					</Box>
				</Stack>
			</Stack>
		);
	}
};

export default AgentCard;

import React, { useState } from 'react';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Stack, Box, Typography, Button } from '@mui/material';
import { Comment } from '../../types/comment/comment';
import Moment from 'react-moment';
import { useReactiveVar } from '@apollo/client';
import { getMemberDisplayName, getMemberImageSrc } from '../../utils/memberImageSrc';
import { userVar } from '../../../apollo/store';
import CommentReplyForm, { COMMENT_REPLY_NAVY, COMMENT_REPLY_NAVY_HOVER, COMMENT_REPLY_NAVY_LIGHT } from '../common/CommentReplyForm';

const MAX_REPLY_LEN = 500;

interface ReviewCardProps {
	fromMyPage?: string;
	comment: Comment;
	/** When set, logged-in users can post replies to this comment. */
	onReply?: (parentId: string, content: string) => Promise<void> | void;
	depth?: number;
}

const ReviewCard = (props: ReviewCardProps) => {
	const { fromMyPage, comment, onReply, depth = 0 } = props;
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const [replyOpen, setReplyOpen] = useState(false);
	const [replyText, setReplyText] = useState('');
	const [submitting, setSubmitting] = useState(false);

	const imagePath = getMemberImageSrc(comment?.memberData?.memberImage);
	const displayName = getMemberDisplayName(comment?.memberData);

	const handleSubmitReply = async () => {
		const trimmed = replyText.trim();
		if (!trimmed || !onReply || submitting) return;
		try {
			setSubmitting(true);
			await onReply(comment._id, trimmed);
			setReplyText('');
			setReplyOpen(false);
		} finally {
			setSubmitting(false);
		}
	};

	if (device === 'mobile') {
		return <div>REVIEW CARD</div>;
	}

	const replies = comment.replies ?? [];
	const showDecorativeReply = fromMyPage && !onReply;

	return (
		<Box
			component={'div'}
			className={'review-card'}
			sx={depth > 0 ? { ml: 2, pl: 2, borderLeft: '2px solid rgba(30, 58, 95, 0.12)' } : undefined}
		>
			<div className={'info'}>
				<div className={'left'}>
					<img src={imagePath} alt="" />
					<div>
						<strong>{displayName}</strong>
						<span>
							<Moment format={'DD MMMM'}>{comment.createdAt}</Moment>
						</span>
					</div>
				</div>
			</div>
			<p>{comment.commentContent}</p>
			{showDecorativeReply && (
				<Stack className="reply-button-box">
					<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
						<g clipPath="url(#clip0_7037_6550)">
							<path
								d="M6.66667 4.67077V1.8361C6.66667 1.63544 6.546 1.4541 6.36133 1.37544C6.17733 1.29744 5.962 1.33677 5.81867 1.47744L0.152 6.97744C0.0546667 7.07144 0 7.20077 0 7.3361C0 7.47144 0.0546667 7.60077 0.152 7.69477L5.81867 13.1948C5.96333 13.3348 6.178 13.3741 6.36133 13.2968C6.546 13.2181 6.66667 13.0368 6.66667 12.8361V10.0028H7.612C10.7027 10.0028 13.552 11.6828 15.0473 14.3841L15.0613 14.4094C15.1507 14.5721 15.32 14.6694 15.5 14.6694C15.5413 14.6694 15.5827 14.6648 15.624 14.6541C15.8453 14.5974 16 14.3981 16 14.1694C16 8.98677 11.8287 4.7601 6.66667 4.67077Z"
								fill="black"
							/>
						</g>
						<defs>
							<clipPath id="clip0_7037_6550">
								<rect width="16" height="16" fill="white" />
							</clipPath>
						</defs>
					</svg>
					<Typography className="reply-text">Reply</Typography>
				</Stack>
			)}
			{onReply && user?._id && (
				<Stack spacing={1} sx={{ mt: 1 }}>
					{!replyOpen ? (
						<Button
							size="small"
							variant="text"
							onClick={() => setReplyOpen(true)}
							sx={{
								alignSelf: 'flex-start',
								color: COMMENT_REPLY_NAVY,
								fontWeight: 600,
								textTransform: 'none',
								px: 0.5,
								'&:hover': { bgcolor: COMMENT_REPLY_NAVY_LIGHT, color: COMMENT_REPLY_NAVY_HOVER },
							}}
						>
							Reply
						</Button>
					) : (
						<CommentReplyForm
							value={replyText}
							onChange={setReplyText}
							maxLength={MAX_REPLY_LEN}
							onSubmit={() => void handleSubmitReply()}
							onCancel={() => {
								setReplyOpen(false);
								setReplyText('');
							}}
							submitting={submitting}
						/>
					)}
				</Stack>
			)}
			{replies.length > 0 && (
				<Stack spacing={2} sx={{ mt: 2 }}>
					{replies.map((r) => (
						<ReviewCard key={r._id} comment={r} onReply={onReply} depth={depth + 1} fromMyPage={fromMyPage} />
					))}
				</Stack>
			)}
		</Box>
	);
};

export default ReviewCard;

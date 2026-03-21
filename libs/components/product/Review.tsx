import React, { useState } from 'react';
import { Stack, Typography, Button, Box, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Comment } from '../../types/comment/comment';
import Moment from 'react-moment';
import { getMemberDisplayName, getMemberImageSrc } from '../../utils/memberImageSrc';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import CommentReplyForm, { COMMENT_REPLY_NAVY, COMMENT_REPLY_NAVY_HOVER, COMMENT_REPLY_NAVY_LIGHT } from '../common/CommentReplyForm';

const MAX_REPLY_LEN = 500;

interface ReviewProps {
	comment: Comment;
	/** When set, logged-in users can post replies (parentId = this comment's _id). */
	onReply?: (parentId: string, content: string) => Promise<void> | void;
	/** Opens the same “Update comment” modal as article comments (parent provides Backdrop). */
	onRequestEdit?: (commentId: string, content: string) => void;
	/** Delete (parent confirms + mutation). */
	onRequestDelete?: (commentId: string) => void;
	/** Nesting depth for left indent (default 0). */
	depth?: number;
}

const Review = (props: ReviewProps) => {
	const { comment, onReply, onRequestEdit, onRequestDelete, depth = 0 } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [replyOpen, setReplyOpen] = useState(false);
	const [replyText, setReplyText] = useState('');
	const [submitting, setSubmitting] = useState(false);

	const imagePath = getMemberImageSrc(comment?.memberData?.memberImage);
	const displayName = getMemberDisplayName(comment?.memberData);
	const authorId = (comment?.memberData?._id || comment?.memberId) as string | undefined;

	const isAuthor = Boolean(
		user?._id && (user._id === comment.memberId || user._id === comment.memberData?._id),
	);

	const goMemberPage = (id: string) => {
		if (!id) return;
		if (id === user?._id) router.push('/mypage');
		else router.push(`/member?memberId=${id}`);
	};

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
		return <div>REVIEW</div>;
	}

	const replies = comment.replies ?? [];

	const replyBtnSx = {
		color: COMMENT_REPLY_NAVY,
		fontWeight: 600,
		textTransform: 'none' as const,
		px: 0.5,
		minWidth: 'auto',
		'&:hover': { bgcolor: COMMENT_REPLY_NAVY_LIGHT, color: COMMENT_REPLY_NAVY_HOVER },
	};

	return (
		<Box sx={{ ml: depth > 0 ? 2 : 0, pl: depth > 0 ? 2 : 0, borderLeft: depth > 0 ? '2px solid rgba(30, 58, 95, 0.12)' : 'none' }}>
			<Stack className={'review-config'}>
				<Stack
					className={'review-mb-info'}
					direction="row"
					justifyContent="space-between"
					alignItems="flex-start"
					sx={{ width: '100%' }}
				>
					<Stack className={'img-name-box'} direction="row" alignItems="center">
						<img src={imagePath} alt="" className={'img-box'} />
						<Stack>
							<Typography
								className={'name'}
								onClick={() => authorId && goMemberPage(authorId)}
								sx={{ cursor: authorId ? 'pointer' : 'default' }}
							>
								{displayName}
							</Typography>
							<Typography className={'date'}>
								<Moment format={'DD MMMM, YYYY'}>{comment.createdAt}</Moment>
							</Typography>
						</Stack>
					</Stack>
					{isAuthor && (onRequestDelete || onRequestEdit) && (
						<Stack direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
							{onRequestDelete && (
								<IconButton size="small" onClick={() => onRequestDelete(comment._id)} aria-label="Delete comment">
									<DeleteForeverIcon sx={{ fontSize: 20, color: '#64748b' }} />
								</IconButton>
							)}
							{onRequestEdit && (
								<IconButton
									size="small"
									onClick={() => onRequestEdit(comment._id, comment?.commentContent || '')}
									aria-label="Edit comment"
								>
									<EditIcon sx={{ fontSize: 20, color: '#64748b' }} />
								</IconButton>
							)}
						</Stack>
					)}
				</Stack>

				<Stack className={'desc-box'}>
					<Typography className={'description'}>{comment.commentContent}</Typography>
				</Stack>

				{onReply && user?._id && (
					<Stack direction="row" alignItems="center" sx={{ mt: 0.5 }}>
						<Button
							size="small"
							variant="text"
							onClick={() => {
								if (replyOpen) {
									setReplyOpen(false);
									setReplyText('');
								} else {
									setReplyOpen(true);
								}
							}}
							sx={replyBtnSx}
						>
							{replyOpen ? 'Cancel' : 'Reply'}
						</Button>
					</Stack>
				)}

				{onReply && user?._id && replyOpen && (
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
			{replies.length > 0 && (
				<Stack spacing={1} sx={{ mt: 1 }}>
					{replies.map((r) => (
						<Review
							key={r._id}
							comment={r}
							onReply={onReply}
							onRequestEdit={onRequestEdit}
							onRequestDelete={onRequestDelete}
							depth={depth + 1}
						/>
					))}
				</Stack>
			)}
		</Box>
	);
};

export default Review;

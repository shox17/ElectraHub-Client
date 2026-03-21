import React from 'react';
import { Button, IconButton, Stack, Typography } from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import EditIcon from '@mui/icons-material/Edit';
import Moment from 'react-moment';
import { Comment } from '../../types/comment/comment';
import { Member } from '../../types/member/member';
import { getMemberDisplayName } from '../../utils/memberImageSrc';
import CommentReplyForm, { COMMENT_REPLY_NAVY, COMMENT_REPLY_NAVY_HOVER, COMMENT_REPLY_NAVY_LIGHT } from '../common/CommentReplyForm';

export interface ArticleCommentNodeProps {
	commentData: Comment;
	depth: number;
	user: { _id?: string } | null | undefined;
	replyingToId: string | null;
	replyText: string;
	replyWordsCnt: number;
	onSetReplyingToId: (id: string | null) => void;
	onReplyTextChange: (value: string) => void;
	onSubmitReply: () => void;
	getCommentMemberImage: (imageUrl: string | undefined) => string;
	goMemberPage: (id: string | undefined) => void;
	onRequestDelete: (commentId: string) => void;
	onRequestEdit: (commentId: string, content: string) => void;
}

const ArticleCommentNode = (props: ArticleCommentNodeProps) => {
	const {
		commentData,
		depth,
		user,
		replyingToId,
		replyText,
		replyWordsCnt,
		onSetReplyingToId,
		onReplyTextChange,
		onSubmitReply,
		getCommentMemberImage,
		goMemberPage,
		onRequestDelete,
		onRequestEdit,
	} = props;

	const isReplying = replyingToId === commentData._id;
	const replies = commentData.replies ?? [];

	return (
		<Stack
			className="comment-item"
			sx={depth > 0 ? { ml: 2, pl: 2, borderLeft: '2px solid rgba(30, 58, 95, 0.12)' } : undefined}
		>
			<Stack className="comment-header">
				<Stack
					className="comment-author"
					direction="row"
					onClick={() =>
						goMemberPage(
							((commentData?.memberData as Member)?._id || commentData?.memberId) as string | undefined,
						)
					}
				>
					<img src={getCommentMemberImage(commentData?.memberData?.memberImage)} alt="" />
					<Stack>
						<Typography className="comment-author-name">
							{getMemberDisplayName(commentData?.memberData as Member)}
						</Typography>
						<Typography className="comment-date">
							<Moment format="MMM D, YYYY · HH:mm">{commentData?.createdAt}</Moment>
						</Typography>
					</Stack>
				</Stack>
				{commentData?.memberId === user?._id && (
					<Stack direction="row">
						<IconButton size="small" onClick={() => onRequestDelete(commentData._id)}>
							<DeleteForeverIcon sx={{ fontSize: 20, color: '#64748b' }} />
						</IconButton>
						<IconButton
							size="small"
							onClick={() => onRequestEdit(commentData._id, commentData?.commentContent || '')}
						>
							<EditIcon sx={{ fontSize: 20, color: '#64748b' }} />
						</IconButton>
					</Stack>
				)}
			</Stack>
			<Typography className="comment-content">{commentData?.commentContent}</Typography>

			{user?._id && (
				<Stack direction="row" alignItems="center" sx={{ mt: 0.5 }}>
					<Button
						size="small"
						variant="text"
						onClick={() => {
							if (isReplying) {
								onSetReplyingToId(null);
								onReplyTextChange('');
							} else {
								onSetReplyingToId(commentData._id);
							}
						}}
						sx={{
							color: COMMENT_REPLY_NAVY,
							fontWeight: 600,
							textTransform: 'none',
							px: 0.5,
							'&:hover': { bgcolor: COMMENT_REPLY_NAVY_LIGHT, color: COMMENT_REPLY_NAVY_HOVER },
						}}
					>
						{isReplying ? 'Cancel' : 'Reply'}
					</Button>
				</Stack>
			)}

			{isReplying && (
				<CommentReplyForm
					value={replyText}
					onChange={onReplyTextChange}
					maxLength={100}
					onSubmit={onSubmitReply}
					onCancel={() => {
						onSetReplyingToId(null);
						onReplyTextChange('');
					}}
				/>
			)}

			{replies.length > 0 && (
				<Stack spacing={0} sx={{ mt: 1 }}>
					{replies.map((child) => (
						<ArticleCommentNode
							key={child._id}
							commentData={child}
							depth={depth + 1}
							user={user}
							replyingToId={replyingToId}
							replyText={replyText}
							replyWordsCnt={replyWordsCnt}
							onSetReplyingToId={onSetReplyingToId}
							onReplyTextChange={onReplyTextChange}
							onSubmitReply={onSubmitReply}
							getCommentMemberImage={getCommentMemberImage}
							goMemberPage={goMemberPage}
							onRequestDelete={onRequestDelete}
							onRequestEdit={onRequestEdit}
						/>
					))}
				</Stack>
			)}
		</Stack>
	);
};

export default ArticleCommentNode;

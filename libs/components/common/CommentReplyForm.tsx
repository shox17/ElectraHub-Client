import React from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

export const COMMENT_REPLY_NAVY = '#1e3a5f';
export const COMMENT_REPLY_NAVY_HOVER = '#16324d';
export const COMMENT_REPLY_NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
export const COMMENT_REPLY_BORDER = 'rgba(30, 58, 95, 0.16)';
const INPUT_TEXT = '#181a20';
const PLACEHOLDER_COLOR = 'rgba(24, 26, 32, 0.42)';

export interface CommentReplyFormProps {
	value: string;
	onChange: (value: string) => void;
	maxLength: number;
	onSubmit: () => void;
	onCancel: () => void;
	submitting?: boolean;
	/** Shown above the field */
	title?: string;
	/** Primary button label (default: Post reply) */
	submitButtonText?: string;
	/** Shown while submitting (default: Posting…) */
	postingButtonText?: string;
}

/**
 * Shared reply composer: navy accent, subtle panel, matches MyProducts / member UI.
 */
const CommentReplyForm = ({
	value,
	onChange,
	maxLength,
	onSubmit,
	onCancel,
	submitting = false,
	title = 'Write a reply',
	submitButtonText = 'Post reply',
	postingButtonText = 'Posting…',
}: CommentReplyFormProps) => {
	const len = value.length;
	const canSubmit = value.trim().length > 0 && !submitting;

	return (
		<Box
			sx={{
				mt: 1.5,
				p: 2,
				borderRadius: 2,
				border: `1px solid ${COMMENT_REPLY_BORDER}`,
				bgcolor: COMMENT_REPLY_NAVY_LIGHT,
				boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
				maxWidth: 560,
				position: 'relative',
				overflow: 'hidden',
				'&::before': {
					content: '""',
					position: 'absolute',
					left: 0,
					top: 0,
					bottom: 0,
					width: 3,
					bgcolor: COMMENT_REPLY_NAVY,
					borderRadius: '2px 0 0 2px',
				},
				pl: 2.25,
			}}
		>
			<Typography
				variant="overline"
				sx={{
					display: 'block',
					mb: 1,
					fontSize: '10px',
					fontWeight: 700,
					letterSpacing: '0.1em',
					color: COMMENT_REPLY_NAVY,
					opacity: 0.9,
				}}
			>
				{title}
			</Typography>
			<TextField
				multiline
				minRows={4}
				placeholder="Share your thoughts…"
				value={value}
				onChange={(e) => {
					const v = e.target.value;
					if (v.length <= maxLength) onChange(v);
				}}
				fullWidth
				/* Keep caret & placeholder at top-left (MUI multiline + flex often centers the textarea vertically). */
				InputProps={{
					sx: {
						alignItems: 'flex-start',
						padding: 0,
					},
				}}
				inputProps={{
					style: {
						verticalAlign: 'top',
					},
				}}
				sx={{
					'& .MuiOutlinedInput-root': {
						fontSize: '15px',
						lineHeight: 1.55,
						bgcolor: '#fff',
						/* Override theme: multiline roots must not center the textarea in the box */
						alignItems: 'flex-start !important',
						'& fieldset': {
							borderColor: COMMENT_REPLY_BORDER,
						},
						'&:hover fieldset': {
							borderColor: 'rgba(30, 58, 95, 0.28)',
						},
						'&.Mui-focused fieldset': {
							borderColor: COMMENT_REPLY_NAVY,
							borderWidth: '1px',
						},
					},
					'& .MuiOutlinedInput-root.MuiInputBase-multiline': {
						padding: '0 !important',
					},
					'& textarea.MuiOutlinedInput-input': {
						display: 'block',
						width: '100%',
						boxSizing: 'border-box',
						margin: 0,
						padding: '14px 16px !important',
						minHeight: '6.5rem',
						color: INPUT_TEXT,
						fontWeight: 400,
						lineHeight: 1.55,
						verticalAlign: 'top',
						resize: 'vertical',
						'&::placeholder': {
							color: PLACEHOLDER_COLOR,
							opacity: 1,
						},
					},
				}}
			/>
			<Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
				<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
					<Typography component="span" variant="caption" sx={{ color: COMMENT_REPLY_NAVY, fontWeight: 700 }}>
						{len}
					</Typography>
					/{maxLength}
				</Typography>
				<Stack direction="row" spacing={1}>
					<Button
						size="small"
						variant="outlined"
						onClick={onCancel}
						disabled={submitting}
						sx={{
							textTransform: 'none',
							fontWeight: 600,
							borderColor: COMMENT_REPLY_BORDER,
							color: COMMENT_REPLY_NAVY,
							'&:hover': {
								borderColor: COMMENT_REPLY_NAVY,
								bgcolor: 'rgba(30, 58, 95, 0.06)',
							},
						}}
					>
						Cancel
					</Button>
					<Button
						size="small"
						variant="contained"
						disabled={!canSubmit}
						onClick={onSubmit}
						sx={{
							textTransform: 'none',
							fontWeight: 600,
							boxShadow: 'none',
							bgcolor: COMMENT_REPLY_NAVY,
							color: '#fff',
							'&:hover': {
								bgcolor: COMMENT_REPLY_NAVY_HOVER,
								boxShadow: 'none',
							},
							'&.Mui-disabled': {
								bgcolor: 'rgba(30, 58, 95, 0.25)',
								color: '#fff',
							},
						}}
					>
						{submitting ? postingButtonText : submitButtonText}
					</Button>
				</Stack>
			</Stack>
		</Box>
	);
};

export default CommentReplyForm;

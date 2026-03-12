import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import {
	Box,
	CircularProgress,
	Stack,
	Typography,
	Accordion,
	AccordionSummary,
	AccordionDetails,
} from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import PushPinIcon from '@mui/icons-material/PushPin';
import { GET_NOTICES } from '../../../apollo/user/query';
import { NoticeCategory } from '../../enums/notice.enum';
import { Notice } from '../../types/notice/notice';
import { Direction } from '../../enums/common.enum';
import moment from 'moment';

const CATEGORY_LABELS: Record<NoticeCategory, string> = {
	[NoticeCategory.FAQ]: 'FAQ',
	[NoticeCategory.TERMS]: 'Terms & Conditions',
	[NoticeCategory.SHIPPING]: 'Shipping',
	[NoticeCategory.RETURNS]: 'Returns & Refunds',
	[NoticeCategory.INQUIRY]: 'Inquiry',
};

interface CustomerSupportContentProps {
	category: NoticeCategory;
}

const CustomerSupportContent: React.FC<CustomerSupportContentProps> = ({ category }) => {
	const [expanded, setExpanded] = useState<string | false>(false);

	const { data, loading, error } = useQuery(GET_NOTICES, {
		variables: {
			input: {
				page: 1,
				limit: 100,
				sort: 'displayOrder',
				direction: ('DESC' as unknown) as Direction,
				search: {
					noticeCategory: category,
				},
			},
		},
	});

	const handleAccordionChange = (id: string) => (_: React.SyntheticEvent, isExpanded: boolean) => {
		setExpanded(isExpanded ? id : false);
	};

	if (loading) {
		return (
			<Stack className="cs-content-loading" alignItems="center" justifyContent="center" minHeight={280}>
				<CircularProgress size={40} />
			</Stack>
		);
	}

	if (error) {
		return (
			<Box className="cs-content-error" p={3}>
				<Typography color="text.secondary">Unable to load content. Please try again later.</Typography>
			</Box>
		);
	}

	const list: Notice[] = data?.getNotices?.list ?? [];
	const total = data?.getNotices?.metaCounter?.[0]?.total ?? 0;

	// Sort: pinned first, then by displayOrder/createdAt
	const sortedList = [...list].sort((a, b) => {
		if (a.isPinned && !b.isPinned) return -1;
		if (!a.isPinned && b.isPinned) return 1;
		return (b.displayOrder ?? 0) - (a.displayOrder ?? 0);
	});

	return (
		<Stack className="cs-content-inner">
			<Stack className="cs-content-header" direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
				<Typography className="cs-content-title">{CATEGORY_LABELS[category]}</Typography>
				{total > 0 && (
					<Typography className="cs-content-count" variant="body2" color="text.secondary">
						{total} {total === 1 ? 'item' : 'items'}
					</Typography>
				)}
			</Stack>
			{sortedList.length === 0 ? (
				<Box className="cs-content-empty" py={6}>
					<Typography color="text.secondary">No notices in this category yet.</Typography>
				</Box>
			) : (
				<Stack className="cs-accordion-list">
					{sortedList.map((notice) => (
						<Accordion
							key={notice._id}
							className={`cs-accordion-item ${notice.isPinned ? 'cs-accordion-item--pinned' : ''}`}
							expanded={expanded === notice._id}
							onChange={handleAccordionChange(notice._id)}
							disableGutters
							elevation={0}
							square
							sx={{ backgroundColor: '#ffffff !important' }}
						>
							<AccordionSummary
								expandIcon={<KeyboardArrowDownRoundedIcon sx={{ color: '#64748b' }} />}
								className="cs-accordion-summary"
								sx={{ backgroundColor: '#ffffff !important', '&:hover': { backgroundColor: '#f8fafc !important' } }}
							>
								<Stack direction="row" alignItems="center" gap={1.5} flex={1} minWidth={0}>
									{notice.isPinned && (
										<PushPinIcon className="cs-pin-icon" sx={{ fontSize: 18, flexShrink: 0 }} />
									)}
									<Typography className="cs-accordion-title" variant="subtitle1" component="span">
										{notice.noticeTitle}
									</Typography>
									<Typography className="cs-accordion-date" variant="caption" sx={{ color: '#64748b' }}>
										{moment(notice.createdAt).format('MMM D, YYYY')}
									</Typography>
								</Stack>
							</AccordionSummary>
							<AccordionDetails className="cs-accordion-details" sx={{ backgroundColor: '#f8fafc !important' }}>
								{notice.noticeContent ? (
									<Box
										className="cs-accordion-body"
										sx={{ whiteSpace: 'pre-wrap' }}
										dangerouslySetInnerHTML={{ __html: notice.noticeContent }}
									/>
								) : (
									<Typography color="text.secondary">No content.</Typography>
								)}
							</AccordionDetails>
						</Accordion>
					))}
				</Stack>
			)}
		</Stack>
	);
};

export default CustomerSupportContent;

import React from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Box, Typography } from '@mui/material';
import dynamic from 'next/dynamic';
const TuiEditor = dynamic(() => import('../community/Teditor'), { ssr: false });

const WriteArticle: NextPage = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const rawArticleId = router.query?.articleId;
	const articleId = Array.isArray(rawArticleId) ? rawArticleId[0] ?? '' : rawArticleId ?? '';
	const isEdit = Boolean(articleId);
	const NAVY = '#1e3a5f';

	if (device === 'mobile') {
		return <>ARTICLE PAGE MOBILE</>;
	} else
		return (
			<Box
				id="write-article-page"
				sx={{
					p: 4,
					maxWidth: 900,
					width: '100%',
					alignSelf: 'flex-start',
				}}
			>
				<Box mb={3}>
					<Typography
						variant="h5"
						fontWeight={700}
						sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
					>
						{isEdit ? 'Edit Article' : 'Write an Article'}
					</Typography>
					<Typography variant="body2" color="text.secondary" mt={0.5}>
						{isEdit ? 'Update your article and save changes.' : 'Feel free to write your ideas!'}
					</Typography>
				</Box>
				<TuiEditor articleId={articleId} />
			</Box>
		);
};

export default WriteArticle;

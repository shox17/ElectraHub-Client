import React from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { Box, Stack, Typography } from '@mui/material';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import CustomerSupportContent from '../../libs/components/cs/CustomerSupportContent';
import { NoticeCategory } from '../../libs/enums/notice.enum';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

const CATEGORY_TABS: { key: NoticeCategory; label: string }[] = [
	{ key: NoticeCategory.FAQ, label: 'FAQ' },
	{ key: NoticeCategory.TERMS, label: 'Terms & Conditions' },
	{ key: NoticeCategory.SHIPPING, label: 'Shipping' },
	{ key: NoticeCategory.RETURNS, label: 'Returns & Refunds' },
	{ key: NoticeCategory.INQUIRY, label: 'Inquiry' },
];

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const CS: NextPage = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const tabParam = (router.query.tab as string) ?? NoticeCategory.FAQ;
	const currentCategory = CATEGORY_TABS.some((t) => t.key === tabParam)
		? (tabParam as NoticeCategory)
		: NoticeCategory.FAQ;

	const changeTabHandler = (category: NoticeCategory) => {
		router.push(
			{
				pathname: '/cs',
				query: { tab: category },
			},
			undefined,
			{ scroll: false },
		);
	};

	if (device === 'mobile') {
		return (
			<Stack className="cs-page cs-page--mobile" p={2}>
				<Typography variant="h6">Customer Support</Typography>
				<Typography color="text.secondary">Mobile view — coming soon.</Typography>
			</Stack>
		);
	}

	return (
		<Box id="cs-page" className="cs-page">
			<Box className="cs-page-container">
				<Stack className="cs-hero">
					<Typography className="cs-hero-title">Customer Support</Typography>
					<Typography className="cs-hero-subtitle">
						Find answers, policies, and how to get in touch.
					</Typography>
				</Stack>

				<Stack className="cs-tabs" direction="row" flexWrap="wrap">
					{CATEGORY_TABS.map(({ key, label }) => (
						<Box
							key={key}
							component="button"
							type="button"
							className={`cs-tab ${currentCategory === key ? 'cs-tab--active' : ''}`}
							onClick={() => changeTabHandler(key)}
						>
							{label}
						</Box>
					))}
				</Stack>

				<Box className="cs-content">
					<CustomerSupportContent category={currentCategory} />
				</Box>
			</Box>
		</Box>
	);
};

export default withLayoutBasic(CS);

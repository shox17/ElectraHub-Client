import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Box, Stack, Tab, Typography, Button, Pagination } from '@mui/material';
import CommunityCard from '../../libs/components/common/CommunityCard';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { T } from '../../libs/types/common';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { BoardArticlesInquiry } from '../../libs/types/board-article/board-article.input';
import { BoardArticleCategory } from '../../libs/enums/board-article.enum';
import { useMutation, useQuery } from '@apollo/client';
import { LIKE_TARGET_BOARD_ARTICLE } from '../../apollo/user/mutation';
import { GET_BOARD_ARTICLES } from '../../apollo/user/query';
import { Messages } from '../../libs/config';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const Community: NextPage = ({ initialInput, ...props }: T) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const { query } = router;
	const [searchCommunity, setSearchCommunity] = useState<BoardArticlesInquiry>(initialInput);
	const [boardArticles, setBoardArticles] = useState<BoardArticle[]>([]);
	const [totalCount, setTotalCount] = useState<number>(0);

	/** APOLLO REQUESTS **/
	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);

	const {
		loading: boardArticlesLoading,
		data: boardArticlesData,
		error: boardArticlesError,
		refetch: boardArticlesRefetch,
	} = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchCommunity },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setBoardArticles(data?.getBoardArticles?.list);
			setTotalCount(data?.getBoardArticles?.metaCounter[0]?.total);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		const urlCategory = query?.articleCategory as string;
		if (!urlCategory || !allCategories.includes(urlCategory as BoardArticleCategory)) {
			router.push({ pathname: router.pathname, query: { articleCategory: BoardArticleCategory.FREE } }, undefined, { shallow: true });
		} else if (urlCategory !== searchCommunity.search.articleCategory) {
			setSearchCommunity((prev) => ({ ...prev, page: 1, search: { articleCategory: urlCategory as BoardArticleCategory } }));
		}
	}, [query?.articleCategory]);

	/** HANDLERS **/
	const tabChangeHandler = async (e: T, value: string) => {
		console.log(value);

		setSearchCommunity({ ...searchCommunity, page: 1, search: { articleCategory: value as BoardArticleCategory } });
		await router.push(
			{
				pathname: '/community',
				query: { articleCategory: value },
			},
			router.pathname,
			{ shallow: true },
		);
	};

	const paginationHandler = (e: T, value: number) => {
		setSearchCommunity({ ...searchCommunity, page: value });
	};

	const likeArticleHandler = async (e: any, user: T, id: string) => {
		try {
			e.stopPropagation();
			if (!id) return;
			if (!user?._id) throw new Error(Messages.error2);

			await likeTargetBoardArticle({
				variables: { input: id },
			});

			await boardArticlesRefetch({ input: searchCommunity });

			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error, likeArticleHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const allCategories = [
		BoardArticleCategory.FREE,
		BoardArticleCategory.DEALS,
		BoardArticleCategory.REVIEW,
		BoardArticleCategory.QNA,
		BoardArticleCategory.GUIDE,
		BoardArticleCategory.NEWS,
	];
	const categoryLabels: Record<string, string> = {
		[BoardArticleCategory.FREE]: 'Free Board',
		[BoardArticleCategory.DEALS]: 'Hot Deals',
		[BoardArticleCategory.REVIEW]: 'Product Reviews',
		[BoardArticleCategory.QNA]: 'Q&A',
		[BoardArticleCategory.GUIDE]: 'Buying Guides',
		[BoardArticleCategory.NEWS]: 'Tech News',
	};
	const categoryDesc: Record<string, string> = {
		[BoardArticleCategory.FREE]: 'Share your thoughts and connect with others',
		[BoardArticleCategory.DEALS]: 'Hot deals and promotions',
		[BoardArticleCategory.REVIEW]: 'Product reviews and recommendations',
		[BoardArticleCategory.QNA]: 'Questions and answers',
		[BoardArticleCategory.GUIDE]: 'Best buying guides for your needs',
		[BoardArticleCategory.NEWS]: 'Latest tech updates and announcements',
	};

	if (device === 'mobile') {
		return <h1>COMMUNITY PAGE MOBILE</h1>;
	} else {
		return (
			<Stack id="community-list-page" className="community-page">
				<Stack className="container">
					<Box component="div" className="header-box">
						<Box component="div" className="header-left">
							<span className="page-title">Community</span>
							<p className="page-desc">Share your thoughts and connect with others</p>
						</Box>
					</Box>
					<TabContext value={searchCommunity.search.articleCategory as string}>
						<Stack className="main-layout">
							<Box component="div" className="tabs-row">
								<TabList
									orientation="horizontal"
									aria-label="Community categories"
									TabIndicatorProps={{ style: { display: 'none' } }}
									onChange={tabChangeHandler}
									className="category-tabs"
								>
									{allCategories.map((cat) => (
										<Tab key={cat} value={cat} label={categoryLabels[cat]} className="category-tab" />
									))}
								</TabList>
							</Box>

							<Stack className="content-area">
								<Box component="div" className="content-header">
									<Box component="div" className="header-left">
										<span className="section-title">
											{categoryLabels[searchCommunity.search.articleCategory as string] || searchCommunity.search.articleCategory}
										</span>
										<p className="section-desc">
											{categoryDesc[searchCommunity.search.articleCategory as string] || 'Express your opinions freely here'}
										</p>
									</Box>
									<Button
										variant="contained"
										className="write-btn"
										onClick={() =>
											router.push({
												pathname: '/mypage',
												query: { category: 'writeArticle' },
											})
										}
									>
										Write Article
									</Button>
								</Box>

								{allCategories.map((cat) => (
									<TabPanel key={cat} value={cat} className="tab-panel">
										<Stack className="articles-grid">
											{totalCount ? (
												boardArticles?.map((boardArticle: BoardArticle) => (
													<CommunityCard
														boardArticle={boardArticle}
														likeArticleHandler={likeArticleHandler}
														key={boardArticle?._id}
													/>
												))
											) : (
												<Box component="div" className="no-data">
													<img src="/img/icons/icoAlert.svg" alt="" />
													<p>No articles found!</p>
												</Box>
											)}
										</Stack>
									</TabPanel>
								))}
							</Stack>
						</Stack>
					</TabContext>

					{totalCount > 0 && (
						<Stack className="pagination-row">
							<Pagination
								count={Math.ceil(totalCount / searchCommunity.limit)}
								page={searchCommunity.page}
								shape="circular"
								color="primary"
								onChange={paginationHandler}
							/>
							<span className="pagination-label">
								Total {totalCount} article{totalCount > 1 ? 's' : ''} available
							</span>
						</Stack>
					)}
				</Stack>
			</Stack>
		);
	}
};

Community.defaultProps = {
	initialInput: {
		page: 1,
		limit: 6,
		sort: 'createdAt',
		direction: 'ASC',
		search: {
			articleCategory: BoardArticleCategory.FREE,
		},
	},
};

export default withLayoutBasic(Community);

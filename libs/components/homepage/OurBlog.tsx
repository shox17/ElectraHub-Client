import React, { useMemo, useState } from 'react';
import { Box, Stack, Typography, IconButton } from '@mui/material';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import Moment from 'react-moment';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { BoardArticlesInquiry } from '../../types/board-article/board-article.input';
import { BoardArticle } from '../../types/board-article/board-article';
import { Direction } from '../../enums/common.enum';
import { T } from '../../types/common';

const ARTICLES_PER_PAGE = 3;
const SORT_DESC: Direction = 'DESC' as unknown as Direction;

const OurBlog = () => {
  const [page, setPage] = useState(1);

  const input = useMemo<BoardArticlesInquiry>(
    () => ({
      page,
      limit: ARTICLES_PER_PAGE,
      sort: 'articleLikes',
			direction: SORT_DESC,
      search: {},
    }),
    [page],
  );

  const { data, loading } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
    variables: { input },
    notifyOnNetworkStatusChange: true,
  });

  const articles = (data?.getBoardArticles?.list ?? []) as BoardArticle[];
  const total = (data?.getBoardArticles?.metaCounter?.[0]?.total ?? 0) as number;
  const totalPages = Math.max(1, Math.ceil(total / ARTICLES_PER_PAGE));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  const handlePrev = () => {
    if (canPrev) setPage((p) => p - 1);
  };

  const handleNext = () => {
    if (canNext) setPage((p) => p + 1);
  };

  return (
    <section className="our-blog">
      <Stack className="our-blog__container">
        <Stack className="our-blog__header" direction="row" alignItems="center" justifyContent="space-between">
          <Typography className="our-blog__title">Our Blog</Typography>
          <Stack direction="row" gap={0.5}>
            <IconButton
              className="our-blog__arrow"
              onClick={handlePrev}
              aria-label="Previous articles"
              disabled={!canPrev}
            >
              <WestIcon />
            </IconButton>
            <IconButton
              className="our-blog__arrow"
              onClick={handleNext}
              aria-label="Next articles"
              disabled={!canNext}
            >
              <EastIcon />
            </IconButton>
          </Stack>
        </Stack>

        <Stack className="our-blog__grid">
          {loading ? (
            <Box className="our-blog__empty">Loading...</Box>
          ) : articles.length === 0 ? (
            <Box className="our-blog__empty">No articles yet</Box>
          ) : (
            articles.map((article) => {
              const envAny = process as unknown as T;
              const baseUrl = envAny?.env?.NEXT_PUBLIC_API_URL;
              const image = article?.articleImage && baseUrl
                ? `${baseUrl}/${article.articleImage}`
                : '/img/community/communityImg.png';

              const detailHref = `/community/detail?articleCategory=${article.articleCategory}&id=${article._id}`;

              const authorName =
                (article as any)?.memberData?.memberFullName ||
                (article as any)?.memberData?.memberNick ||
                'Community Member';
              const commentsCount = article.articleComments ?? 0;

              return (
                <Link
                  key={article._id}
                  href={detailHref}
                  className="our-blog__card-link"
                >
                  <Box className="our-blog__card">
                    <Box
                      className="our-blog__card-img"
                      sx={{ backgroundImage: `url(${image})` }}
                    />
                    <Box className="our-blog__card-body">
                      <Stack className="our-blog__card-meta-top" direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" gap={0.75} alignItems="center">
                          <PersonOutlineIcon className="our-blog__author-icon" />
                          <Typography className="our-blog__author-name">{authorName}</Typography>
                        </Stack>
                        <Typography className="our-blog__comments">
                          {commentsCount} {commentsCount === 1 ? 'Comment' : 'Comments'}
                        </Typography>
                      </Stack>

                      <Typography className="our-blog__card-title">{article.articleTitle}</Typography>

                      <Stack className="our-blog__date-row" direction="row" alignItems="center" gap={1}>
                        <CalendarTodayIcon className="our-blog__date-icon" />
                        <Typography className="our-blog__date-text">
                          <Moment format="DD MMMM YYYY">{article.createdAt}</Moment>
                        </Typography>
                      </Stack>

                      <Typography className="our-blog__card-excerpt">{article.articleTitle}</Typography>
                      <Box className="our-blog__card-footer">
                        <span className="our-blog__read-more">Read More</span>
                      </Box>
                    </Box>
                  </Box>
                </Link>
              );
            })
          )}
        </Stack>
      </Stack>
    </section>
  );
};

export default OurBlog;


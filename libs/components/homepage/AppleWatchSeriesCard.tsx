import React from 'react';
import { Box, Typography } from '@mui/material';
import Link from 'next/link';

const AppleWatchSeriesCard = () => (
	<Link
		href={`/product?input=${encodeURIComponent(JSON.stringify({ page: 1, limit: 9, sort: 'createdAt', direction: 'DESC', search: { categoryList: ['WEARABLE'] } }))}`}
		className="apple-watch-card"
	>
		<Typography className="apple-watch-card__tag">SALE UP TO 30% OFF</Typography>
		<Typography className="apple-watch-card__title">Apple Watch Series</Typography>
		<Typography className="apple-watch-card__price">₩1,198,400</Typography>
		<Box
			className="apple-watch-card__img"
			sx={{ backgroundImage: 'url(/img/products/applewatch.jpg)' }}
		/>
	</Link>
);

export default AppleWatchSeriesCard;

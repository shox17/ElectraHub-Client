import React from 'react';
import { Box, Typography } from '@mui/material';
import Link from 'next/link';

const DiscountBanner = () => (
	<Link href="/product" className="discount-banner">
		<Box className="discount-banner__img-wrap">
			<Box className="discount-banner__img" sx={{ backgroundImage: 'url(/img/products/banner.jpg)' }} />
		</Box>
		<Box className="discount-banner__content">
			<span className="discount-banner__tag">Hurry Up!</span>
			<Typography className="discount-banner__title">Up To 25% Discount</Typography>
			<Typography className="discount-banner__subtext">Check It Out</Typography>
			<span className="discount-banner__btn">Shop Now</span>
		</Box>
	</Link>
);

export default DiscountBanner;

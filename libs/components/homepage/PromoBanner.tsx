import React from 'react';
import { Box, Typography } from '@mui/material';

const PromoBanner = () => (
	<Box className="promo-banner">
		<Box className="promo-banner__content">
			<Typography className="promo-banner__text">
				Get every sunday 40% discount & free delivery on order above ₩500,000 with any products!
			</Typography>
		</Box>
		<Box
			className="promo-banner__img"
			sx={{ backgroundImage: 'url(/img/products/phones.png)' }}
		/>
	</Box>
);

export default PromoBanner;

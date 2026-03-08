import React from 'react';
import { Box } from '@mui/material';

const BRAND_IMAGES = [
	'/img/icons/brands/brand_1.png',
	'/img/icons/brands/brand_2.png',
	'/img/icons/brands/brand_3.png',
	'/img/icons/brands/brand_4.png',
	'/img/icons/brands/brand_5.png',
];

const BrandsMarquee = () => {
	return (
		<Box className="brands-marquee">
			<Box className="brands-marquee__track" aria-hidden="true">
				<Box className="brands-marquee__list">
					{BRAND_IMAGES.map((src, i) => (
						<Box key={`a-${i}`} className="brands-marquee__item" component="span">
							<img src={src} alt="" />
						</Box>
					))}
				</Box>
				<Box className="brands-marquee__list" aria-hidden="true">
					{BRAND_IMAGES.map((src, i) => (
						<Box key={`b-${i}`} className="brands-marquee__item" component="span">
							<img src={src} alt="" />
						</Box>
					))}
				</Box>
			</Box>
		</Box>
	);
};

export default BrandsMarquee;

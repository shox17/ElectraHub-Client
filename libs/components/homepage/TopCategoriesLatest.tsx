import React from 'react';
import { Stack, Box, Typography } from '@mui/material';
import Link from 'next/link';
import { ProductCategory } from '../../enums/product.enum';

const CATEGORY_IMAGES: Record<ProductCategory, string> = {
	[ProductCategory.PHONE]: '/img/products/phone.jpg',
	[ProductCategory.LAPTOP]: '/img/products/laptop.jpg',
	[ProductCategory.TABLET]: '/img/products/tablet.jpg',
	[ProductCategory.WEARABLE]: '/img/products/wearable.jpg',
	[ProductCategory.MONITOR]: '/img/products/monitor.jpg',
	[ProductCategory.ACCESSORY]: '/img/products/accessory.jpg',
};

const CATEGORY_LABELS: Record<ProductCategory, string> = {
	[ProductCategory.PHONE]: 'Phones',
	[ProductCategory.LAPTOP]: 'Laptops',
	[ProductCategory.TABLET]: 'Tablets',
	[ProductCategory.WEARABLE]: 'Wearables',
	[ProductCategory.MONITOR]: 'Monitors',
	[ProductCategory.ACCESSORY]: 'Accessories',
};

const getCategoryHref = (category: ProductCategory) =>
	`/product?input=${encodeURIComponent(
		JSON.stringify({
			page: 1,
			limit: 9,
			sort: 'createdAt',
			direction: 'DESC',
			search: { categoryList: [category] },
		}),
	)}`;

const TopCategoriesLatest = () => {
	const categories = Object.values(ProductCategory);

	const CategoryCard = ({ cat }: { cat: ProductCategory }) => (
		<Link href={getCategoryHref(cat)} passHref legacyBehavior>
			<Box component="a" className="top-categories-latest__category" sx={{ textDecoration: 'none', display: 'block' }}>
				<Box
					className="top-categories-latest__category-img"
					sx={{ backgroundImage: `url(${CATEGORY_IMAGES[cat]})` }}
				/>
				<Typography className="top-categories-latest__category-label">
					{CATEGORY_LABELS[cat]}
				</Typography>
			</Box>
		</Link>
	);

	return (
		<Stack className="top-categories-latest">
			<Stack className="top-categories-latest__container">
				<Box className="top-categories-latest__header">
					<Typography className="top-categories-latest__section-title">Top Categories</Typography>
				</Box>
				<Stack className="top-categories-latest__categories" direction="row" flexWrap="wrap" gap={2}>
					{categories.map((cat) => (
						<CategoryCard key={cat} cat={cat} />
					))}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default TopCategoriesLatest;

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { Box, Stack } from '@mui/material';
import { ProductCategory } from '../../enums/product.enum';
import PhoneAndroidOutlinedIcon from '@mui/icons-material/PhoneAndroidOutlined';
import LaptopOutlinedIcon from '@mui/icons-material/LaptopOutlined';
import TabletOutlinedIcon from '@mui/icons-material/TabletOutlined';
import WatchOutlinedIcon from '@mui/icons-material/WatchOutlined';
import MonitorOutlinedIcon from '@mui/icons-material/MonitorOutlined';
import CableOutlinedIcon from '@mui/icons-material/CableOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PercentOutlinedIcon from '@mui/icons-material/PercentOutlined';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
	PHONE: <PhoneAndroidOutlinedIcon />,
	LAPTOP: <LaptopOutlinedIcon />,
	TABLET: <TabletOutlinedIcon />,
	WEARABLE: <WatchOutlinedIcon />,
	MONITOR: <MonitorOutlinedIcon />,
	ACCESSORY: <CableOutlinedIcon />,
};

const CATEGORY_LABELS: Record<string, string> = {
	PHONE: 'Phones',
	LAPTOP: 'Laptops',
	TABLET: 'Tablets',
	WEARABLE: 'Wearables',
	MONITOR: 'Monitors',
	ACCESSORY: 'Accessories',
};

const getCategoryLabel = (categoryKey: string, t: (k: string) => string): string => {
	const translated = t(`category_${categoryKey}` as any);
	if (translated && !translated.startsWith('category_')) return translated;
	return CATEGORY_LABELS[categoryKey] ?? categoryKey;
};

const HomeHero = () => {
	const { t } = useTranslation('common');
	const [categoriesOpen, setCategoriesOpen] = useState(false);

	return (
		<Box className="home-hero">
			<Box className="home-hero__inner">
				{/* Left: Promo banner with image and text */}
				<Box className="home-hero__banner">
					<Box className="home-hero__banner-bg" />
					<Box className="home-hero__banner-overlay" />
					<Box className="home-hero__banner-content">
						<Box className="home-hero__banner-tag">{t('Special Offer')}</Box>
						<h2 className="home-hero__banner-title">{t('On Mobile Phones')}</h2>
						<p className="home-hero__banner-subtitle">
							{t('Sale Up To')} <span className="home-hero__banner-accent">30%</span> {t('Off')}
						</p>
						<p className="home-hero__banner-price">{t('Start From')} $140.05</p>
						<Link href="/product?category=PHONE" className="home-hero__banner-cta">
							{t('Shop Now')}
						</Link>
					</Box>
				</Box>

				{/* Right: Category list */}
				<Box className="home-hero__categories">
					<button
						type="button"
						className="home-hero__categories-header"
						onClick={() => setCategoriesOpen((o) => !o)}
						aria-expanded={categoriesOpen}
					>
						<MenuIcon className="home-hero__categories-menu" />
						<span>{t('Our Categories')}</span>
						<ExpandMoreIcon className={`home-hero__categories-arrow ${categoriesOpen ? 'open' : ''}`} />
					</button>
					<Box className="home-hero__categories-list">
						{Object.values(ProductCategory).map((category) => (
							<Link
								key={category}
								href={`/product?category=${category}`}
								className="home-hero__categories-item"
							>
								<span className="home-hero__categories-icon">{CATEGORY_ICONS[category]}</span>
								<span className="home-hero__categories-label">{getCategoryLabel(category, t)}</span>
								<ChevronRightIcon className="home-hero__categories-chevron" />
							</Link>
						))}
						<Link href="/product" className="home-hero__categories-item home-hero__categories-item--discount">
							<span className="home-hero__categories-icon">
								<PercentOutlinedIcon />
							</span>
							<span className="home-hero__categories-label">{t('Discount Product')}</span>
							<ChevronRightIcon className="home-hero__categories-chevron" />
						</Link>
					</Box>
				</Box>
			</Box>
		</Box>
	);
};

export default HomeHero;

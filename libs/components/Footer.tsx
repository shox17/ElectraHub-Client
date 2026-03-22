import FacebookOutlinedIcon from '@mui/icons-material/FacebookOutlined';
import InstagramIcon from '@mui/icons-material/Instagram';
import TelegramIcon from '@mui/icons-material/Telegram';
import TwitterIcon from '@mui/icons-material/Twitter';
import { Box, Stack } from '@mui/material';
import Link from 'next/link';
import { ProductCategory } from '../enums/product.enum';
import useDeviceDetect from '../hooks/useDeviceDetect';

const PHONE_E164 = 'tel:+821056980844';
const PHONE_DISPLAY = '+82 10 5698 0844';

const categoryLinks: { href: string; label: string }[] = [
	{ href: `/product?category=${ProductCategory.PHONE}`, label: 'Smartphones' },
	{ href: `/product?category=${ProductCategory.LAPTOP}`, label: 'Laptops & PCs' },
	{ href: `/product?category=${ProductCategory.TABLET}`, label: 'Tablets' },
	{ href: `/product?category=${ProductCategory.WEARABLE}`, label: 'Wearables' },
	{ href: `/product?category=${ProductCategory.MONITOR}`, label: 'Monitors' },
	{ href: `/product?category=${ProductCategory.ACCESSORY}`, label: 'Accessories' },
];

const exploreLinks: { href: string; label: string }[] = [
	{ href: '/cs', label: 'Customer support' },
	{ href: '/product', label: 'Browse products' },
	{ href: '/agent', label: 'Shops' },
	{ href: '/community', label: 'Community' },
	{ href: '/cart', label: 'Shopping cart' },
];

const policyLinks: { href: string; label: string }[] = [
	{ href: '/cs?tab=FAQ', label: 'FAQ' },
	{ href: '/cs?tab=TERMS', label: 'Terms & conditions' },
	{ href: '/cs?tab=SHIPPING', label: 'Shipping information' },
	{ href: '/cs?tab=RETURNS', label: 'Returns & refunds' },
	{ href: '/cs?tab=INQUIRY', label: 'Contact & inquiry' },
];

const accountLinks: { href: string; label: string }[] = [
	{ href: '/mypage', label: 'My page' },
	{ href: '/mypage?category=myOrders', label: 'My orders' },
	{ href: '/mypage?category=myFavorites', label: 'Wishlist' },
];

type SocialKey = 'facebook' | 'telegram' | 'instagram' | 'twitter';

const socialLinks: { key: SocialKey; Icon: typeof FacebookOutlinedIcon; label: string; envKey: string }[] = [
	{ key: 'facebook', Icon: FacebookOutlinedIcon, label: 'Facebook', envKey: 'NEXT_PUBLIC_SOCIAL_FACEBOOK_URL' },
	{ key: 'telegram', Icon: TelegramIcon, label: 'Telegram', envKey: 'NEXT_PUBLIC_SOCIAL_TELEGRAM_URL' },
	{ key: 'instagram', Icon: InstagramIcon, label: 'Instagram', envKey: 'NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL' },
	{ key: 'twitter', Icon: TwitterIcon, label: 'X (Twitter)', envKey: 'NEXT_PUBLIC_SOCIAL_TWITTER_URL' },
];

const Footer = () => {
	const device = useDeviceDetect();
	const isMobile = device === 'mobile';
	const year = new Date().getFullYear();

	return (
		<Stack className="footer-container" component="div">
			<Stack className="main">
				<Stack className="left">
					<Box className="footer-box">
						<Link href="/" className="footer-logo-link" aria-label="ElectraHub home">
							<img src="/img/logo/logoWhite.png" alt="ElectraHub" className="logo" />
						</Link>
					</Box>
					<Box className="footer-box">
						<span>Customer care</span>
						<a href={PHONE_E164} className="footer-phone-link">
							{PHONE_DISPLAY}
						</a>
						<span className="footer-muted">Mon–Fri · 09:00–18:00 KST</span>
					</Box>
					<Box className="footer-box">
						<span>Help &amp; support</span>
						<Link href="/cs" className="footer-inline-link">
							Visit support center
						</Link>
					</Box>
					<Box className="footer-box">
						<p>Follow us on social media</p>
						<div className="media-box">
							{socialLinks.map(({ key, Icon, label, envKey }) => {
								const href = process.env[envKey as keyof typeof process.env];
								return href ? (
									<a
										key={key}
										href={href}
										target="_blank"
										rel="noopener noreferrer"
										className="footer-social-link"
										aria-label={label}
									>
										<Icon aria-hidden />
									</a>
								) : (
									<span
										key={key}
										className="footer-social-placeholder"
										aria-label={`${label} — set ${envKey} in environment to link`}
									>
										<Icon aria-hidden />
									</span>
								);
							})}
						</div>
					</Box>
				</Stack>
				<Stack className="right">
					<Box className="bottom" component="nav" aria-label="Footer">
						<div>
							<strong>Shop by category</strong>
							{categoryLinks.map(({ href, label }) => (
								<Link key={href} href={href} className="footer-nav-link">
									{label}
								</Link>
							))}
						</div>
						<div>
							<strong>Explore</strong>
							{exploreLinks.map(({ href, label }) => (
								<Link key={href} href={href} className="footer-nav-link">
									{label}
								</Link>
							))}
						</div>
						<div>
							<strong>Help &amp; policies</strong>
							{policyLinks.map(({ href, label }) => (
								<Link key={href} href={href} className="footer-nav-link">
									{label}
								</Link>
							))}
						</div>
						<div>
							<strong>Your account</strong>
							{accountLinks.map(({ href, label }) => (
								<Link key={href} href={href} className="footer-nav-link">
									{label}
								</Link>
							))}
						</div>
					</Box>
				</Stack>
			</Stack>

			<Stack className="second" direction={isMobile ? 'column' : 'row'} alignItems={isMobile ? 'flex-start' : 'center'} gap={isMobile ? 1 : 0}>
				<span>© {year} ElectraHub. All rights reserved.</span>
				<Stack
					direction="row"
					component="nav"
					className="footer-legal-nav"
					aria-label="Legal and site links"
					flexWrap="wrap"
					alignItems="center"
					gap={0.5}
				>
					<Link href="/cs?tab=TERMS" className="footer-legal-link">
						Terms
					</Link>
					<span className="footer-legal-sep" aria-hidden>
						·
					</span>
					<Link href="/cs?tab=FAQ" className="footer-legal-link">
						FAQ
					</Link>
					<span className="footer-legal-sep" aria-hidden>
						·
					</span>
					<Link href="/product" className="footer-legal-link">
						Products
					</Link>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default Footer;

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter, withRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { getJwtToken, logOut, updateUserInfo } from '../auth';
import { userVar, cartVar, getCartFromStorage } from '../../apollo/store';
import { REACT_APP_API_URL } from '../config';
import useDeviceDetect from '../hooks/useDeviceDetect';
import { ProductCategory } from '../enums/product.enum';
import { ProductsInquiry } from '../types/product/product.input';
import { Direction } from '../enums/common.enum';

// MUI Components
import { Stack, Box, MenuItem, Button, Menu, MenuProps } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

// Icons
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Logout } from '@mui/icons-material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { CaretDown } from 'phosphor-react';
import { useThemeMode } from '../../pages/_app';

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

const StyledMenu = styled((props: MenuProps) => (
	<Menu
		elevation={0}
		anchorOrigin={{
			vertical: 'bottom',
			horizontal: 'right',
		}}
		transformOrigin={{
			vertical: 'top',
			horizontal: 'right',
		}}
		{...props}
	/>
))(({ theme }) => ({
	'& .MuiPaper-root': {
		top: '109px',
		borderRadius: 6,
		marginTop: theme.spacing(1),
		minWidth: 160,
		color: theme.palette.mode === 'light' ? 'rgb(55, 65, 81)' : theme.palette.grey[300],
		boxShadow:
			'rgb(255, 255, 255) 0px 0px 0px 0px, rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px',
		'& .MuiMenu-list': {
			padding: '4px 0',
		},
		'& .MuiMenuItem-root': {
			'& .MuiSvgIcon-root': {
				fontSize: 18,
				color: theme.palette.text.secondary,
				marginRight: theme.spacing(1.5),
			},
			'&:active': {
				backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
			},
		},
	},
}));

const Top = () => {
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const cartItems = useReactiveVar(cartVar);
	const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
	const { t } = useTranslation('common');
	const router = useRouter();

	const [anchorEl2, setAnchorEl2] = useState<null | HTMLElement>(null);
	const [lang, setLang] = useState<string | null>('en');
	const drop = Boolean(anchorEl2);

	const [colorChange, setColorChange] = useState(false);
	const [bgColor, setBgColor] = useState<boolean>(false);

	const [logoutAnchor, setLogoutAnchor] = useState<null | HTMLElement>(null);
	const logoutOpen = Boolean(logoutAnchor);
	const { mode: themeMode, toggleMode: toggleThemeMode } = useThemeMode();

	// Premium header search (home only)
	const [headerCategory, setHeaderCategory] = useState<string>('All');
	const [headerSearchText, setHeaderSearchText] = useState('');
	const [headerCategoryOpen, setHeaderCategoryOpen] = useState(false);
	const headerCategoryRef = React.useRef<HTMLDivElement>(null);

	const isHomePage = router.pathname === '/';

	/** Hydrate cart from localStorage on mount so header count is correct */
	useEffect(() => {
		if (cartVar().length === 0) {
			const stored = getCartFromStorage();
			if (stored.length > 0) cartVar(stored);
		}
	}, []);

	/** LIFECYCLES **/
	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (headerCategoryRef.current && !headerCategoryRef.current.contains(e.target as Node)) {
				setHeaderCategoryOpen(false);
			}
		};
		if (headerCategoryOpen) {
			document.addEventListener('mousedown', handleClickOutside);
			return () => document.removeEventListener('mousedown', handleClickOutside);
		}
	}, [headerCategoryOpen]);

	useEffect(() => {
		const storedLocale = localStorage.getItem('locale');
		if (!storedLocale) {
			localStorage.setItem('locale', 'en');
			setLang('en');
		} else {
			setLang(storedLocale);
		}
	}, [router]);

	useEffect(() => {
		switch (router.pathname) {
			case '/product/detail':
				setBgColor(true);
				break;
			default:
				setBgColor(false);
				break;
		}
	}, [router]);

	useEffect(() => {
		const jwt = getJwtToken();
		if (jwt) updateUserInfo(jwt);
	}, []);

	useEffect(() => {
		const changeNavbarColor = () => {
			if (window.scrollY >= 50) {
				setColorChange(true);
			} else {
				setColorChange(false);
			}
		};

		window.addEventListener('scroll', changeNavbarColor);
		return () => window.removeEventListener('scroll', changeNavbarColor);
	}, []);

	/** HANDLERS **/
	const langClick = (e: React.MouseEvent<HTMLElement>) => {
		setAnchorEl2(e.currentTarget);
	};

	const langClose = () => {
		setAnchorEl2(null);
	};

	const langChoice = useCallback(
		async (e: any) => {
			const selectedLang = e.currentTarget.id;
			setLang(selectedLang);
			localStorage.setItem('locale', selectedLang);
			setAnchorEl2(null);
			await router.push(router.asPath, router.asPath, { locale: selectedLang });
		},
		[router],
	);

	const headerSearchSubmit = useCallback(() => {
		const trimmed = (headerSearchText ?? '').trim();
		const input: ProductsInquiry = {
			page: 1,
			limit: 9,
			sort: 'createdAt',
			direction: ('DESC' as unknown) as Direction,
			search: {
				...(trimmed && { text: trimmed }),
				...(headerCategory !== 'All' && { categoryList: [headerCategory as ProductCategory] }),
			},
		};
		const url = `/product?input=${encodeURIComponent(JSON.stringify(input))}`;
		router.push(url, url, { scroll: false });
	}, [headerCategory, headerSearchText, router]);

	if (device === 'mobile') {
		return (
			<Stack className={'top'}>
				<Link href={'/'}>
					<div>{t('Home')}</div>
				</Link>
				<Link href={'/product'}>
					<div>{t('Products')}</div>
				</Link>
				<Link href={'/agent'}>
					<div>{t('Shops')}</div>
				</Link>
				<Link href={'/community?articleCategory=FREE'}>
					<div> {t('Community')} </div>
				</Link>
				<Link href={'/cs'}>
					<div> {t('CS')} </div>
				</Link>
			</Stack>
		);
	} else if (isHomePage) {
		// Premium homepage header: top bar + main bar (logo, search, lang, account) + nav bar
		return (
			<Stack className="header-premium">
				{/* Main bar - white */}
				<Box className="header-premium__main-bar">
					<Box className="header-premium__main-inner">
						<Box className="header-premium__logo">
							<Link href="/">
								<img src="/img/logo/logoBlue.png" alt="ElectraHub" className="header-premium__logo-img" />
							</Link>
						</Box>

						<Box className="header-premium__search">
							<Box
								ref={headerCategoryRef}
								className="header-premium__search-category"
								onClick={() => setHeaderCategoryOpen((o) => !o)}
							>
								<span>{headerCategory === 'All' ? t('All Categories') : getCategoryLabel(headerCategory, t)}</span>
								<ExpandMoreIcon />
								{headerCategoryOpen && (
									<Box className="header-premium__search-dropdown">
										<Box className="header-premium__search-dropdown-item" onClick={() => { setHeaderCategory('All'); setHeaderCategoryOpen(false); }}>
											{t('All Categories')}
										</Box>
										{Object.values(ProductCategory).map((c) => (
											<Box
												key={c}
												className="header-premium__search-dropdown-item"
												onClick={() => { setHeaderCategory(c as string); setHeaderCategoryOpen(false); }}
											>
												{getCategoryLabel(c, t)}
											</Box>
										))}
									</Box>
								)}
							</Box>
							<div className="header-premium__search-divider" />
							<input
								type="text"
								className="header-premium__search-input"
								placeholder={t('Search here...')}
								value={headerSearchText}
								onChange={(e) => setHeaderSearchText(e.target.value)}
								onKeyDown={(e) => e.key === 'Enter' && headerSearchSubmit()}
							/>
							<button
								type="button"
								className="header-premium__search-btn"
								onClick={headerSearchSubmit}
								aria-label="Search"
							>
								<SearchIcon />
								<span>{t('Search')}</span>
							</button>
						</Box>

						<Box className="header-premium__actions">
							{/* Language switcher - left of account */}
							<Box className="header-premium__lang-wrap">
								<Button
									disableRipple
									className="header-premium__btn-lang"
									onClick={langClick}
									endIcon={<CaretDown size={14} weight="fill" />}
								>
									<Box component="span" className="header-premium__flag">
										<img src={`/img/flag/lang${lang || 'en'}.png`} alt="" />
									</Box>
								</Button>
								<Menu
									anchorEl={anchorEl2}
									open={drop}
									onClose={langClose}
									anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
									transformOrigin={{ vertical: 'top', horizontal: 'right' }}
									PaperProps={{
										sx: {
											mt: 1.5,
											borderRadius: 2,
											boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
											minWidth: 160,
										},
									}}
								>
									<MenuItem disableRipple onClick={langChoice} id="en">
										<img className="img-flag" src="/img/flag/langen.png" alt="en" style={{ width: 22, height: 16, marginRight: 8, borderRadius: 2 }} />
										{t('English')}
									</MenuItem>
									<MenuItem disableRipple onClick={langChoice} id="kr">
										<img className="img-flag" src="/img/flag/langkr.png" alt="kr" style={{ width: 22, height: 16, marginRight: 8, borderRadius: 2 }} />
										{t('Korean')}
									</MenuItem>
									<MenuItem disableRipple onClick={langChoice} id="ru">
										<img className="img-flag" src="/img/flag/langru.png" alt="ru" style={{ width: 22, height: 16, marginRight: 8, borderRadius: 2 }} />
										{t('Russian')}
									</MenuItem>
								</Menu>
							</Box>

							{user?._id ? (
								<>
									<Box
										className="header-premium__account"
										onClick={(e: any) => setLogoutAnchor(e.currentTarget)}
									>
										<img
											src={
												user?.memberImage ? `${REACT_APP_API_URL}/${user?.memberImage}` : '/img/profile/defaultUser.svg'
											}
											alt=""
										/>
									</Box>
									<Menu
										anchorEl={logoutAnchor}
										open={logoutOpen}
										onClose={() => setLogoutAnchor(null)}
										anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
										transformOrigin={{ vertical: 'top', horizontal: 'right' }}
									>
										<MenuItem onClick={() => logOut()}>
											<Logout fontSize="small" style={{ marginRight: 8 }} />
											Logout
										</MenuItem>
									</Menu>
								</>
							) : (
								<Link href="/account/join" className="header-premium__account-link">
									<AccountCircleOutlinedIcon />
									<span>{t('Login')} / {t('Register')}</span>
								</Link>
							)}

							<button
								type="button"
								className="header-premium__icon-btn"
								onClick={toggleThemeMode}
								aria-label={themeMode === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
							>
								{themeMode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
							</button>

							<Box component="span" sx={{ position: 'relative', display: 'inline-flex' }}>
								<Link href="/cart" className="header-premium__icon-btn" aria-label="Shopping cart">
									<ShoppingCartOutlinedIcon />
								</Link>
								{cartCount > 0 && (
									<Box
										component="span"
										sx={{
											position: 'absolute',
											top: -4,
											right: -4,
											minWidth: 18,
											height: 18,
											px: 0.5,
											fontSize: 11,
											fontWeight: 700,
											color: 'white',
											bgcolor: 'error.main',
											borderRadius: '50%',
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
										}}
									>
										{cartCount > 99 ? '99+' : cartCount}
									</Box>
								)}
							</Box>

							{user?._id && (
								<Link href="/mypage" className="header-premium__icon-btn" aria-label="Notifications">
									<NotificationsOutlinedIcon />
								</Link>
							)}
						</Box>
					</Box>
				</Box>

				{/* Nav bar - dark blue */}
				<Box className="header-premium__nav-bar">
					<Box className="header-premium__nav-inner">
						<Link href="/">{t('Home')}</Link>
						<Link href="/product">{t('Products')}</Link>
						<Link href="/agent">{t('Shops')}</Link>
						<Link href="/community?articleCategory=FREE">{t('Community')}</Link>
						<Link href="/about">{t('About')}</Link>
						{user?._id && <Link href="/mypage">{t('My Page')}</Link>}
						<Link href="/cs">{t('CS')}</Link>
					</Box>
				</Box>
			</Stack>
		);
	} else {
		// Compact premium nav for all non-home pages (e.g. products)
		return (
			<Box className="header-premium__nav-bar">
				<Box className="header-premium__nav-inner header-premium__nav-inner--compact">
					<Box className="header-premium__logo header-premium__logo--compact">
						<Link href="/">
							<img src="/img/logo/logoWhite.png" alt="ElectraHub" />
						</Link>
					</Box>

					<Box className="header-premium__nav-links">
						<Link href="/">{t('Home')}</Link>
						<Link href="/product">{t('Products')}</Link>
						<Link href="/agent">{t('Shops')}</Link>
						<Link href="/community?articleCategory=FREE">{t('Community')}</Link>
						<Link href="/about">{t('About')}</Link>
						{user?._id && <Link href="/mypage">{t('My Page')}</Link>}
						<Link href="/cs">{t('CS')}</Link>
					</Box>

					<Box className="header-premium__actions header-premium__actions--compact">
						{/* Language switcher */}
						<Box className="header-premium__lang-wrap">
							<Button
								disableRipple
								className="header-premium__btn-lang"
								onClick={langClick}
								endIcon={<CaretDown size={14} weight="fill" />}
							>
								<Box component="span" className="header-premium__flag">
									<img src={`/img/flag/lang${lang || 'en'}.png`} alt="" />
								</Box>
							</Button>
							<Menu
								anchorEl={anchorEl2}
								open={drop}
								onClose={langClose}
								anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
								transformOrigin={{ vertical: 'top', horizontal: 'right' }}
								PaperProps={{
									sx: {
										mt: 1.5,
										borderRadius: 2,
										boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
										minWidth: 160,
									},
								}}
							>
								<MenuItem disableRipple onClick={langChoice} id="en">
									<img
										className="img-flag"
										src="/img/flag/langen.png"
										alt="en"
										style={{ width: 22, height: 16, marginRight: 8, borderRadius: 2 }}
									/>
									{t('English')}
								</MenuItem>
								<MenuItem disableRipple onClick={langChoice} id="kr">
									<img
										className="img-flag"
										src="/img/flag/langkr.png"
										alt="kr"
										style={{ width: 22, height: 16, marginRight: 8, borderRadius: 2 }}
									/>
									{t('Korean')}
								</MenuItem>
								<MenuItem disableRipple onClick={langChoice} id="ru">
									<img
										className="img-flag"
										src="/img/flag/langru.png"
										alt="ru"
										style={{ width: 22, height: 16, marginRight: 8, borderRadius: 2 }}
									/>
									{t('Russian')}
								</MenuItem>
							</Menu>
						</Box>

						{/* Account / login */}
						{user?._id ? (
							<>
								<Box
									className="header-premium__account"
									onClick={(e: any) => setLogoutAnchor(e.currentTarget)}
								>
									<img
										src={
											user?.memberImage
												? `${REACT_APP_API_URL}/${user?.memberImage}`
												: '/img/profile/defaultUser.svg'
										}
										alt=""
									/>
								</Box>
								<Menu
									anchorEl={logoutAnchor}
									open={logoutOpen}
									onClose={() => setLogoutAnchor(null)}
									anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
									transformOrigin={{ vertical: 'top', horizontal: 'right' }}
								>
									<MenuItem onClick={() => logOut()}>
										<Logout fontSize="small" style={{ marginRight: 8 }} />
										Logout
									</MenuItem>
								</Menu>
							</>
						) : (
							<Link href="/account/join" className="header-premium__account-link">
								<AccountCircleOutlinedIcon />
								<span>
									{t('Login')} / {t('Register')}
								</span>
							</Link>
						)}

						{/* Theme toggle */}
						<button
							type="button"
							className="header-premium__icon-btn"
							onClick={toggleThemeMode}
							aria-label={themeMode === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
						>
							{themeMode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
						</button>

						{/* Cart */}
						<Box component="span" sx={{ position: 'relative', display: 'inline-flex' }}>
							<Link href="/cart" className="header-premium__icon-btn" aria-label="Shopping cart">
								<ShoppingCartOutlinedIcon />
							</Link>
							{cartCount > 0 && (
								<Box
									component="span"
									sx={{
										position: 'absolute',
										top: -4,
										right: -4,
										minWidth: 18,
										height: 18,
										px: 0.5,
										fontSize: 11,
										fontWeight: 700,
										color: 'white',
										bgcolor: 'error.main',
										borderRadius: '50%',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
									}}
								>
									{cartCount > 99 ? '99+' : cartCount}
								</Box>
							)}
						</Box>

						{/* Notifications */}
						{user?._id && (
							<Link href="/mypage" className="header-premium__icon-btn" aria-label="Notifications">
								<NotificationsOutlinedIcon />
							</Link>
						)}
					</Box>
				</Box>
			</Box>
		);
	}
};

export default withRouter(Top);
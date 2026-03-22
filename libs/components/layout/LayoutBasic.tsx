import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import Head from 'next/head';
import Top from '../Top';
import Footer from '../Footer';
import TrustBar from './TrustBar';
import { Stack } from '@mui/material';
import { getJwtToken, updateUserInfo } from '../../auth';
import Chat from '../Chat';
import ScrollToTopButton from '../common/ScrollToTopButton';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { useTranslation } from 'next-i18next';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const withLayoutBasic = (Component: any) => {
	return (props: any) => {
		const router = useRouter();
		const { t, i18n } = useTranslation('common');
		const device = useDeviceDetect();
		const [authHeader, setAuthHeader] = useState<boolean>(false);
		const user = useReactiveVar(userVar);

		const memberCategoryRaw = router.query?.category;
		const memberCategory = Array.isArray(memberCategoryRaw)
			? memberCategoryRaw[0]
			: memberCategoryRaw;
		const memberCategoryNorm =
			memberCategory === 'properties' ? 'products' : memberCategory;

		const isJoinPage = router.pathname === '/account/join';

		const memoizedValues = useMemo(() => {
			let title = '',
				desc = '',
				bgImage = '';

			switch (router.pathname) {
				case '/product':
					title = 'Products';
					desc = 'Explore our curated collection';
					bgImage = '/img/banner/producttopbanner.jpg';
					break;
				case '/agent':
					title = 'Shops';
					desc = 'Find trusted shops for your next purchase';
					bgImage = '/img/banner/shopsbanner.jpg';
					break;
				case '/agent/detail':
					title = 'Shop Detail';
					desc = 'Home / Shops';
					bgImage = '/img/banner/shopdetail.jpg';
					break;
				case '/mypage':
					title = 'My Page';
					desc = 'Manage your profile, orders, and listings';
					bgImage = '/img/banner/mypage.jpg';
					break;
				case '/community':
					title = 'Community';
					desc = 'Share your thoughts and connect with others';
					bgImage = '/img/banner/community.jpg';
					break;
				case '/community/detail':
					title = 'Article';
					desc = 'Read the full post and join the discussion below.';
					bgImage = '/img/banner/community.jpg';
					break;
				case '/cs':
					title = 'Customer Support';
					desc = 'Find answers, policies, and how to get in touch.';
					bgImage = '/img/banner/support.jpg';
					break;
				case '/account/join':
					title = 'Login/Signup';
					desc = 'Authentication Process';
					bgImage = '/img/banner/loginpage.jpg';
					break;
				case '/member':
					bgImage = '/img/banner/memberpage.jpg';
					if (memberCategoryNorm === 'articles') {
						title = 'Articles';
						desc = 'Community posts from this member. Open an article to read the full thread.';
					} else {
						title = 'Member Profile';
						desc = 'View their products, posts, followers, and followings';
					}
					break;
				case '/cart':
					title = 'Shopping Cart';
					desc = 'Review your selections';
					bgImage = '/img/banner/producttopbanner.jpg';
					break;
				case '/checkout':
					title = 'Checkout';
					desc = 'Complete your delivery details and confirm your order';
					bgImage = '/img/banner/producttopbanner.jpg';
					break;
				default:
					break;
			}

			return { title, desc, bgImage };
		}, [router.pathname, memberCategoryNorm]);

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
		}, []);

		/** Lock scroll on login page — prevents background shift / “dropdown” feel */
		useEffect(() => {
			if (!isJoinPage) return;
			const html = document.documentElement;
			const body = document.body;
			const prevHtml = html.style.overflow;
			const prevBody = body.style.overflow;
			html.style.overflow = 'hidden';
			body.style.overflow = 'hidden';
			return () => {
				html.style.overflow = prevHtml;
				body.style.overflow = prevBody;
			};
		}, [isJoinPage]);

		/** HANDLERS **/

		if (device == 'mobile') {
			return (
				<>
					<Head>
						<title>ElectraHub</title>
						<meta name={'title'} content="ElectraHub" />
					</Head>
					<Stack
						id="mobile-wrap"
						sx={
							isJoinPage
								? { height: '100vh', maxHeight: '100dvh', minHeight: 0, overflow: 'hidden' }
								: undefined
						}
					>
						{!isJoinPage && (
							<Stack id={'top'}>
								<Top />
							</Stack>
						)}

						<Stack
							id={'main'}
							sx={
								isJoinPage
									? {
											flex: 1,
											minHeight: 0,
											overflow: 'hidden',
											display: 'flex',
											flexDirection: 'column',
									  }
									: undefined
							}
						>
							<Component {...props} />
						</Stack>

						{!isJoinPage && (
							<Stack id={'footer'}>
								<Footer />
							</Stack>
						)}
					</Stack>
				</>
			);
		} else {
			return (
				<>
					<Head>
						<title>ElectraHub</title>
						<meta name={'title'} content="ElectraHub" />
					</Head>
					<Stack
						id="pc-wrap"
						sx={
							isJoinPage
								? { height: '100vh', maxHeight: '100dvh', minHeight: 0, overflow: 'hidden' }
								: undefined
						}
					>
						{!isJoinPage && (
							<Stack id={'top'}>
								<Top />
							</Stack>
						)}

						{router.pathname !== '/account/join' && (
							<Stack
								className={`header-basic ${authHeader && 'auth'} ${
									router.pathname === '/agent' ? 'header-basic--shops' : ''
								} ${
									router.pathname === '/community' || router.pathname === '/community/detail'
										? 'header-basic--community'
										: ''
								} ${router.pathname === '/mypage' ? 'header-basic--mypage' : ''} ${
									router.pathname === '/member' ? 'header-basic--member' : ''
								} ${router.pathname === '/cs' ? 'header-basic--support' : ''}`}
								style={{
									backgroundImage: memoizedValues.bgImage ? `url(${memoizedValues.bgImage})` : undefined,
									backgroundSize: 'cover',
									backgroundPosition: 'center',
									backgroundRepeat: 'no-repeat',
								}}
							>
								<Stack className={'container'}>
									<strong>{t(memoizedValues.title)}</strong>
									<span>{t(memoizedValues.desc)}</span>
								</Stack>
							</Stack>
						)}

						{(
							router.pathname === '/product' ||
							router.pathname === '/agent' ||
							router.pathname === '/checkout' ||
							router.pathname === '/community' ||
							router.pathname === '/community/detail' ||
							router.pathname === '/mypage' ||
							router.pathname === '/member' ||
							router.pathname === '/cs'
						) && <TrustBar />}

						<Stack
							id={'main'}
							sx={
								isJoinPage
									? {
											flex: 1,
											minHeight: 0,
											overflow: 'hidden',
											display: 'flex',
											flexDirection: 'column',
									  }
									: undefined
							}
						>
							<Component {...props} />
						</Stack>

						{!isJoinPage && <Chat />}
						{!isJoinPage && <ScrollToTopButton />}

						{!isJoinPage && (
							<Stack id={'footer'}>
								<Footer />
							</Stack>
						)}
					</Stack>
				</>
			);
		}
	};
};

export default withLayoutBasic;

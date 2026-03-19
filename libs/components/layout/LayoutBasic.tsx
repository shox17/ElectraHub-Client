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
					title = 'Community Detail';
					desc = 'Home / For Rent';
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
					bgImage = '/img/banner/header2.svg';
					setAuthHeader(true);
					break;
				case '/member':
					title = 'Member Page';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/header1.png';
					break;
				case '/cart':
					title = 'Shopping Cart';
					desc = 'Review your selections';
					bgImage = '/img/banner/producttopbanner.jpg';
					break;
				case '/checkout':
					title = 'Checkout';
					desc = 'Enter delivery details';
					bgImage = '/img/banner/producttopbanner.jpg';
					break;
				default:
					break;
			}

			return { title, desc, bgImage };
		}, [router.pathname]);

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
		}, []);

		/** HANDLERS **/

		if (device == 'mobile') {
			return (
				<>
					<Head>
						<title>Nestar</title>
						<meta name={'title'} content={`Nestar`} />
					</Head>
					<Stack id="mobile-wrap">
						<Stack id={'top'}>
							<Top />
						</Stack>

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<Stack id={'footer'}>
							<Footer />
						</Stack>
					</Stack>
				</>
			);
		} else {
			return (
				<>
					<Head>
						<title>Nestar</title>
						<meta name={'title'} content={`Nestar`} />
					</Head>
					<Stack id="pc-wrap">
						<Stack id={'top'}>
							<Top />
						</Stack>

						<Stack
							className={`header-basic ${authHeader && 'auth'} ${
								router.pathname === '/agent' ? 'header-basic--shops' : ''
							} ${
								router.pathname === '/community' || router.pathname === '/community/detail'
									? 'header-basic--community'
									: ''
							} ${router.pathname === '/mypage' ? 'header-basic--mypage' : ''} ${
								router.pathname === '/cs' ? 'header-basic--support' : ''
							}`}
								style={{
									backgroundImage: memoizedValues.bgImage ? `url(${memoizedValues.bgImage})` : undefined,
									backgroundSize: 'cover',
									backgroundPosition: 'center',
									backgroundRepeat: 'no-repeat',
								}}
							>
								{router.pathname !== '/community/detail' && (
									<Stack className={'container'}>
										<strong>{t(memoizedValues.title)}</strong>
										<span>{t(memoizedValues.desc)}</span>
									</Stack>
								)}
						</Stack>

						{(
							router.pathname === '/product' ||
							router.pathname === '/agent' ||
							router.pathname === '/community' ||
							router.pathname === '/mypage' ||
							router.pathname === '/cs'
						) && <TrustBar />}

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<Chat />

						<Stack id={'footer'}>
							<Footer />
						</Stack>
					</Stack>
				</>
			);
		}
	};
};

export default withLayoutBasic;

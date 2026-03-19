import React from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { Stack, Box } from '@mui/material';

const About: NextPage = () => {
	const device = useDeviceDetect();

	if (device === 'mobile') {
		return <div>ABOUT PAGE MOBILE</div>;
	}

	return (
		<Stack className={'about-page'}>
			{/* Hero / intro */}
			<Stack className={'intro'}>
				<Stack className={'container'}>
					<Stack className={'left'}>
						<strong>Powering smarter electronics shopping for everyone.</strong>
					</Stack>
					<Stack className={'right'}>
						<p>
							ElectraHub connects people with trusted electronics shops in one modern, easy-to-use marketplace.
							From flagship phones to everyday accessories, we focus on transparent pricing, verified sellers, and
							a smooth buying experience across web and mobile.
							<br />
							<br />
							Our mission is to remove the friction from buying tech: clear product information, secure payments,
							and reliable after‑sales support — all wrapped in a clean, professional interface.
						</p>
						<Stack className={'boxes'}>
							<div className={'box'}>
								<div>
									<img src="/img/icons/securePayment.svg" alt="Secure payments" />
								</div>
								<span>Secure by design</span>
								<p>Encrypted checkout, protected accounts, and trusted payment partners.</p>
							</div>
							<div className={'box'}>
								<div>
									<img src="/img/icons/investment.svg" alt="Verified shops" />
								</div>
								<span>Verified shops</span>
								<p>Only vetted agents and stores can list products on ElectraHub.</p>
							</div>
						</Stack>
					</Stack>
				</Stack>
			</Stack>

			{/* Metrics */}
			<Stack className={'statistics'}>
				<Stack className={'container'}>
					<Stack className={'banner'}>
						<img src="/img/banner/producttopbanner.jpg" alt="ElectraHub marketplace" />
					</Stack>
					<Stack className={'info'}>
						<Box component={'div'}>
							<strong>25K+</strong>
							<p>Electronics listed</p>
						</Box>
						<Box component={'div'}>
							<strong>800+</strong>
							<p>Verified shops</p>
						</Box>
						<Box component={'div'}>
							<strong>98%</strong>
							<p>Customer satisfaction</p>
						</Box>
					</Stack>
				</Stack>
			</Stack>

			{/* Values / how we help buyers & shops */}
			<Stack className={'options'}>
				<img src="/img/banner/aboutBanner.svg" alt="ElectraHub team" className={'about-banner'} />
				<Stack className={'container'}>
					<strong>Why shoppers and shops choose ElectraHub</strong>
					<Stack className={'box'}>
						<div className={'icon-box'}>
							<img src="/img/icons/search.svg" alt="Smart search" />
						</div>
						<div className={'text-box'}>
							<span>Smart product discovery</span>
							<p>
								Filter by category, brand, price, and availability to quickly find exactly the tech you need, from
								phones to laptops and more.
							</p>
						</div>
					</Stack>
					<Stack className={'box'}>
						<div className={'icon-box'}>
							<img src="/img/icons/security.svg" alt="Secure checkout" />
						</div>
						<div className={'text-box'}>
							<span>Secure checkout</span>
							<p>
								Protected payments, real‑time cart, and clear order tracking give both buyers and sellers confidence.
							</p>
						</div>
					</Stack>
					<Stack className={'box'}>
						<div className={'icon-box'}>
							<img src="/img/icons/keywording.svg" alt="Support" />
						</div>
						<div className={'text-box'}>
							<span>Support that understands tech</span>
							<p>
								A dedicated support team and community content help you choose, compare, and care for your devices.
							</p>
						</div>
					</Stack>
					<Stack className={'btn'}>
						Learn more about ElectraHub
						<img src="/img/icons/rightup.svg" alt="" />
					</Stack>
				</Stack>
			</Stack>

			{/* Partners */}
			<Stack className={'partners'}>
				<Stack className={'container'}>
					<span>Trusted by innovative electronics brands and shops</span>
					<Stack className={'wrap'}>
						<img src="/img/icons/brands/amazon.svg" alt="Amazon" />
						<img src="/img/icons/brands/amd.svg" alt="AMD" />
						<img src="/img/icons/brands/cisco.svg" alt="Cisco" />
						<img src="/img/icons/brands/dropcam.svg" alt="Dropcam" />
						<img src="/img/icons/brands/spotify.svg" alt="Spotify" />
					</Stack>
				</Stack>
			</Stack>

			{/* Help CTA */}
			<Stack className={'help'}>
				<Stack className={'container'}>
					<Box component={'div'} className={'left'}>
						<strong>Need help choosing the right device?</strong>
						<p>Talk to our team or explore expert articles in the community section.</p>
					</Box>
					<Box component={'div'} className={'right'}>
						<div className={'white'}>
							Contact us
							<img src="/img/icons/rightup.svg" alt="" />
						</div>
						<div className={'black'}>
							<img src="/img/icons/call.svg" alt="" />
							920 851 9087
						</div>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(About);

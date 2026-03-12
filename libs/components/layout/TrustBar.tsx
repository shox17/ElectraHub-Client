import React from 'react';
import { Box } from '@mui/material';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import SecurityIcon from '@mui/icons-material/Security';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { useTranslation } from 'next-i18next';

const TRUST_ITEMS = [
	{
		key: 'support',
		icon: SupportAgentIcon,
		titleKey: '24/7 Support',
		descKey: 'Round-the-clock customer assistance',
	},
	{
		key: 'secure',
		icon: SecurityIcon,
		titleKey: 'Secure Payment',
		descKey: 'Safe and encrypted transactions',
	},
	{
		key: 'shipping',
		icon: LocalShippingIcon,
		titleKey: 'Free Shipping',
		descKey: 'Fast delivery on eligible orders',
	},
	{
		key: 'returns',
		icon: AssignmentReturnIcon,
		titleKey: 'Easy Returns',
		descKey: 'Hassle-free return policy',
	},
	{
		key: 'quality',
		icon: VerifiedUserIcon,
		titleKey: 'Quality Guarantee',
		descKey: 'Premium verified products',
	},
	{
		key: 'sellers',
		icon: StorefrontIcon,
		titleKey: 'Trusted Sellers',
		descKey: 'Verified shop partners',
	},
];

const TrustBar = () => {
	const { t } = useTranslation('common');

	return (
		<Box className="trust-bar">
			<Box className="trust-bar__inner">
				{TRUST_ITEMS.map((item) => {
					const Icon = item.icon;
					return (
						<Box key={item.key} className="trust-bar__item">
							<Box className="trust-bar__icon">
								<Icon />
							</Box>
							<Box className="trust-bar__content">
								<strong className="trust-bar__title">{t(item.titleKey)}</strong>
								<span className="trust-bar__desc">{t(item.descKey)}</span>
							</Box>
						</Box>
					);
				})}
			</Box>
		</Box>
	);
};

export default TrustBar;

import React from 'react';
import { NextPage } from 'next';
import { Box, Button, Container, Typography } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import Link from 'next/link';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';

export const getStaticProps = async ({ locale }: { locale?: string }) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'en', ['common'])),
	},
});

const CartPage: NextPage = () => {
	return (
		<Box sx={{ py: 8, minHeight: 400 }}>
			<Container maxWidth="sm">
				<Box sx={{ textAlign: 'center', p: 4 }}>
					<ShoppingCartOutlinedIcon sx={{ fontSize: 80, color: 'action.disabled', mb: 2 }} />
					<Typography variant="h6" gutterBottom sx={{ color: NAVY }}>
						Cart is in the header
					</Typography>
					<Typography color="text.secondary" sx={{ mb: 3 }}>
						Click the cart icon in the header to view your items, update quantities, and place an order.
					</Typography>
					<Button
						component={Link}
						href="/product"
						variant="contained"
						size="large"
						sx={{ bgcolor: NAVY, '&:hover': { bgcolor: NAVY_HOVER } }}
					>
						Browse products
					</Button>
				</Box>
			</Container>
		</Box>
	);
};

export default withLayoutBasic(CartPage);

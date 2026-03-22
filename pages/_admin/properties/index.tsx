import React from 'react';
import type { NextPage } from 'next';
import { Box } from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminProductsContent from '../../../libs/components/admin/products/AdminProductsContent';

const AdminProperties: NextPage = () => {
	return (
		<Box component="main" className="content" sx={{ p: { xs: 2, md: 3 } }}>
			<AdminProductsContent />
		</Box>
	);
};

export default withAdminLayout(AdminProperties);

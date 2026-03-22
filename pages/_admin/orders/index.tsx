import React from 'react';
import type { NextPage } from 'next';
import { Box } from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminOrdersContent from '../../../libs/components/admin/orders/AdminOrdersContent';

const AdminOrders: NextPage = () => {
	return (
		<Box className="content" sx={{ p: { xs: 2, sm: 3 } }}>
			<AdminOrdersContent />
		</Box>
	);
};

export default withAdminLayout(AdminOrders);

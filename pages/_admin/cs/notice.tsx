import React from 'react';
import type { NextPage } from 'next';
import { Box } from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminNoticesContent from '../../../libs/components/admin/notices/AdminNoticesContent';

const AdminNotice: NextPage = () => {
	return (
		<Box component="main" className="content" sx={{ p: { xs: 2, md: 3 } }}>
			<AdminNoticesContent />
		</Box>
	);
};

export default withAdminLayout(AdminNotice);

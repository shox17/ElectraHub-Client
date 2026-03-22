import React from 'react';
import type { NextPage } from 'next';
import { Box } from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminArticlesContent from '../../../libs/components/admin/articles/AdminArticlesContent';

const AdminCommunity: NextPage = () => {
	return (
		<Box component="main" className="content" sx={{ p: { xs: 2, md: 3 } }}>
			<AdminArticlesContent />
		</Box>
	);
};

export default withAdminLayout(AdminCommunity);

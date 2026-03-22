import React from 'react';
import type { NextPage } from 'next';
import { Box } from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import AdminMembersContent from '../../../libs/components/admin/users/AdminMembersContent';

const AdminUsers: NextPage = () => {
	return (
		<Box component="main" className="content" sx={{ p: { xs: 2, md: 3 } }}>
			<AdminMembersContent />
		</Box>
	);
};

export default withAdminLayout(AdminUsers);

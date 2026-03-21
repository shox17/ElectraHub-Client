import React, { useCallback, useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { MemberPanelList } from '../../../libs/components/admin/users/MemberList';
import { Box, InputAdornment, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import TablePagination from '@mui/material/TablePagination';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import SearchIcon from '@mui/icons-material/Search';
import { MembersInquiry } from '../../../libs/types/member/member.input';
import { Member } from '../../../libs/types/member/member';
import { MemberStatus, MemberType } from '../../../libs/enums/member.enum';
import { sweetErrorHandling } from '../../../libs/sweetAlert';
import { AdminUpdateMemberInput } from '../../../libs/types/member/member.update';
import { useMutation, useQuery } from '@apollo/client';
import { ADMIN_UPDATE_MEMBER } from '../../../apollo/admin/mutation';
import { GET_ALL_MEMBERS_BY_ADMIN } from '../../../apollo/admin/query';
import { T } from '../../../libs/types/common';

const NAVY = '#1e3a5f';

const AdminUsers: NextPage = ({ initialInquiry, ...props }: any) => {
	const router = useRouter();
	const [anchorEl, setAnchorEl] = useState<Record<string, HTMLElement | null>>({});
	const [membersInquiry, setMembersInquiry] = useState<MembersInquiry>(initialInquiry);
	const [members, setMembers] = useState<Member[]>([]);
	const [membersTotal, setMembersTotal] = useState<number>(0);
	const [value, setValue] = useState(
		membersInquiry?.search?.memberStatus ? membersInquiry?.search?.memberStatus : 'ALL',
	);
	const [searchText, setSearchText] = useState('');
	const [searchType, setSearchType] = useState('ALL');

	const [updateMemberByAdmin] = useMutation(ADMIN_UPDATE_MEMBER);

	const {
		loading: getAllMembersByAdminLoading,
		data: getAllMembersByAdminData,
		error: getAllMembersByAdminError,
		refetch: getAllMembersByAdminRefetch,
	} = useQuery(GET_ALL_MEMBERS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: membersInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMembers(data?.getAllMembersByAdmin?.list);
			setMembersTotal(data?.getAllMembersByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	useEffect(() => {
		const q = router.query.q;
		if (typeof q === 'string' && q.trim()) {
			setSearchText(q);
			setMembersInquiry((prev) => ({
				...prev,
				page: 1,
				search: { ...prev.search, text: q.trim() },
			}));
		}
	}, [router.query.q]);

	useEffect(() => {
		getAllMembersByAdminRefetch({ input: membersInquiry }).then();
	}, [membersInquiry]);

	const changePageHandler = async (event: unknown, newPage: number) => {
		membersInquiry.page = newPage + 1;
		await getAllMembersByAdminRefetch({ input: membersInquiry });
		setMembersInquiry({ ...membersInquiry });
	};

	const changeRowsPerPageHandler = async (event: React.ChangeEvent<HTMLInputElement>) => {
		membersInquiry.limit = parseInt(event.target.value, 10);
		membersInquiry.page = 1;
		await getAllMembersByAdminRefetch({ input: membersInquiry });
		setMembersInquiry({ ...membersInquiry });
	};

	const menuIconClickHandler = (e: React.MouseEvent<HTMLElement>, key: string) => {
		setAnchorEl((prev) => ({ ...prev, [key]: e.currentTarget }));
	};

	const menuIconCloseHandler = () => {
		setAnchorEl({});
	};

	const tabChangeHandler = async (event: any, newValue: string) => {
		setValue(newValue);
		setSearchText('');

		setMembersInquiry({ ...membersInquiry, page: 1, sort: 'createdAt' });

		switch (newValue) {
			case 'ACTIVE':
				setMembersInquiry({ ...membersInquiry, search: { memberStatus: MemberStatus.ACTIVE } });
				break;
			case 'BLOCK':
				setMembersInquiry({ ...membersInquiry, search: { memberStatus: MemberStatus.BLOCK } });
				break;
			case 'DELETE':
				setMembersInquiry({ ...membersInquiry, search: { memberStatus: MemberStatus.DELETE } });
				break;
			default:
				delete membersInquiry?.search?.memberStatus;
				setMembersInquiry({ ...membersInquiry });
				break;
		}
	};

	const updateMemberHandler = async (updateData: AdminUpdateMemberInput) => {
		try {
			await updateMemberByAdmin({
				variables: {
					input: updateData,
				},
			});
			menuIconCloseHandler();
			await getAllMembersByAdminRefetch({ input: membersInquiry });
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	};

	const textHandler = useCallback((value: string) => {
		try {
			setSearchText(value);
		} catch (err: any) {
			console.log('textHandler: ', err.message);
		}
	}, []);

	const searchTextHandler = () => {
		try {
			setMembersInquiry({
				...membersInquiry,
				search: {
					...membersInquiry.search,
					text: searchText,
				},
			});
			router.replace(
				{ pathname: '/_admin/users', query: searchText.trim() ? { q: searchText.trim() } : {} },
				undefined,
				{ shallow: true },
			);
		} catch (err: any) {
			console.log('searchTextHandler: ', err.message);
		}
	};

	const searchTypeHandler = async (newValue: string) => {
		try {
			setSearchType(newValue);

			if (newValue !== 'ALL') {
				setMembersInquiry({
					...membersInquiry,
					page: 1,
					sort: 'createdAt',
					search: {
						...membersInquiry.search,
						memberType: newValue as MemberType,
					},
				});
			} else {
				delete membersInquiry?.search?.memberType;
				setMembersInquiry({ ...membersInquiry });
			}
		} catch (err: any) {
			console.log('searchTypeHandler: ', err.message);
		}
	};

	return (
		<Box className="content" sx={{ maxWidth: 1400, mx: 'auto' }}>
			<Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
				<Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: '#0f172a', fontSize: { xs: 24, sm: 28 } }}>
					Members
				</Typography>
				<FormControl size="small" sx={{ minWidth: 200 }}>
					<InputLabel id="admin-filter-status">Filter by status</InputLabel>
					<Select
						labelId="admin-filter-status"
						label="Filter by status"
						value={value}
						onChange={(e) => tabChangeHandler(null, e.target.value as string)}
						sx={{ borderRadius: 2, bgcolor: '#fff' }}
					>
						<MenuItem value="ALL">All</MenuItem>
						<MenuItem value="ACTIVE">Active</MenuItem>
						<MenuItem value="BLOCK">Blocked</MenuItem>
						<MenuItem value="DELETE">Deleted</MenuItem>
					</Select>
				</FormControl>
			</Stack>

			<Box
				className="table-wrap"
				sx={{
					bgcolor: '#fff',
					borderRadius: 2,
					border: '1px solid #e2e8f0',
					boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
					overflow: 'hidden',
				}}
			>
					<Box sx={{ p: { xs: 2, sm: 3 }, pb: 2 }}>
						<OutlinedInput
							fullWidth
							value={searchText}
							onChange={(e: any) => textHandler(e.target.value)}
							placeholder="Search nickname, name, phone, member ID…"
							onKeyDown={(event) => {
								if (event.key === 'Enter') searchTextHandler();
							}}
							sx={{
								bgcolor: '#f8fafc',
								borderRadius: 2,
								'& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' },
							}}
							startAdornment={
								<InputAdornment position="start">
									<SearchIcon sx={{ color: 'text.secondary', ml: 0.5 }} />
								</InputAdornment>
							}
							endAdornment={
								<>
									{searchText && (
										<CancelRoundedIcon
											style={{ cursor: 'pointer' }}
											onClick={async () => {
												setSearchText('');
												setMembersInquiry({
													...membersInquiry,
													search: {
														...membersInquiry.search,
														text: '',
													},
												});
												await router.replace({ pathname: '/_admin/users', query: {} }, undefined, { shallow: true });
												await getAllMembersByAdminRefetch({ input: { ...membersInquiry, search: { ...membersInquiry.search, text: '' } } });
											}}
										/>
									)}
									<InputAdornment position="end" onClick={() => searchTextHandler()} sx={{ cursor: 'pointer' }}>
										<Typography variant="body2" sx={{ color: NAVY, fontWeight: 600, pr: 1 }}>
											Search
										</Typography>
									</InputAdornment>
								</>
							}
						/>
						<Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 2, flexWrap: 'wrap' }}>
							<Typography variant="body2" color="text.secondary">
								Member type
							</Typography>
							<Select sx={{ minWidth: 160, borderRadius: 2 }} size="small" value={searchType}>
								<MenuItem value={'ALL'} onClick={() => searchTypeHandler('ALL')}>
									All
								</MenuItem>
								<MenuItem value={'USER'} onClick={() => searchTypeHandler('USER')}>
									User
								</MenuItem>
								<MenuItem value={'AGENT'} onClick={() => searchTypeHandler('AGENT')}>
									Agent
								</MenuItem>
								<MenuItem value={'ADMIN'} onClick={() => searchTypeHandler('ADMIN')}>
									Admin
								</MenuItem>
							</Select>
						</Stack>
					</Box>
					<Divider sx={{ borderColor: '#e2e8f0' }} />
					<Box sx={{ p: { xs: 1, sm: 2 } }}>
						<MemberPanelList
							members={members}
							anchorEl={anchorEl}
							menuIconClickHandler={menuIconClickHandler}
							menuIconCloseHandler={menuIconCloseHandler}
							updateMemberHandler={updateMemberHandler}
						/>
					</Box>

					<TablePagination
						rowsPerPageOptions={[10, 20, 25, 40, 60]}
						component="div"
						count={membersTotal}
						rowsPerPage={membersInquiry?.limit}
						page={membersInquiry?.page - 1}
						onPageChange={changePageHandler}
						onRowsPerPageChange={changeRowsPerPageHandler}
						labelRowsPerPage="Show entries"
						labelDisplayedRows={({ from: f, to: t, count }) => `Showing ${f} to ${t} of ${count} entries`}
						sx={{
							borderTop: '1px solid #e2e8f0',
							px: 2,
							'& .MuiTablePagination-toolbar': { flexWrap: 'wrap', gap: 1 },
						}}
					/>
			</Box>
		</Box>
	);
};

AdminUsers.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		sort: 'createdAt',
		search: {},
	},
};

export default withAdminLayout(AdminUsers);

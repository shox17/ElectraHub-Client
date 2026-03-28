import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import {
	Avatar,
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	FormControl,
	FormControlLabel,
	InputAdornment,
	InputLabel,
	MenuItem,
	Select,
	Stack,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	TextField,
	Tooltip,
	Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { useMutation, useQuery } from '@apollo/client';
import { GET_ALL_MEMBERS_BY_ADMIN } from '../../../../apollo/admin/query';
import { ADMIN_UPDATE_MEMBER } from '../../../../apollo/admin/mutation';
import { MembersInquiry } from '../../../types/member/member.input';
import { AdminUpdateMemberInput } from '../../../types/member/member.update';
import { Member } from '../../../types/member/member';
import { MemberStatus, MemberType } from '../../../enums/member.enum';
import type { Direction } from '../../../enums/common.enum';
import { getMemberImageUrl } from '../../../config';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../../sweetAlert';
import {
	ADMIN_BORDER,
	ADMIN_NAVY,
	ADMIN_NAVY_HOVER,
	adminPageTitleSx,
	adminPrimaryButtonSx,
	adminShellPaperSx,
	adminTableHeadCellSx,
} from '../adminStyles';

/** Inputs: navy border; suppress MUI “error” red when focused/invalid styling kicks in */
const navyOutlinedFieldSx = {
	'& .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
	'& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
	'& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY, borderWidth: 1 },
	'& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: `${ADMIN_NAVY} !important` },
	'& .MuiFormLabel-root': { color: ADMIN_NAVY },
	'& .MuiFormLabel-root.Mui-focused': { color: ADMIN_NAVY },
	'& .MuiFormLabel-root.Mui-error': { color: `${ADMIN_NAVY} !important` },
} as const;

const navyFilterButtonSx = (active: boolean) =>
	({
		textTransform: 'none' as const,
		fontWeight: 700,
		color: '#fff',
		bgcolor: active ? ADMIN_NAVY : 'rgba(30, 58, 95, 0.72)',
		boxShadow: 'none',
		'&:hover': {
			bgcolor: active ? ADMIN_NAVY_HOVER : 'rgba(30, 58, 95, 0.88)',
			color: '#fff',
			boxShadow: 'none',
		},
	} as const);

const navyContainedButtonSx = {
	...adminPrimaryButtonSx,
	color: '#fff',
	'& .MuiButton-startIcon, & .MuiButton-endIcon': { color: '#fff' },
} as const;

/** GraphQL Direction enum expects string "ASC" | "DESC" (dashboard uses string). Numeric Direction.DESC (-1) breaks the resolver. */
const defaultInquiry: MembersInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: 'DESC' as unknown as Direction,
	search: {},
};

function truncateId(id: string) {
	if (id.length <= 14) return id;
	return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

/** UI label: API still uses MemberType.AGENT */
function memberTypeLabel(t: MemberType | string): string {
	if (t === MemberType.AGENT || t === 'AGENT') return 'Shop';
	if (t === MemberType.USER || t === 'USER') return 'User';
	if (t === MemberType.ADMIN || t === 'ADMIN') return 'Admin';
	return String(t);
}

/** Shop role in API = AGENT; verification UI applies only here */
function isShopMemberType(t: MemberType): boolean {
	return t === MemberType.AGENT;
}

type EditFormState = {
	_id: string;
	memberType: MemberType;
	memberStatus: MemberStatus;
	isShopVerified: boolean;
	memberPoints: number;
};

const AdminMembersContent = () => {
	const router = useRouter();
	const [inquiry, setInquiry] = useState<MembersInquiry>(defaultInquiry);
	const [statusTab, setStatusTab] = useState<'ALL' | MemberStatus>('ALL');
	const [searchText, setSearchText] = useState('');
	const [typeFilter, setTypeFilter] = useState<'ALL' | MemberType>('ALL');

	const [dialogOpen, setDialogOpen] = useState(false);
	const [selected, setSelected] = useState<Member | null>(null);
	const [editForm, setEditForm] = useState<EditFormState | null>(null);

	const { data, loading, error: queryError, refetch } = useQuery(GET_ALL_MEMBERS_BY_ADMIN, {
		fetchPolicy: 'cache-and-network',
		variables: { input: inquiry },
		notifyOnNetworkStatusChange: true,
	});

	const [updateMemberByAdmin, { loading: saving }] = useMutation(ADMIN_UPDATE_MEMBER);

	const members: Member[] = data?.getAllMembersByAdmin?.list ?? [];
	const total = data?.getAllMembersByAdmin?.metaCounter?.[0]?.total ?? 0;

	useEffect(() => {
		const q = router.query.q;
		if (typeof q === 'string' && q.trim()) {
			setSearchText(q);
			setInquiry((prev) => ({
				...prev,
				page: 1,
				search: { ...prev.search, text: q.trim() },
			}));
		}
	}, [router.query.q]);

	const applyStatusTab = useCallback((next: 'ALL' | MemberStatus) => {
		setStatusTab(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.memberStatus;
			else search.memberStatus = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const applyTypeFilter = useCallback((next: 'ALL' | MemberType) => {
		setTypeFilter(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.memberType;
			else search.memberType = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const runSearch = useCallback(() => {
		const t = searchText.trim();
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (t) search.text = t;
			else delete search.text;
			return { ...prev, page: 1, search };
		});
		router.replace({ pathname: '/_admin/users', query: t ? { q: t } : {} }, undefined, { shallow: true });
	}, [router, searchText]);

	const clearSearch = useCallback(async () => {
		setSearchText('');
		setInquiry((prev) => {
			const search = { ...prev.search };
			delete search.text;
			return { ...prev, page: 1, search };
		});
		await router.replace({ pathname: '/_admin/users', query: {} }, undefined, { shallow: true });
	}, [router]);

	const openEdit = (m: Member) => {
		if (m.memberType === MemberType.ADMIN) return;
		setSelected(m);
		setEditForm({
			_id: m._id,
			memberType: m.memberType,
			memberStatus: m.memberStatus,
			isShopVerified: m.shopProfile?.isVerified ?? false,
			memberPoints: typeof m.memberPoints === 'number' ? m.memberPoints : 0,
		});
		setDialogOpen(true);
	};

	const closeDialog = () => {
		setDialogOpen(false);
		setSelected(null);
		setEditForm(null);
	};

	const saveEdit = async () => {
		if (!editForm || selected?.memberType === MemberType.ADMIN) return;
		const pts = Math.max(0, Math.floor(Number(editForm.memberPoints)));
		if (Number.isNaN(pts)) {
			await sweetErrorHandling(new Error('Points must be a valid number.'));
			return;
		}
		const input: AdminUpdateMemberInput = {
			_id: editForm._id,
			memberType: editForm.memberType,
			memberStatus: editForm.memberStatus,
			memberPoints: pts,
		};
		if (isShopMemberType(editForm.memberType)) {
			input.isShopVerified = editForm.isShopVerified;
		}
		try {
			await updateMemberByAdmin({ variables: { input } });
			await sweetMixinSuccessAlert('Member updated', 1400);
			closeDialog();
			await refetch({ input: inquiry });
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const changePage = (_: unknown, p: number) => {
		setInquiry((prev) => ({ ...prev, page: p + 1 }));
	};

	const changeRows = (e: React.ChangeEvent<HTMLInputElement>) => {
		setInquiry((prev) => ({
			...prev,
			limit: parseInt(e.target.value, 10),
			page: 1,
		}));
	};

	const tableHeadNavySx = useMemo(
		() => ({ ...adminTableHeadCellSx, color: `${ADMIN_NAVY} !important` }),
		[],
	);

	return (
		<Box
			sx={{
				maxWidth: 1440,
				mx: 'auto',
				width: '100%',
				color: ADMIN_NAVY,
				'& .MuiTableCell-root': { color: ADMIN_NAVY, borderColor: ADMIN_BORDER },
				'& .MuiTablePagination-toolbar, & .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows, & .MuiTablePagination-select': {
					color: ADMIN_NAVY,
				},
			}}
		>
			<Stack spacing={2.5}>
				<Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'flex-start' }} justifyContent="space-between" spacing={2}>
					<Box>
						<Typography variant="h4" component="h1" sx={{ ...adminPageTitleSx, mb: 1, color: ADMIN_NAVY }}>
							Members
						</Typography>
						<Typography variant="body2" sx={{ color: ADMIN_NAVY, maxWidth: 640, opacity: 0.92 }}>
							Search and manage accounts. <strong>Manage</strong> updates type, status, and points; shop verification appears only for{' '}
							<strong>Shop</strong> accounts. Administrator rows can only open <strong>Profile</strong> (admins cannot be edited here).
						</Typography>
					</Box>
				</Stack>

				<Stack direction="row" flexWrap="wrap" gap={1}>
					{(['ALL', MemberStatus.ACTIVE, MemberStatus.BLOCK, MemberStatus.DELETE] as const).map((key) => (
						<Button key={key} size="small" variant="contained" onClick={() => applyStatusTab(key)} sx={navyFilterButtonSx(statusTab === key)}>
							{key === 'ALL' ? 'All statuses' : key}
						</Button>
					))}
				</Stack>

				<Box sx={{ ...adminShellPaperSx, p: { xs: 2, sm: 2.5 } }}>
					<Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'flex-end' }}>
						<TextField
							fullWidth
							size="small"
							placeholder="Nickname, name, phone, or member ID…"
							value={searchText}
							onChange={(e) => setSearchText(e.target.value)}
							onKeyDown={(e) => e.key === 'Enter' && runSearch()}
							error={false}
							InputProps={{
								startAdornment: (
									<InputAdornment position="start">
										<SearchIcon sx={{ color: ADMIN_NAVY }} />
									</InputAdornment>
								),
							}}
							sx={{
								...navyOutlinedFieldSx,
								'& .MuiOutlinedInput-input::placeholder': { color: 'rgba(30, 58, 95, 0.45)', opacity: 1 },
							}}
						/>
						<Stack direction="row" spacing={1} flexShrink={0}>
							<Button variant="contained" onClick={runSearch} sx={navyContainedButtonSx}>
								Search
							</Button>
							{searchText ?
								<Button variant="contained" onClick={() => clearSearch()} sx={navyFilterButtonSx(false)}>
									Clear
								</Button>
							:	null}
						</Stack>
					</Stack>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ mt: 2 }}>
						<FormControl size="small" sx={{ minWidth: 220, ...navyOutlinedFieldSx }}>
							<InputLabel id="member-type-filter">Member type</InputLabel>
							<Select
								labelId="member-type-filter"
								label="Member type"
								value={typeFilter}
								error={false}
								onChange={(e) => applyTypeFilter(e.target.value as 'ALL' | MemberType)}
								renderValue={(v) => (v === 'ALL' ? 'All types' : memberTypeLabel(v as MemberType))}
							>
								<MenuItem value="ALL">All types</MenuItem>
								{Object.values(MemberType).map((t) => (
									<MenuItem key={t} value={t} sx={{ color: ADMIN_NAVY }}>
										{memberTypeLabel(t)}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						{queryError ?
							<Typography variant="caption" sx={{ color: 'error.main' }}>
								Request failed: {queryError.message}
							</Typography>
						:	null}
					</Stack>
				</Box>

				<Box sx={adminShellPaperSx}>
					{loading && members.length === 0 ?
						<Stack alignItems="center" py={8}>
							<CircularProgress sx={{ color: ADMIN_NAVY }} />
						</Stack>
					:	<>
							<TableContainer>
								<Table size="small" sx={{ minWidth: 1080 }}>
									<TableHead>
										<TableRow sx={{ bgcolor: 'rgba(30, 58, 95, 0.06)' }}>
											<TableCell sx={tableHeadNavySx}>Member</TableCell>
											<TableCell sx={tableHeadNavySx}>ID</TableCell>
											<TableCell sx={tableHeadNavySx}>Contact</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Type
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Status
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Points
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Shop
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												W / B
											</TableCell>
											<TableCell sx={tableHeadNavySx}>Joined</TableCell>
											<TableCell sx={{ ...tableHeadNavySx, textAlign: 'right' }}>Actions</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{members.length === 0 ?
											<TableRow>
												<TableCell colSpan={10} align="center" sx={{ py: 6, color: ADMIN_NAVY }}>
													{queryError ? 'Could not load members. Check console or try again.' : 'No members found.'}
												</TableCell>
											</TableRow>
										:	members.map((m, i) => {
												const img = getMemberImageUrl(m.memberImage);
												const stripe = i % 2 === 1 ? 'rgba(248, 250, 252, 0.95)' : '#fff';
												const shopName = m.shopProfile?.shopName;
												const verified = m.shopProfile?.isVerified;
												return (
													<TableRow
														key={m._id}
														sx={{
															bgcolor: stripe,
															'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.04)' },
															'&:last-child td': { borderBottom: 0 },
														}}
													>
														<TableCell>
															<Stack direction="row" alignItems="center" spacing={1.5}>
																<Avatar src={img} alt="" sx={{ width: 40, height: 40, border: `1px solid ${ADMIN_BORDER}` }} />
																<Box sx={{ minWidth: 0 }}>
																	<Typography variant="body2" sx={{ fontWeight: 700, color: ADMIN_NAVY }} noWrap>
																		{m.memberNick || '—'}
																	</Typography>
																	<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.75 }} noWrap>
																		{m.memberFullName || 'No name'}
																	</Typography>
																</Box>
															</Stack>
														</TableCell>
														<TableCell>
															<Tooltip title={m._id} placement="top">
																<Typography
																	variant="body2"
																	sx={{
																		fontFamily: 'ui-monospace, monospace',
																		fontSize: 12,
																		color: ADMIN_NAVY,
																		opacity: 0.85,
																		cursor: 'default',
																	}}
																>
																	{truncateId(m._id)}
																</Typography>
															</Tooltip>
														</TableCell>
														<TableCell>
															<Typography variant="body2">{m.memberPhone || '—'}</Typography>
														</TableCell>
														<TableCell align="center">
															<Chip
																label={memberTypeLabel(m.memberType)}
																size="small"
																sx={{
																	fontWeight: 600,
																	fontSize: 11,
																	bgcolor: 'rgba(30, 58, 95, 0.1)',
																	color: ADMIN_NAVY,
																	border: `1px solid ${ADMIN_NAVY}`,
																}}
															/>
														</TableCell>
														<TableCell align="center">
															<Chip
																label={m.memberStatus}
																size="small"
																variant="outlined"
																sx={{
																	fontWeight: 600,
																	fontSize: 11,
																	borderColor: ADMIN_NAVY,
																	color: ADMIN_NAVY,
																	bgcolor: 'rgba(30, 58, 95, 0.04)',
																}}
															/>
														</TableCell>
														<TableCell align="center">
															<Typography variant="body2" sx={{ fontWeight: 600 }}>
																{m.memberPoints ?? 0}
															</Typography>
														</TableCell>
														<TableCell align="center">
															{isShopMemberType(m.memberType) ?
																shopName ?
																	<Stack alignItems="center" spacing={0.25}>
																		<Tooltip title={shopName}>
																			<Typography variant="caption" sx={{ fontWeight: 600, maxWidth: 120 }} noWrap>
																				{shopName}
																			</Typography>
																		</Tooltip>
																		<Chip
																			label={verified ? 'Verified' : 'Unverified'}
																			size="small"
																			sx={{
																				height: 22,
																				fontSize: 10,
																				fontWeight: 700,
																				color: ADMIN_NAVY,
																				borderColor: ADMIN_NAVY,
																				bgcolor: verified ? 'rgba(30, 58, 95, 0.14)' : 'rgba(30, 58, 95, 0.06)',
																			}}
																			variant="outlined"
																		/>
																	</Stack>
																:	<Typography variant="body2" sx={{ color: ADMIN_NAVY, opacity: 0.5 }}>
																		—
																	</Typography>
															:	<Typography variant="body2" sx={{ color: ADMIN_NAVY, opacity: 0.45 }}>
																	—
																</Typography>
															}
														</TableCell>
														<TableCell align="center">
															<Typography variant="caption" sx={{ color: ADMIN_NAVY }}>
																{m.memberWarnings ?? 0} / {m.memberBlocks ?? 0}
															</Typography>
														</TableCell>
														<TableCell>
															<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.85 }}>
																{m.createdAt ? new Date(m.createdAt).toLocaleDateString() : '—'}
															</Typography>
														</TableCell>
														<TableCell align="right">
															<Stack direction="row" spacing={0.5} justifyContent="flex-end" flexWrap="wrap">
																{m.memberType !== MemberType.ADMIN ?
																	<Button
																		size="small"
																		variant="contained"
																		startIcon={<EditRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />}
																		onClick={() => openEdit(m)}
																		sx={{
																			...navyContainedButtonSx,
																			minWidth: 0,
																			px: 1.25,
																			py: 0.5,
																			fontSize: 12,
																		}}
																	>
																		Manage
																	</Button>
																:	null}
																<Button
																	size="small"
																	variant="contained"
																	endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14, color: '#fff' }} />}
																	onClick={() =>
																		window.open(
																			`/member?memberId=${encodeURIComponent(m._id)}`,
																			'_blank',
																			'noopener,noreferrer',
																		)
																	}
																	sx={{
																		...navyFilterButtonSx(false),
																		minWidth: 0,
																		px: 1,
																		py: 0.5,
																		fontSize: 12,
																	}}
																>
																	Profile
																</Button>
															</Stack>
														</TableCell>
													</TableRow>
												);
											})
										}
									</TableBody>
								</Table>
							</TableContainer>
							<TablePagination
								component="div"
								count={total}
								page={inquiry.page - 1}
								onPageChange={changePage}
								rowsPerPage={inquiry.limit}
								onRowsPerPageChange={changeRows}
								rowsPerPageOptions={[10, 20, 25, 40]}
								labelRowsPerPage="Rows"
								SelectProps={{
									sx: {
										color: ADMIN_NAVY,
										'& .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
										'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
										'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ADMIN_NAVY },
									},
								}}
								sx={{
									borderTop: `1px solid ${ADMIN_BORDER}`,
									px: 1,
									'& .MuiIconButton-root': { color: ADMIN_NAVY },
									'& .MuiSvgIcon-root': { color: ADMIN_NAVY },
								}}
							/>
						</>
					}
				</Box>
			</Stack>

			<Dialog
				open={dialogOpen}
				onClose={closeDialog}
				fullWidth
				maxWidth="sm"
				PaperProps={{ sx: { borderRadius: 2, color: ADMIN_NAVY } }}
			>
				<DialogTitle sx={{ fontWeight: 800, color: ADMIN_NAVY, pb: 1 }}>Update member</DialogTitle>
				{selected && editForm ?
					<>
						<DialogContent sx={{ pt: 1, color: ADMIN_NAVY }}>
							<Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2, p: 1.5, bgcolor: 'rgba(30, 58, 95, 0.04)', borderRadius: 1, border: `1px solid ${ADMIN_BORDER}` }}>
								<Avatar src={getMemberImageUrl(selected.memberImage)} sx={{ width: 56, height: 56 }} />
								<Box sx={{ minWidth: 0 }}>
									<Typography fontWeight={700} sx={{ color: ADMIN_NAVY }}>
										{selected.memberNick}
									</Typography>
									<Typography variant="caption" sx={{ wordBreak: 'break-all', color: ADMIN_NAVY, opacity: 0.8 }}>
										{selected._id}
									</Typography>
								</Box>
							</Stack>
							<Stack spacing={2}>
								<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
									<InputLabel>Member type</InputLabel>
									<Select
										label="Member type"
										value={editForm.memberType}
										error={false}
										renderValue={(v) => memberTypeLabel(v as MemberType)}
										onChange={(e) => {
											const next = e.target.value as MemberType;
											setEditForm((f) =>
												f ?
													{
														...f,
														memberType: next,
														...(isShopMemberType(next) ?
															{}
														:	{ isShopVerified: false }),
													}
												:	f,
											);
										}}
									>
										{Object.values(MemberType).map((t) => (
											<MenuItem key={t} value={t} sx={{ color: ADMIN_NAVY }}>
												{memberTypeLabel(t)}
											</MenuItem>
										))}
									</Select>
								</FormControl>
								<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
									<InputLabel>Status</InputLabel>
									<Select
										label="Status"
										value={editForm.memberStatus}
										error={false}
										onChange={(e) => setEditForm((f) => (f ? { ...f, memberStatus: e.target.value as MemberStatus } : f))}
									>
										{Object.values(MemberStatus).map((s) => (
											<MenuItem key={s} value={s} sx={{ color: ADMIN_NAVY }}>
												{s}
											</MenuItem>
										))}
									</Select>
								</FormControl>
								{isShopMemberType(editForm.memberType) ?
									<FormControlLabel
										sx={{ alignItems: 'flex-start', ml: 0, mr: 0 }}
										control={
											<Switch
												checked={editForm.isShopVerified}
												onChange={(e) => setEditForm((f) => (f ? { ...f, isShopVerified: e.target.checked } : f))}
												sx={{
													'& .MuiSwitch-switchBase.Mui-checked': { color: ADMIN_NAVY },
													'& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: ADMIN_NAVY_HOVER },
												}}
											/>
										}
										label={
											<Box>
												<Typography variant="body2" fontWeight={600} sx={{ color: ADMIN_NAVY }}>
													Shop verified
												</Typography>
												<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.85 }}>
													Only for Shop accounts. Marks the seller shop as verified for marketplace trust.
												</Typography>
											</Box>
										}
									/>
								:	null}
								<TextField
									fullWidth
									size="small"
									type="number"
									label="Member points"
									error={false}
									inputProps={{ min: 0, step: 1 }}
									value={editForm.memberPoints}
									onChange={(e) =>
										setEditForm((f) => (f ? { ...f, memberPoints: parseInt(e.target.value, 10) || 0 } : f))
									}
									sx={navyOutlinedFieldSx}
								/>
							</Stack>
						</DialogContent>
						<Divider sx={{ borderColor: ADMIN_BORDER }} />
						<DialogActions sx={{ px: 3, py: 2 }}>
							<Button variant="contained" onClick={closeDialog} sx={navyFilterButtonSx(false)}>
								Cancel
							</Button>
							<Button variant="contained" onClick={saveEdit} disabled={saving} sx={navyContainedButtonSx}>
								{saving ? 'Saving…' : 'Save changes'}
							</Button>
						</DialogActions>
					</>
				:	null}
			</Dialog>
		</Box>
	);
};

export default AdminMembersContent;

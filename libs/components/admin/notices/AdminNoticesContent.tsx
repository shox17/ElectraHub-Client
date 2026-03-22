import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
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
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchIcon from '@mui/icons-material/Search';
import { useLazyQuery, useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../../apollo/store';
import { ADMIN_GET_NOTICES, ADMIN_GET_NOTICE } from '../../../../apollo/admin/query';
import { ADMIN_CREATE_NOTICE, ADMIN_UPDATE_NOTICE, ADMIN_REMOVE_NOTICE } from '../../../../apollo/admin/mutation';
import { AllNoticesInquiry } from '../../../types/notice/notice.input';
import { NoticeCategory, NoticeStatus } from '../../../enums/notice.enum';
import type { Direction } from '../../../enums/common.enum';
import { NoticeInput } from '../../../types/notice/notice.input';
import type { Notice } from '../../../types/notice/notice';
import { NoticeUpdate } from '../../../types/notice/notice.update';
import { sweetConfirmAlert, sweetErrorHandling, sweetMixinSuccessAlert } from '../../../sweetAlert';
import {
	ADMIN_BORDER,
	ADMIN_NAVY,
	ADMIN_NAVY_HOVER,
	adminPageTitleSx,
	adminPrimaryButtonSx,
	adminShellPaperSx,
	adminTableHeadCellSx,
} from '../adminStyles';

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

/** Use with htmlFor — avoids MUI multiline `label` + `placeholder` bug (placeholder draws over the previous field). */
const noticeDialogFieldLabelSx = {
	display: 'block',
	fontWeight: 700,
	fontSize: 13,
	letterSpacing: '0.02em',
	color: ADMIN_NAVY,
	mb: 0.75,
} as const;

const defaultInquiry: AllNoticesInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: 'DESC' as unknown as Direction,
	search: {},
};

const STATUS_TABS: Array<'ALL' | NoticeStatus> = ['ALL', NoticeStatus.HOLD, NoticeStatus.ACTIVE, NoticeStatus.DELETE];

const emptyForm: NoticeInput = {
	noticeCategory: NoticeCategory.FAQ,
	noticeStatus: NoticeStatus.ACTIVE,
	noticeTitle: '',
	noticeContent: '',
	isPinned: false,
	displayOrder: 0,
};

/** Match GraphQL DTO: @IsNotEmpty @Length(3, 120) */
const NOTICE_TITLE_MIN = 3;
const NOTICE_TITLE_MAX = 120;
/** Match GraphQL DTO: @IsNotEmpty @Length(3, 10000) */
const NOTICE_CONTENT_MIN = 3;
const NOTICE_CONTENT_MAX = 10_000;
/** Native textarea rows — edit mode uses more vertical space for long bodies */
const NOTICE_CONTENT_TEXTAREA_ROWS_CREATE = 14;
const NOTICE_CONTENT_TEXTAREA_ROWS_EDIT = 24;

type NoticeFormErrors = {
	title?: string;
	content?: string;
};

function labelPretty(s: string) {
	return s.replace(/_/g, ' ');
}

const AdminNoticesContent = () => {
	const user = useReactiveVar(userVar);
	const [inquiry, setInquiry] = useState<AllNoticesInquiry>(defaultInquiry);
	const [searchText, setSearchText] = useState('');

	const [dialogOpen, setDialogOpen] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [form, setForm] = useState<NoticeInput & { _id?: string }>(emptyForm);
	const [formErrors, setFormErrors] = useState<NoticeFormErrors>({});

	const noticeDetailSessionRef = useRef(0);

	const { data, loading, error: queryError, refetch } = useQuery(ADMIN_GET_NOTICES, {
		fetchPolicy: 'network-only',
		variables: { input: inquiry },
		notifyOnNetworkStatusChange: true,
	});

	const notices = data?.adminGetNotices?.list ?? [];
	const total = data?.adminGetNotices?.metaCounter?.[0]?.total ?? 0;

	const [fetchNotice, { loading: detailLoading }] = useLazyQuery(ADMIN_GET_NOTICE, {
		fetchPolicy: 'network-only',
	});

	const [createNotice, { loading: creating }] = useMutation(ADMIN_CREATE_NOTICE);
	const [updateNotice, { loading: updating }] = useMutation(ADMIN_UPDATE_NOTICE);
	const [removeNotice, { loading: removing }] = useMutation(ADMIN_REMOVE_NOTICE);

	const statusTabActive = useCallback(
		(key: 'ALL' | NoticeStatus) =>
			key === 'ALL' ? !inquiry.search?.noticeStatus : inquiry.search?.noticeStatus === key,
		[inquiry.search?.noticeStatus],
	);

	const applyTab = useCallback((next: 'ALL' | NoticeStatus) => {
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.noticeStatus;
			else search.noticeStatus = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const categorySelectValue = inquiry.search?.noticeCategory ?? 'ALL';

	const applySearch = () => {
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (searchText.trim()) search.text = searchText.trim();
			else delete search.text;
			return { ...prev, page: 1, search };
		});
	};

	const openCreate = () => {
		noticeDetailSessionRef.current += 1;
		setEditingId(null);
		setFormErrors({});
		setForm({
			...emptyForm,
			authorId: user?._id,
		});
		setDialogOpen(true);
	};

	const openEdit = (id: string) => {
		const session = ++noticeDetailSessionRef.current;
		setEditingId(id);
		setFormErrors({});
		setDialogOpen(true);
		fetchNotice({
			variables: { input: id },
			onCompleted: (d) => {
				if (session !== noticeDetailSessionRef.current) return;
				const n = d?.adminGetNotice;
				if (!n) return;
				setForm({
					_id: n._id,
					noticeCategory: n.noticeCategory,
					noticeStatus: n.noticeStatus,
					noticeTitle: n.noticeTitle ?? '',
					noticeContent: n.noticeContent ?? '',
					isPinned: !!n.isPinned,
					displayOrder: n.displayOrder ?? 0,
					authorId: n.authorId,
				});
			},
			onError: async (e) => {
				if (session !== noticeDetailSessionRef.current) return;
				await sweetErrorHandling(e);
			},
		});
	};

	const closeDialog = () => {
		noticeDetailSessionRef.current += 1;
		setDialogOpen(false);
		setEditingId(null);
		setForm(emptyForm);
		setFormErrors({});
	};

	const validateNoticeForm = (): boolean => {
		const next: NoticeFormErrors = {};
		const title = form.noticeTitle.trim();
		const content = form.noticeContent.trim();
		if (!title) next.title = 'Title is required.';
		else if (title.length < NOTICE_TITLE_MIN) next.title = `Title must be at least ${NOTICE_TITLE_MIN} characters.`;
		else if (title.length > NOTICE_TITLE_MAX) next.title = `Title must be at most ${NOTICE_TITLE_MAX} characters.`;
		if (!content) next.content = 'Content is required.';
		else if (content.length < NOTICE_CONTENT_MIN) next.content = `Content must be at least ${NOTICE_CONTENT_MIN} characters.`;
		else if (content.length > NOTICE_CONTENT_MAX) next.content = `Content must be at most ${NOTICE_CONTENT_MAX.toLocaleString()} characters.`;
		setFormErrors(next);
		return Object.keys(next).length === 0;
	};

	const saveHandler = async () => {
		try {
			if (!validateNoticeForm()) return;
			if (editingId) {
				const input: NoticeUpdate = {
					_id: editingId,
					noticeCategory: form.noticeCategory,
					noticeStatus: form.noticeStatus,
					noticeTitle: form.noticeTitle.trim(),
					noticeContent: form.noticeContent.trim(),
					isPinned: form.isPinned,
					displayOrder: form.displayOrder,
				};
				await updateNotice({ variables: { input } });
				await sweetMixinSuccessAlert('Notice updated', 1500);
			} else {
				const input: NoticeInput = {
					noticeCategory: form.noticeCategory,
					noticeStatus: form.noticeStatus ?? NoticeStatus.ACTIVE,
					noticeTitle: form.noticeTitle.trim(),
					noticeContent: form.noticeContent.trim(),
					isPinned: form.isPinned,
					displayOrder: form.displayOrder,
					authorId: user?._id,
				};
				await createNotice({ variables: { input } });
				await sweetMixinSuccessAlert('Notice created', 1500);
			}
			closeDialog();
			await refetch();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const deleteHandler = async (id: string) => {
		try {
			if (!(await sweetConfirmAlert('Remove this notice?'))) return;
			await removeNotice({ variables: { input: id } });
			await sweetMixinSuccessAlert('Notice removed', 1200);
			await refetch();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const changePage = (_: unknown, p: number) => {
		setInquiry((prev) => ({ ...prev, page: p + 1 }));
	};

	const changeRows = (e: React.ChangeEvent<HTMLInputElement>) => {
		setInquiry((prev) => ({ ...prev, limit: parseInt(e.target.value, 10), page: 1 }));
	};

	const busy = creating || updating || removing;

	const tableHeadNavySx = useMemo(() => ({ ...adminTableHeadCellSx, color: `${ADMIN_NAVY} !important` }), []);

	const chipSx = {
		fontWeight: 600,
		fontSize: 10,
		borderColor: ADMIN_NAVY,
		color: ADMIN_NAVY,
	} as const;

	return (
		<Box
			sx={{
				maxWidth: 1480,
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
				<Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'flex-start' }} justifyContent="space-between" spacing={2}>
					<Box>
						<Typography variant="h4" component="h1" sx={{ ...adminPageTitleSx, mb: 1, color: ADMIN_NAVY }}>
							Notices
						</Typography>
						<Typography variant="body2" sx={{ color: ADMIN_NAVY, maxWidth: 720, opacity: 0.92 }}>
							Filter by <strong>status</strong> and <strong>category</strong>, search by title or content, then <strong>edit</strong> or{' '}
							<strong>remove</strong>. Pinned notices surface first in customer-facing lists when your API orders by <code style={{ fontSize: '0.85em' }}>displayOrder</code> / pin.
						</Typography>
					</Box>
					<Button
						variant="contained"
						startIcon={<AddRoundedIcon sx={{ color: '#fff' }} />}
						onClick={openCreate}
						sx={{ ...navyContainedButtonSx, alignSelf: { xs: 'stretch', sm: 'center' }, flexShrink: 0 }}
					>
						New notice
					</Button>
				</Stack>

				<Stack direction="row" flexWrap="wrap" gap={1}>
					{STATUS_TABS.map((key) => (
						<Button key={key} size="small" variant="contained" onClick={() => applyTab(key)} sx={navyFilterButtonSx(statusTabActive(key))}>
							{key === 'ALL' ? 'All notices' : labelPretty(key)}
						</Button>
					))}
				</Stack>

				<Box sx={{ ...adminShellPaperSx, p: { xs: 2, sm: 2.5 } }}>
					<Stack spacing={2}>
						<Box
							sx={{
								display: 'flex',
								flexDirection: { xs: 'column', sm: 'row' },
								flexWrap: 'wrap',
								alignItems: { xs: 'stretch', sm: 'flex-end' },
								gap: 2,
							}}
						>
							<FormControl
								size="small"
								sx={{
									minWidth: { xs: '100%', sm: 220 },
									maxWidth: { xs: '100%', sm: 280 },
									...navyOutlinedFieldSx,
								}}
							>
								<InputLabel id="notice-cat">Category</InputLabel>
								<Select
									labelId="notice-cat"
									label="Category"
									value={categorySelectValue}
									error={false}
									onChange={(e) => {
										const v = e.target.value as string;
										setInquiry((prev) => {
											const search = { ...prev.search };
											if (v === 'ALL') delete search.noticeCategory;
											else search.noticeCategory = v as NoticeCategory;
											return { ...prev, page: 1, search };
										});
									}}
								>
									<MenuItem value="ALL">All categories</MenuItem>
									{Object.values(NoticeCategory).map((c) => (
										<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
											{c}
										</MenuItem>
									))}
								</Select>
							</FormControl>

							<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'flex-end' }} sx={{ flex: 1, minWidth: 0 }}>
								<TextField
									size="small"
									label="Search"
									placeholder="Title or content…"
									value={searchText}
									onChange={(e) => setSearchText(e.target.value)}
									onKeyDown={(e) => e.key === 'Enter' && applySearch()}
									sx={{ ...navyOutlinedFieldSx, flex: 1, minWidth: { sm: 200 } }}
								/>
								<Button
									variant="contained"
									startIcon={<SearchIcon sx={{ color: '#fff' }} />}
									onClick={applySearch}
									sx={navyContainedButtonSx}
								>
									Apply search
								</Button>
							</Stack>
						</Box>
						{queryError ?
							<Typography variant="caption" sx={{ color: 'error.main' }}>
								Request failed: {queryError.message}
							</Typography>
						:	null}
					</Stack>
				</Box>

				<Box sx={adminShellPaperSx}>
					{loading && notices.length === 0 ?
						<Stack alignItems="center" py={8}>
							<CircularProgress sx={{ color: ADMIN_NAVY }} />
						</Stack>
					:	<>
							<TableContainer>
								<Table size="small" sx={{ minWidth: 960 }}>
									<TableHead>
										<TableRow sx={{ bgcolor: 'rgba(30, 58, 95, 0.06)' }}>
											<TableCell sx={tableHeadNavySx}>Title</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Category
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Status
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Pinned
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="right">
												Order
											</TableCell>
											<TableCell sx={tableHeadNavySx}>Updated</TableCell>
											<TableCell sx={{ ...tableHeadNavySx, textAlign: 'right', minWidth: 140, whiteSpace: 'nowrap' }}>Actions</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{notices.length === 0 ?
											<TableRow>
												<TableCell colSpan={7} align="center" sx={{ py: 6, color: ADMIN_NAVY }}>
													{queryError ? 'Could not load notices.' : 'No notices found.'}
												</TableCell>
											</TableRow>
										:	notices.map((n: Notice, i: number) => {
												const stripe = i % 2 === 1 ? 'rgba(248, 250, 252, 0.95)' : '#fff';
												return (
													<TableRow
														key={n._id}
														sx={{
															bgcolor: stripe,
															'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.04)' },
															'&:last-child td': { borderBottom: 0 },
														}}
													>
														<TableCell sx={{ fontWeight: 700, maxWidth: 320 }}>
															<Tooltip title={n.noticeTitle ?? ''}>
																<Typography sx={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
																	{n.noticeTitle}
																</Typography>
															</Tooltip>
														</TableCell>
														<TableCell align="center">
															<Chip label={n.noticeCategory ?? '—'} size="small" variant="outlined" sx={chipSx} />
														</TableCell>
														<TableCell align="center">
															<Chip
																label={labelPretty(n.noticeStatus ?? '')}
																size="small"
																sx={{ ...chipSx, bgcolor: 'rgba(30,58,95,0.08)', border: 'none' }}
															/>
														</TableCell>
														<TableCell align="center">{n.isPinned ? 'Yes' : '—'}</TableCell>
														<TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
															{n.displayOrder ?? 0}
														</TableCell>
														<TableCell sx={{ fontSize: 13, opacity: 0.9 }}>
															{n.updatedAt ? new Date(n.updatedAt).toLocaleString() : '—'}
														</TableCell>
														<TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
															<Button
																size="small"
																variant="contained"
																startIcon={<EditRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />}
																onClick={() => openEdit(n._id)}
																sx={{ ...navyContainedButtonSx, minWidth: 0, px: 1.25, py: 0.5, fontSize: 12, mr: 0.5 }}
															>
																Edit
															</Button>
															<Button
																size="small"
																variant="outlined"
																color="error"
																startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
																onClick={() => deleteHandler(n._id)}
																disabled={removing}
																sx={{ minWidth: 0, px: 1, py: 0.5, fontSize: 12, textTransform: 'none', fontWeight: 700 }}
															>
																Delete
															</Button>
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
				maxWidth="md"
				scroll="paper"
				PaperProps={{ sx: { borderRadius: 2, color: ADMIN_NAVY } }}
			>
				<DialogTitle sx={{ fontWeight: 800, color: ADMIN_NAVY }}>{editingId ? 'Edit notice' : 'Create notice'}</DialogTitle>
				<DialogContent dividers sx={{ pt: 1 }}>
					<form
						id="admin-notice-form"
						onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
							e.preventDefault();
							void saveHandler();
						}}
					>
					{editingId && detailLoading ?
						<Stack alignItems="center" py={5}>
							<CircularProgress size={36} sx={{ color: ADMIN_NAVY }} />
							<Typography variant="body2" sx={{ mt: 2, color: ADMIN_NAVY, opacity: 0.85 }}>
								Loading notice…
							</Typography>
						</Stack>
					:	<Stack spacing={2.75} sx={{ pt: 0.5 }}>
							<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.8, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
								Classification
							</Typography>
							<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
								<FormControl fullWidth size="small" required sx={navyOutlinedFieldSx}>
									<InputLabel id="notice-dialog-category">Category</InputLabel>
									<Select
										labelId="notice-dialog-category"
										label="Category"
										value={form.noticeCategory}
										error={false}
										MenuProps={{ disablePortal: false, PaperProps: { sx: { maxHeight: 320 } } }}
										onChange={(e) => setForm((f) => ({ ...f, noticeCategory: e.target.value as NoticeCategory }))}
									>
										{Object.values(NoticeCategory).map((c) => (
											<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
												{c}
											</MenuItem>
										))}
									</Select>
								</FormControl>
								<FormControl fullWidth size="small" required sx={navyOutlinedFieldSx}>
									<InputLabel id="notice-dialog-status">Status</InputLabel>
									<Select
										labelId="notice-dialog-status"
										label="Status"
										value={form.noticeStatus ?? NoticeStatus.ACTIVE}
										error={false}
										MenuProps={{ disablePortal: false, PaperProps: { sx: { maxHeight: 320 } } }}
										onChange={(e) => setForm((f) => ({ ...f, noticeStatus: e.target.value as NoticeStatus }))}
									>
										{Object.values(NoticeStatus).map((s) => (
											<MenuItem key={s} value={s} sx={{ color: ADMIN_NAVY }}>
												{s}
											</MenuItem>
										))}
									</Select>
								</FormControl>
							</Stack>

							<Divider sx={{ borderColor: ADMIN_BORDER }} />
							<Box
								sx={{
									p: 2,
									borderRadius: 1,
									border: `1px solid ${ADMIN_BORDER}`,
									bgcolor: 'rgba(30, 58, 95, 0.03)',
								}}
							>
								<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.8, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
									Notice text
								</Typography>
								<Typography variant="body2" sx={{ color: ADMIN_NAVY, opacity: 0.75, mb: 2 }}>
									Title and body must match server rules: title {NOTICE_TITLE_MIN}–{NOTICE_TITLE_MAX} characters, content {NOTICE_CONTENT_MIN}–{NOTICE_CONTENT_MAX.toLocaleString()}.
								</Typography>
								<Stack spacing={2.25}>
									<Box>
										<Typography component="label" htmlFor="admin-notice-title" sx={noticeDialogFieldLabelSx}>
											Title <Box component="span" sx={{ color: 'error.main' }}>*</Box>
										</Typography>
										<TextField
											id="admin-notice-title"
											fullWidth
											size="small"
											placeholder={`${NOTICE_TITLE_MIN}–${NOTICE_TITLE_MAX} characters · headline for lists and detail`}
											value={form.noticeTitle}
											error={!!formErrors.title}
											helperText={
												formErrors.title ??
												`${form.noticeTitle.length}/${NOTICE_TITLE_MAX} · min ${NOTICE_TITLE_MIN}, max ${NOTICE_TITLE_MAX} (server)`
											}
											FormHelperTextProps={{ sx: { color: formErrors.title ? 'error.main' : 'text.secondary' } }}
											onChange={(e) => {
												const v = e.target.value.slice(0, NOTICE_TITLE_MAX);
												setForm((f) => ({ ...f, noticeTitle: v }));
												setFormErrors((er) => ({ ...er, title: undefined }));
											}}
											inputProps={{ maxLength: NOTICE_TITLE_MAX, 'aria-required': true }}
											sx={navyOutlinedFieldSx}
										/>
									</Box>
									<Box>
										<Typography component="label" htmlFor="admin-notice-content" sx={noticeDialogFieldLabelSx}>
											Content <Box component="span" sx={{ color: 'error.main' }}>*</Box>
										</Typography>
										<TextField
											id="admin-notice-content"
											fullWidth
											multiline
											rows={editingId ? NOTICE_CONTENT_TEXTAREA_ROWS_EDIT : NOTICE_CONTENT_TEXTAREA_ROWS_CREATE}
											InputProps={{ inputComponent: 'textarea' }}
											placeholder="Full notice body — line breaks are preserved. Customers read this on the notice page."
											value={form.noticeContent}
											error={!!formErrors.content}
											helperText={
												formErrors.content ??
												`${form.noticeContent.length.toLocaleString()}/${NOTICE_CONTENT_MAX.toLocaleString()} · min ${NOTICE_CONTENT_MIN}, max ${NOTICE_CONTENT_MAX.toLocaleString()} (server)`
											}
											FormHelperTextProps={{ sx: { color: formErrors.content ? 'error.main' : 'text.secondary' } }}
											onChange={(e) => {
												const v = e.target.value.slice(0, NOTICE_CONTENT_MAX);
												setForm((f) => ({ ...f, noticeContent: v }));
												setFormErrors((er) => ({ ...er, content: undefined }));
											}}
											inputProps={{ maxLength: NOTICE_CONTENT_MAX, 'aria-required': true }}
											sx={{
												...navyOutlinedFieldSx,
												'& .MuiOutlinedInput-root': {
													alignItems: 'flex-start',
													py: 0.75,
													overflow: 'hidden',
												},
												'& .MuiInputBase-inputMultiline, & textarea': {
													overflowY: 'auto',
													overflowX: 'hidden',
													resize: 'none',
													/* Taller cap when editing so existing copy is easier to scan */
													maxHeight: editingId ? 'min(72vh, 820px)' : 'min(52vh, 520px)',
													py: 1.25,
													px: 1,
													boxSizing: 'border-box',
													lineHeight: 1.55,
													fontSize: editingId ? '0.9375rem' : '0.875rem',
													fontFamily: 'inherit',
												},
											}}
										/>
									</Box>
								</Stack>
							</Box>

							<Divider sx={{ borderColor: ADMIN_BORDER }} />
							<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.8, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
								Visibility & ordering
							</Typography>
							<Stack
								direction={{ xs: 'column', sm: 'row' }}
								spacing={2.5}
								alignItems={{ xs: 'stretch', sm: 'center' }}
								sx={{
									p: 2,
									borderRadius: 1,
									border: `1px solid ${ADMIN_BORDER}`,
									bgcolor: 'rgba(30, 58, 95, 0.03)',
								}}
							>
								<FormControlLabel
									sx={{ m: 0, alignItems: 'center' }}
									control={
										<Switch
											checked={!!form.isPinned}
											onChange={(e) => setForm((f) => ({ ...f, isPinned: e.target.checked }))}
											inputProps={{ 'aria-label': 'Pin notice to top when your API supports it' }}
											sx={{
												'& .MuiSwitch-switchBase.Mui-checked': { color: ADMIN_NAVY },
												'& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: `${ADMIN_NAVY} !important` },
											}}
										/>
									}
									label={
										<Box>
											<Typography sx={{ color: ADMIN_NAVY, fontWeight: 600 }}>Pinned</Typography>
											<Typography variant="caption" sx={{ color: ADMIN_NAVY, opacity: 0.75, display: 'block' }}>
												Highlight in lists when the backend sorts pinned items first.
											</Typography>
										</Box>
									}
								/>
								<TextField
									type="number"
									label="Display order"
									size="small"
									value={Number.isFinite(form.displayOrder) ? form.displayOrder : 0}
									onChange={(e) => {
										const raw = e.target.value;
										const n = raw === '' ? 0 : Math.max(0, Math.min(99999, parseInt(raw, 10) || 0));
										setForm((f) => ({ ...f, displayOrder: n }));
									}}
									inputProps={{ min: 0, max: 99999, step: 1 }}
									helperText="0 = default. Lower values often sort first."
									FormHelperTextProps={{ sx: { color: 'text.secondary' } }}
									InputLabelProps={{ shrink: true }}
									sx={{ width: { xs: '100%', sm: 200 }, ...navyOutlinedFieldSx }}
								/>
							</Stack>
						</Stack>
					}
					</form>
				</DialogContent>
				<DialogActions sx={{ px: 3, py: 2, flexShrink: 0 }}>
					<Button type="button" onClick={closeDialog} sx={{ textTransform: 'none', color: 'text.secondary' }}>
						Cancel
					</Button>
					<Button
						type="submit"
						form="admin-notice-form"
						variant="contained"
						disabled={busy || (!!editingId && detailLoading)}
						sx={navyContainedButtonSx}
					>
						{editingId ? 'Save changes' : 'Create'}
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default AdminNoticesContent;

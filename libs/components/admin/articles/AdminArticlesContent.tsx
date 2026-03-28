import React, { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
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
	InputLabel,
	MenuItem,
	Select,
	Stack,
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
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useMutation, useQuery } from '@apollo/client';
import { GET_ALL_BOARD_ARTICLES_BY_ADMIN } from '../../../../apollo/admin/query';
import { REMOVE_BOARD_ARTICLE_BY_ADMIN, UPDATE_BOARD_ARTICLE_BY_ADMIN } from '../../../../apollo/admin/mutation';
import { AllBoardArticlesInquiry } from '../../../types/board-article/board-article.input';
import { BoardArticleUpdate } from '../../../types/board-article/board-article.update';
import { BoardArticle } from '../../../types/board-article/board-article';
import { ArticleGroup, BoardArticleCategory, BoardArticleStatus } from '../../../enums/board-article.enum';
import type { Direction } from '../../../enums/common.enum';
import { getMemberImageUrl, NEXT_PUBLIC_API_URL } from '../../../config';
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

const defaultInquiry: AllBoardArticlesInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: 'DESC' as unknown as Direction,
	search: {},
};

const STATUS_TABS: Array<'ALL' | BoardArticleStatus> = ['ALL', BoardArticleStatus.ACTIVE, BoardArticleStatus.DELETE];

function truncateId(id: string) {
	if (id.length <= 14) return id;
	return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

function articleCoverUrl(path: string | undefined | null): string {
	if (!path) return '';
	if (/^https?:\/\//i.test(path)) return path;
	const base = (NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
	const p = String(path).replace(/^\//, '');
	return base ? `${base}/${p}` : p;
}

function articlePublicPath(a: BoardArticle) {
	const q = new URLSearchParams({
		articleCategory: a.articleCategory,
		id: a._id,
	});
	return `/community/detail?${q.toString()}`;
}

/** Absolute URL so View opens reliably in a new tab */
function openArticlePublic(a: BoardArticle) {
	const path = articlePublicPath(a);
	const url = typeof window !== 'undefined' ? `${window.location.origin}${path}` : path;
	window.open(url, '_blank', 'noopener,noreferrer');
}

type ArticleEditForm = {
	_id: string;
	articleStatus: BoardArticleStatus;
	articleTitle: string;
};

function articleToForm(a: BoardArticle): ArticleEditForm {
	return {
		_id: a._id,
		articleStatus: a.articleStatus,
		articleTitle: a.articleTitle ?? '',
	};
}

function formToUpdate(f: ArticleEditForm): BoardArticleUpdate {
	return {
		_id: f._id,
		articleStatus: f.articleStatus,
		articleTitle: f.articleTitle.trim(),
	};
}

const AdminArticlesContent = () => {
	const [inquiry, setInquiry] = useState<AllBoardArticlesInquiry>(defaultInquiry);
	const [statusTab, setStatusTab] = useState<'ALL' | BoardArticleStatus>('ALL');
	const [categoryFilter, setCategoryFilter] = useState<'ALL' | BoardArticleCategory>('ALL');
	const [groupFilter, setGroupFilter] = useState<'ALL' | ArticleGroup>('ALL');

	const [dialogOpen, setDialogOpen] = useState(false);
	const [selected, setSelected] = useState<BoardArticle | null>(null);
	const [form, setForm] = useState<ArticleEditForm | null>(null);

	const { data, loading, error: queryError, refetch } = useQuery(GET_ALL_BOARD_ARTICLES_BY_ADMIN, {
		fetchPolicy: 'cache-and-network',
		variables: { input: inquiry },
		notifyOnNetworkStatusChange: true,
	});

	const [updateBoardArticleByAdmin, { loading: saving }] = useMutation(UPDATE_BOARD_ARTICLE_BY_ADMIN);
	const [removeBoardArticleByAdmin, { loading: removing }] = useMutation(REMOVE_BOARD_ARTICLE_BY_ADMIN);

	const articles: BoardArticle[] = data?.getAllBoardArticlesByAdmin?.list ?? [];
	const total = data?.getAllBoardArticlesByAdmin?.metaCounter?.[0]?.total ?? 0;

	const applyStatusTab = useCallback((next: 'ALL' | BoardArticleStatus) => {
		setStatusTab(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.articleStatus;
			else search.articleStatus = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const applyCategoryFilter = useCallback((next: 'ALL' | BoardArticleCategory) => {
		setCategoryFilter(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.articleCategory;
			else search.articleCategory = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const applyGroupFilter = useCallback((next: 'ALL' | ArticleGroup) => {
		setGroupFilter(next);
		setInquiry((prev) => {
			const search = { ...prev.search };
			if (next === 'ALL') delete search.articleGroup;
			else search.articleGroup = next;
			return { ...prev, page: 1, search };
		});
	}, []);

	const openEdit = (a: BoardArticle) => {
		setSelected(a);
		setForm(articleToForm(a));
		setDialogOpen(true);
	};

	const closeDialog = () => {
		setDialogOpen(false);
		setSelected(null);
		setForm(null);
	};

	const saveArticle = async () => {
		if (!form) return;
		if (!form.articleTitle.trim()) {
			await sweetErrorHandling(new Error('Title is required.'));
			return;
		}
		try {
			await updateBoardArticleByAdmin({ variables: { input: formToUpdate(form) } });
			await sweetMixinSuccessAlert('Article updated', 1400);
			closeDialog();
			await refetch();
		} catch (e) {
			await sweetErrorHandling(e);
		}
	};

	const requestRemoveArticle = () => {
		if (!form) return;
		const articleId = form._id;
		closeDialog();
		window.setTimeout(async () => {
			if (!(await sweetConfirmAlert('Remove this article?'))) return;
			try {
				await removeBoardArticleByAdmin({ variables: { input: articleId } });
				await sweetMixinSuccessAlert('Article removed', 1200);
				await refetch();
			} catch (e) {
				await sweetErrorHandling(e);
			}
		}, 320);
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

	const tableHeadNavySx = useMemo(() => ({ ...adminTableHeadCellSx, color: `${ADMIN_NAVY} !important` }), []);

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
				<Box>
					<Typography variant="h4" component="h1" sx={{ ...adminPageTitleSx, mb: 1, color: ADMIN_NAVY }}>
						Articles
					</Typography>
					<Typography variant="body2" sx={{ color: ADMIN_NAVY, maxWidth: 720, opacity: 0.92 }}>
						Adjust <strong>status</strong> and <strong>title</strong> from <strong>Manage</strong>. Body, cover image, and tags stay on the author side. Active
						posts open with <strong>View</strong>.
					</Typography>
				</Box>

				<Stack direction="row" flexWrap="wrap" gap={1}>
					{STATUS_TABS.map((key) => (
						<Button key={key} size="small" variant="contained" onClick={() => applyStatusTab(key)} sx={navyFilterButtonSx(statusTab === key)}>
							{key === 'ALL' ? 'All statuses' : key}
						</Button>
					))}
				</Stack>

				<Box sx={{ ...adminShellPaperSx, p: { xs: 2, sm: 2.5 } }}>
					<Box
						sx={{
							display: 'flex',
							flexDirection: { xs: 'column', sm: 'row' },
							flexWrap: 'wrap',
							alignItems: { xs: 'stretch', sm: 'flex-start' },
							gap: { xs: 2.5, sm: 3 },
						}}
					>
						<FormControl
							size="small"
							sx={{
								minWidth: { xs: '100%', sm: 220 },
								maxWidth: { xs: '100%', sm: 280 },
								flex: { sm: '0 0 auto' },
								...navyOutlinedFieldSx,
							}}
						>
							<InputLabel id="admin-art-cat">Category</InputLabel>
							<Select
								labelId="admin-art-cat"
								label="Category"
								value={categoryFilter}
								error={false}
								onChange={(e) => applyCategoryFilter(e.target.value as 'ALL' | BoardArticleCategory)}
							>
								<MenuItem value="ALL">All categories</MenuItem>
								{Object.values(BoardArticleCategory).map((c) => (
									<MenuItem key={c} value={c} sx={{ color: ADMIN_NAVY }}>
										{c}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						<FormControl
							size="small"
							sx={{
								minWidth: { xs: '100%', sm: 220 },
								maxWidth: { xs: '100%', sm: 280 },
								flex: { sm: '0 0 auto' },
								...navyOutlinedFieldSx,
							}}
						>
							<InputLabel id="admin-art-grp">Group</InputLabel>
							<Select
								labelId="admin-art-grp"
								label="Group"
								value={groupFilter}
								error={false}
								onChange={(e) => applyGroupFilter(e.target.value as 'ALL' | ArticleGroup)}
							>
								<MenuItem value="ALL">All groups</MenuItem>
								{Object.values(ArticleGroup).map((g) => (
									<MenuItem key={g} value={g} sx={{ color: ADMIN_NAVY }}>
										{g}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						{queryError ?
							<Box sx={{ flex: '1 1 100%', width: '100%' }}>
								<Typography variant="caption" sx={{ color: 'error.main' }}>
									Request failed: {queryError.message}
								</Typography>
							</Box>
						:	null}
					</Box>
				</Box>

				<Box sx={adminShellPaperSx}>
					{loading && articles.length === 0 ?
						<Stack alignItems="center" py={8}>
							<CircularProgress sx={{ color: ADMIN_NAVY }} />
						</Stack>
					:	<>
							<TableContainer>
								<Table size="small" sx={{ minWidth: 960 }}>
									<TableHead>
										<TableRow sx={{ bgcolor: 'rgba(30, 58, 95, 0.06)' }}>
											<TableCell sx={tableHeadNavySx}>Article</TableCell>
											<TableCell sx={tableHeadNavySx}>ID</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Category
											</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Group
											</TableCell>
											<TableCell sx={tableHeadNavySx}>Author</TableCell>
											<TableCell sx={tableHeadNavySx}>Posted</TableCell>
											<TableCell sx={tableHeadNavySx} align="center">
												Status
											</TableCell>
											<TableCell sx={{ ...tableHeadNavySx, textAlign: 'right', minWidth: 200, whiteSpace: 'nowrap' }}>
												Actions
											</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{articles.length === 0 ?
											<TableRow>
												<TableCell colSpan={8} align="center" sx={{ py: 6, color: ADMIN_NAVY }}>
													{queryError ? 'Could not load articles.' : 'No articles found.'}
												</TableCell>
											</TableRow>
										:	articles.map((a, i) => {
												const cover = articleCoverUrl(a.articleImage);
												const stripe = i % 2 === 1 ? 'rgba(248, 250, 252, 0.95)' : '#fff';
												const nick = a.memberData?.memberNick ?? '—';
												const canView = a.articleStatus === BoardArticleStatus.ACTIVE;
												const img = getMemberImageUrl(a.memberData?.memberImage);
												return (
													<TableRow
														key={a._id}
														sx={{
															bgcolor: stripe,
															'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.04)' },
															'&:last-child td': { borderBottom: 0 },
														}}
													>
														<TableCell sx={{ maxWidth: 300 }}>
															<Stack direction="row" alignItems="center" spacing={1.5}>
																<Avatar
																	variant="rounded"
																	src={cover || undefined}
																	alt=""
																	sx={{ width: 44, height: 44, border: `1px solid ${ADMIN_BORDER}`, bgcolor: '#f1f5f9' }}
																/>
																<Box sx={{ minWidth: 0 }}>
																	{canView ?
																		<Link href={articlePublicPath(a)} style={{ textDecoration: 'none' }}>
																			<Typography variant="body2" sx={{ fontWeight: 700, color: ADMIN_NAVY }} noWrap title={a.articleTitle}>
																				{a.articleTitle}
																			</Typography>
																		</Link>
																	:	<Typography variant="body2" sx={{ fontWeight: 700, color: ADMIN_NAVY }} noWrap title={a.articleTitle}>
																			{a.articleTitle}
																		</Typography>
																	}
																</Box>
															</Stack>
														</TableCell>
														<TableCell>
															<Tooltip title={a._id}>
																<Typography variant="body2" sx={{ fontFamily: 'ui-monospace, monospace', fontSize: 12, opacity: 0.85 }}>
																	{truncateId(a._id)}
																</Typography>
															</Tooltip>
														</TableCell>
														<TableCell align="center">
															<Chip label={a.articleCategory} size="small" sx={{ fontWeight: 600, fontSize: 10, bgcolor: 'rgba(30,58,95,0.1)', color: ADMIN_NAVY }} />
														</TableCell>
														<TableCell align="center">{a.articleGroup}</TableCell>
														<TableCell>
															<Stack direction="row" alignItems="center" spacing={1}>
																<Avatar src={img} alt="" sx={{ width: 32, height: 32, border: `1px solid ${ADMIN_BORDER}` }} />
																<Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
																	{nick}
																</Typography>
															</Stack>
														</TableCell>
														<TableCell>
															<Typography variant="caption" sx={{ opacity: 0.85 }}>
																{a.createdAt ? new Date(a.createdAt).toLocaleString() : '—'}
															</Typography>
														</TableCell>
														<TableCell align="center">
															<Chip
																label={a.articleStatus}
																size="small"
																variant="outlined"
																sx={{ fontWeight: 600, fontSize: 10, borderColor: ADMIN_NAVY, color: ADMIN_NAVY }}
															/>
														</TableCell>
														<TableCell align="right" sx={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
															<Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center" flexWrap="nowrap">
																<Button
																	size="small"
																	variant="contained"
																	startIcon={<EditRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />}
																	onClick={() => openEdit(a)}
																	sx={{ ...navyContainedButtonSx, minWidth: 0, px: 1.25, py: 0.5, fontSize: 12 }}
																>
																	Manage
																</Button>
																{canView ?
																	<Button
																		size="small"
																		variant="contained"
																		endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14, color: '#fff' }} />}
																		onClick={() => openArticlePublic(a)}
																		sx={{ ...navyFilterButtonSx(false), minWidth: 0, px: 1, py: 0.5, fontSize: 12 }}
																	>
																		View
																	</Button>
																:	null}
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
				PaperProps={{
					sx: {
						borderRadius: 2,
						color: ADMIN_NAVY,
						maxHeight: 'min(90vh, 900px)',
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden',
					},
				}}
			>
				<DialogTitle sx={{ fontWeight: 800, color: ADMIN_NAVY, flexShrink: 0 }}>Edit article</DialogTitle>
				{form && selected ?
					<>
						<DialogContent
							dividers
							sx={{
								pt: 1,
								flex: '1 1 auto',
								overflowY: 'auto',
								overflowX: 'hidden',
								minWidth: 0,
								minHeight: 0,
							}}
						>
							<Typography variant="caption" sx={{ display: 'block', mb: 2, opacity: 0.85, wordBreak: 'break-all' }}>
								{selected._id}
							</Typography>
							<Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
								<Chip size="small" label={`Category: ${selected.articleCategory}`} sx={{ color: ADMIN_NAVY, borderColor: ADMIN_NAVY }} variant="outlined" />
								<Chip size="small" label={`Group: ${selected.articleGroup}`} sx={{ color: ADMIN_NAVY, borderColor: ADMIN_NAVY }} variant="outlined" />
							</Stack>
							<Stack spacing={2}>
								<FormControl fullWidth size="small" sx={navyOutlinedFieldSx}>
									<InputLabel>Status</InputLabel>
									<Select
										label="Status"
										value={form.articleStatus}
										error={false}
										onChange={(e) => setForm((f) => (f ? { ...f, articleStatus: e.target.value as BoardArticleStatus } : f))}
									>
										{Object.values(BoardArticleStatus).map((s) => (
											<MenuItem key={s} value={s} sx={{ color: ADMIN_NAVY }}>
												{s}
											</MenuItem>
										))}
									</Select>
								</FormControl>
								<TextField
									fullWidth
									size="small"
									label="Title"
									value={form.articleTitle}
									onChange={(e) => setForm((f) => (f ? { ...f, articleTitle: e.target.value } : f))}
									error={false}
									sx={navyOutlinedFieldSx}
								/>
							</Stack>
						</DialogContent>
						<Divider sx={{ borderColor: ADMIN_BORDER }} />
						<DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1, flexShrink: 0, bgcolor: '#fff' }}>
							<Button
								variant="outlined"
								color="error"
								startIcon={<DeleteOutlineIcon />}
								onClick={requestRemoveArticle}
								disabled={removing || saving}
								sx={{ textTransform: 'none', fontWeight: 700, mr: 'auto' }}
							>
								Remove article
							</Button>
							<Button variant="contained" onClick={closeDialog} sx={navyFilterButtonSx(false)}>
								Cancel
							</Button>
							<Button variant="contained" onClick={saveArticle} disabled={saving} sx={navyContainedButtonSx}>
								{saving ? 'Saving…' : 'Save changes'}
							</Button>
						</DialogActions>
					</>
				:	null}
			</Dialog>
		</Box>
	);
};

export default AdminArticlesContent;

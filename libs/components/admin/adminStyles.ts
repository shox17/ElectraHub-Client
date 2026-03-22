/** Shared ElectraHub admin UI tokens (matches mypage / checkout navy). */
export const ADMIN_NAVY = '#1e3a5f';
export const ADMIN_NAVY_HOVER = '#16324d';
export const ADMIN_BORDER = 'rgba(30, 58, 95, 0.12)';
export const ADMIN_MUTED = '#64748b';

export const adminPageTitleSx = {
	fontWeight: 800,
	color: '#0f172a',
	letterSpacing: '-0.02em',
	fontSize: { xs: 24, sm: 28 },
	mb: 3,
} as const;

export const adminShellPaperSx = {
	borderRadius: 2,
	border: `1px solid ${ADMIN_BORDER}`,
	boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
	overflow: 'hidden',
	bgcolor: '#fff',
} as const;

export const adminTableHeadCellSx = {
	fontWeight: 700,
	fontSize: 11,
	letterSpacing: '0.06em',
	color: ADMIN_MUTED,
	textTransform: 'uppercase' as const,
	borderBottom: `1px solid ${ADMIN_BORDER}`,
	py: 1.5,
};

export const adminPrimaryButtonSx = {
	bgcolor: ADMIN_NAVY,
	textTransform: 'none' as const,
	fontWeight: 700,
	'&:hover': { bgcolor: ADMIN_NAVY_HOVER },
	boxShadow: 'none',
};

export const adminOutlinedButtonSx = {
	textTransform: 'none' as const,
	fontWeight: 600,
	borderColor: ADMIN_NAVY,
	color: ADMIN_NAVY,
	'&:hover': { borderColor: ADMIN_NAVY_HOVER, bgcolor: 'rgba(30, 58, 95, 0.06)' },
};

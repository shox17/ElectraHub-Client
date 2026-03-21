import React, { useCallback, useEffect, useState } from 'react';
import { Fab, Zoom } from '@mui/material';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';

/** Show button after scrolling this many px */
const SCROLL_THRESHOLD = 320;

/**
 * Fixed bottom-right control; smooth-scrolls the window to top.
 * Matches ElectraHub premium header (navy + white).
 */
const ScrollToTopButton: React.FC = () => {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const onScroll = () => {
			setVisible(typeof window !== 'undefined' && window.scrollY > SCROLL_THRESHOLD);
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	const scrollToTop = useCallback(() => {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}, []);

	return (
		<Zoom in={visible} unmountOnExit>
			<Fab
				size="medium"
				aria-label="Back to top"
				onClick={scrollToTop}
				sx={{
					position: 'fixed',
					right: { xs: 16, sm: 24 },
					bottom: { xs: 20, sm: 24 },
					zIndex: 1250,
					bgcolor: NAVY,
					color: '#fff',
					width: 48,
					height: 48,
					minHeight: 48,
					borderRadius: '12px',
					boxShadow: '0 8px 28px rgba(15, 23, 42, 0.22)',
					border: '1px solid rgba(255, 255, 255, 0.12)',
					'&:hover': {
						bgcolor: NAVY_HOVER,
						boxShadow: '0 12px 32px rgba(15, 23, 42, 0.28)',
					},
				}}
			>
				<KeyboardArrowUpRoundedIcon sx={{ fontSize: 28 }} />
			</Fab>
		</Zoom>
	);
};

export default ScrollToTopButton;

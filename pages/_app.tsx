import type { AppProps } from 'next/app';
import { ThemeProvider, createTheme, Theme, ThemeOptions } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import React, { useEffect, useMemo } from 'react';
import { ApolloProvider } from '@apollo/client';
import { useApollo } from '../apollo/client';
import { appWithTranslation } from 'next-i18next';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';
import { light } from '../scss/MaterialTheme';

const IMAGE_PLACEHOLDER = '/img/placeholder/no-image.svg';
const AVATAR_PLACEHOLDER = '/img/profile/defaultUser.svg';

/** Swap broken API-uploaded images (missing files under /uploads/) for a local placeholder. */
const useUploadImageFallback = () => {
	useEffect(() => {
		const onError = (event: Event) => {
			const img = event.target;
			if (!(img instanceof HTMLImageElement) || img.dataset.fallbackApplied) return;
			if (!img.src.includes('/uploads/')) return;
			img.dataset.fallbackApplied = 'true';
			img.removeAttribute('srcset');
			img.src = img.src.includes('/uploads/members/') ? AVATAR_PLACEHOLDER : IMAGE_PLACEHOLDER;
		};
		// Image errors don't bubble, so listen in the capture phase.
		document.addEventListener('error', onError, true);
		// Images that already failed before this effect ran.
		document.querySelectorAll<HTMLImageElement>('img[src*="/uploads/"]').forEach((img) => {
			if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
		});
		return () => document.removeEventListener('error', onError, true);
	}, []);
};

const App = ({ Component, pageProps }: AppProps) => {
	const theme = useMemo<Theme>(() => createTheme(light as ThemeOptions), []);
	const client = useApollo(pageProps.initialApolloState);
	useUploadImageFallback();

	return (
		<ApolloProvider client={client}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<Component {...pageProps} />
			</ThemeProvider>
		</ApolloProvider>
	);
};

export default appWithTranslation(App);
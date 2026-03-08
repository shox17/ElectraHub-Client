import type { AppProps } from 'next/app';
import { ThemeProvider, createTheme, Theme, ThemeOptions } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import React, { useMemo, useState, useCallback, createContext, useContext } from 'react';
import { ApolloProvider } from '@apollo/client';
import { useApollo } from '../apollo/client';
import { appWithTranslation } from 'next-i18next';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';
import { light, dark } from '../scss/MaterialTheme';

const THEME_STORAGE_KEY = 'electrahub-theme-mode';

type ThemeMode = 'light' | 'dark';

function getInitialMode(): ThemeMode {
	if (typeof window === 'undefined') return 'light';
	const stored = localStorage.getItem(THEME_STORAGE_KEY);
	if (stored === 'dark' || stored === 'light') return stored;
	return 'light';
}

type ThemeModeContextValue = { mode: ThemeMode; toggleMode: () => void };
const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

export function useThemeMode(): ThemeModeContextValue {
	const ctx = useContext(ThemeModeContext);
	if (!ctx) throw new Error('useThemeMode must be used within App');
	return ctx;
}

const App = ({ Component, pageProps }: AppProps) => {
	const [mode, setMode] = useState<ThemeMode>(getInitialMode);
	const theme = useMemo<Theme>(
		() => createTheme((mode === 'dark' ? dark : light) as ThemeOptions),
		[mode]
	);
	const toggleMode = useCallback(() => {
		setMode((prev) => {
			const next = prev === 'light' ? 'dark' : 'light';
			if (typeof window !== 'undefined') localStorage.setItem(THEME_STORAGE_KEY, next);
			return next;
		});
	}, []);
	const client = useApollo(pageProps.initialApolloState);

	return (
		<ApolloProvider client={client}>
			<ThemeModeContext.Provider value={{ mode, toggleMode }}>
				<ThemeProvider theme={theme}>
					<CssBaseline />
					<Component {...pageProps} />
				</ThemeProvider>
			</ThemeModeContext.Provider>
		</ApolloProvider>
	);
};

export default appWithTranslation(App);
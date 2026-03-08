import { makeVar } from '@apollo/client';
import { CustomJwtPayload } from '../libs/types/customJwtPayload';

export type ThemeState = { mode: 'light' | 'dark' };
export const themeVar = makeVar<ThemeState>({ mode: 'light' });

export const userVar = makeVar<CustomJwtPayload | null>(null);

export const socketVar = makeVar<WebSocket | null>(null);
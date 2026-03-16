import { useMemo } from 'react';
import { ApolloClient, ApolloLink, InMemoryCache, split, from, NormalizedCacheObject } from '@apollo/client';
import { createUploadLink } from 'apollo-upload-client';
import { WebSocketLink } from '@apollo/client/link/ws';
import { getMainDefinition } from '@apollo/client/utilities';
import { onError } from '@apollo/client/link/error';
import { TokenRefreshLink } from 'apollo-link-token-refresh';
import { getJwtToken, setJwtToken } from '../libs/auth';
import { sweetErrorAlert } from '../libs/sweetAlert';
import { socketVar } from './store';


let apolloClient: ApolloClient<NormalizedCacheObject>;

function getHeaders(): Record<string, string> {
	const headers: Record<string, string> = {};
	const token = getJwtToken();
	if (token) headers['Authorization'] = `Bearer ${token}`;
	return headers;
}

const tokenRefreshLink = new TokenRefreshLink({
	accessTokenField: 'accessToken',

	isTokenValidOrUndefined: () => {
		const token = getJwtToken();
		if (!token) return true;

		try {
			const base64Url = token.split('.')[1];
			const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
			const payload = JSON.parse(atob(base64));

			// Check if it is 10 seconds before the token expires.
			return payload.exp * 1000 > Date.now() + 10000;
		} catch (e) {
			return false;
		}
	},

	fetchAccessToken: () => {
		return fetch(process.env.REACT_APP_API_GRAPHQL_URL as string, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			credentials: 'include',
			body: JSON.stringify({
				query: `mutation { refreshToken }`,
			}),
		});
	},

	handleFetch: async (response: Response) => {
		const result = await response.json();
		const newAccessToken = result?.data?.refreshToken;

		if (newAccessToken) {
			setJwtToken(newAccessToken);
			return newAccessToken;
		}

		throw new Error('No refresh token returned from server');
	},

	handleError: (err) => {
		console.warn('Session expired. Please log in again.', err);
		localStorage.removeItem('accessToken');
		window.location.href = '/login';
	},
});

// Custom WebSocket client: Intercepts Apollo's socket and saves it for the Chat system
class LoggingWebSocket {
	private socket: WebSocket;

	constructor(url: string) {
		const token = getJwtToken();
		const wsUrl = token ? `${url}?token=${token}` : url;

		this.socket = new WebSocket(wsUrl);

		socketVar(this.socket);

		this.socket.onopen = () => {
			console.log('WebSocket connection opened!');
		};

		this.socket.onmessage = (msg) => {
			console.log('WebSocket message received:', msg.data);
		};

		this.socket.onerror = (error) => {
			console.error('WebSocket error:', error);
		};
	}

	send(data: string | ArrayBuffer | SharedArrayBuffer | Blob | ArrayBufferView) {
		this.socket.send(data);
	}

	close() {
		this.socket.close();
	}
}

function createIsomorphicLink() {
	if (typeof window !== 'undefined') {
		const authLink = new ApolloLink((operation, forward) => {
			operation.setContext(({ headers = {} }) => ({
				headers: {
					...headers,
					...getHeaders(),
				},
			}));
			console.warn('requesting.. ', operation);
			return forward(operation);
		});

		const uploadLink = createUploadLink({
			uri: process.env.REACT_APP_API_GRAPHQL_URL,
			credentials: 'include',
		}) as unknown as ApolloLink;

		/* WEBSOCKET SUBSCRIPTION LINK */
		const wsLink = new WebSocketLink({
			uri: process.env.REACT_APP_API_WS ?? 'ws://127.0.0.1:3007',
			options: {
				reconnect: false,
				timeout: 30000,
				connectionParams: () => {
					return { headers: getHeaders() };
				},
			},
			webSocketImpl: LoggingWebSocket,
		});

		const errorLink = onError(({ graphQLErrors, networkError }) => {
			if (graphQLErrors) {
				graphQLErrors.forEach(({ message, locations, path }) => {
					console.log(`[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`);
					if (!message.includes('input')) sweetErrorAlert(message);
				});
			}
			if (networkError) {
				console.log(`[Network error]: ${networkError}`);
				if ('statusCode' in networkError && networkError.statusCode === 401) {
					console.warn('Unauthorized Access - 401');
				}
			}
		});

		const splitLink = split(
			({ query }) => {
				const definition = getMainDefinition(query);
				return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
			},
			wsLink,
			authLink.concat(uploadLink),
		);

		return from([errorLink, tokenRefreshLink, splitLink]);
	}

	return from([]);
}

function createApolloClient() {
	return new ApolloClient({
		ssrMode: typeof window === 'undefined',
		link: createIsomorphicLink(),
		cache: new InMemoryCache(),
		resolvers: {},
	});
}

export function initializeApollo(initialState = null) {
	const _apolloClient = apolloClient ?? createApolloClient();
	if (initialState) _apolloClient.cache.restore(initialState);
	if (typeof window === 'undefined') return _apolloClient;
	if (!apolloClient) apolloClient = _apolloClient;

	return _apolloClient;
}

export function useApollo(initialState: any) {
	return useMemo(() => initializeApollo(initialState), [initialState]);
}
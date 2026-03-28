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

// Server returns { data: { refreshToken: "jwt..." } }; accessTokenField must match that key
const getGraphqlUri = () => process.env.REACT_APP_API_GRAPHQL_URL ?? '';

const tokenRefreshLink = new TokenRefreshLink({
	accessTokenField: 'refreshToken',

	isTokenValidOrUndefined: () => {
		const token = getJwtToken();
		if (!token) return true;

		try {
			const parts = token.split('.');
			if (parts.length !== 3) return false;

			const base64Url = parts[1];
			const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

			// Safely fill empty spaces with padding ('=') so the atob function doesn't throw an error.
			const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
			const payload = JSON.parse(atob(base64 + pad));

			// Check if it is 10 seconds before expiration.
			return payload.exp * 1000 > Date.now() + 10000;
		} catch (e) {
			console.error('Token decoding failed:', e);
			return false;
		}
	},

	fetchAccessToken: () => {
		const uri = getGraphqlUri();
		if (!uri) {
			return Promise.reject(new Error('GraphQL URL not configured; cannot refresh token'));
		}
		return fetch(uri, {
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

		if (newAccessToken && typeof newAccessToken === 'string') {
			setJwtToken(newAccessToken);
			return newAccessToken;
		}

		// GraphQL errors (e.g. refresh token invalid/expired) are in result.errors
		const errMsg = result?.errors?.[0]?.message ?? 'No refresh token returned from server';
		throw new Error(errMsg);
	},

	handleError: (err) => {
		console.warn('Session expired. Please log in again.', err);
		if (typeof window !== 'undefined') {
			localStorage.removeItem('accessToken');
			window.location.href = '/account/join';
		}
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
			uri: process.env.REACT_APP_API_WS ?? 'wss://electrahub.store/graphql',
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

		// Run token refresh first so expired tokens are refreshed before the request is sent
		return from([tokenRefreshLink, errorLink, splitLink]);
	}

	return from([]);
}

function createApolloClient() {
	return new ApolloClient({
		ssrMode: typeof window === 'undefined',
		link: createIsomorphicLink(),
		cache: new InMemoryCache(),
		resolvers: {},
		defaultOptions: {
			watchQuery: {
				fetchPolicy: 'cache-and-network',
				nextFetchPolicy: 'cache-first',
				errorPolicy: 'all',
				notifyOnNetworkStatusChange: true,
			},
			query: {
				fetchPolicy: 'cache-first',
				errorPolicy: 'all',
			},
		},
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
import decodeJWT from 'jwt-decode';
import { initializeApollo } from '../../apollo/client';
import { userVar } from '../../apollo/store';
import { CustomJwtPayload } from '../types/customJwtPayload';
import { sweetMixinErrorAlert } from '../sweetAlert';
import { LOGIN, SIGN_UP } from '../../apollo/user/mutation';
import { GET_MEMBER } from '../../apollo/user/query';
import { MemberAuthType, MemberStatus, MemberType } from '../enums/member.enum';

export function getJwtToken(): string {
	if (typeof window !== 'undefined') {
		return localStorage.getItem('accessToken') ?? '';
	}
	return '';
}

export function setJwtToken(token: string) {
	localStorage.setItem('accessToken', token);
}

export const logIn = async (nick: string, password: string): Promise<void> => {
	try {
		const { jwtToken } = await requestJwtToken({ nick, password });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err) {
		console.warn('login err', err);
		logOut();
	}
};

const requestJwtToken = async ({
	nick,
	password,
}: {
	nick: string;
	password: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: LOGIN,
			variables: { input: { memberNick: nick, memberPassword: password } },
			fetchPolicy: 'network-only',
		});

		console.log('---------- login ----------');
		const { accessToken } = result?.data?.login;

		return { jwtToken: accessToken };
	} catch (err: any) {
		console.log('request token err', err.graphQLErrors);
		const errorMessage = err.graphQLErrors?.[0]?.message;

		switch (errorMessage) {
			case 'Definer: login and password do not match':
				await sweetMixinErrorAlert('Please check your password again');
				break;
			case 'Definer: user has been blocked!':
				await sweetMixinErrorAlert('User has been blocked!');
				break;
			default:
				await sweetMixinErrorAlert(errorMessage || 'Login failed');
				break;
		}
		throw new Error('token error');
	}
};

export const signUp = async (nick: string, password: string, phone: string, type: string): Promise<void> => {
	try {
		const { jwtToken } = await requestSignUpJwtToken({ nick, password, phone, type });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err) {
		console.warn('signup err', err);
		logOut();
	}
};

const requestSignUpJwtToken = async ({
	nick,
	password,
	phone,
	type,
}: {
	nick: string;
	password: string;
	phone: string;
	type: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: SIGN_UP,
			variables: {
				input: { memberNick: nick, memberPassword: password, memberPhone: phone, memberType: type },
			},
			fetchPolicy: 'network-only',
		});

		console.log('---------- signup ----------');
		const { accessToken } = result?.data?.signup;

		return { jwtToken: accessToken };
	} catch (err: any) {
		console.log('request token err', err.graphQLErrors);
		const errorMessage = err.graphQLErrors?.[0]?.message;

		// Error handling suited for signup
		await sweetMixinErrorAlert(errorMessage || 'Signup failed');
		throw new Error('token error');
	}
};

export const updateStorage = ({ jwtToken }: { jwtToken: string }) => {
	setJwtToken(jwtToken);
	window.localStorage.setItem('login', Date.now().toString());
};

export const updateUserInfo = (jwtToken: string) => {
	if (!jwtToken) return false;

	const claims = decodeJWT<CustomJwtPayload>(jwtToken);

	userVar({
		_id: claims._id ?? '',
		memberType: claims.memberType ?? MemberType.USER,
		memberStatus: claims.memberStatus ?? MemberStatus.ACTIVE,
		memberAuthType: claims.memberAuthType,
		memberPhone: claims.memberPhone ?? '',
		memberNick: claims.memberNick ?? '',
		memberFullName: claims.memberFullName ?? '',
		memberImage:
			claims.memberImage === null || claims.memberImage === undefined
				? '/img/profile/defaultUser.svg'
				: `${claims.memberImage}`,
		memberAddress: claims.memberAddress ?? '',
		memberDesc: claims.memberDesc ?? '',
		shopProfile: claims.shopProfile,
		memberProducts: claims.memberProducts ?? 0,
		memberArticles: claims.memberArticles ?? 0,
		memberFollowers: claims.memberFollowers ?? 0,
		memberFollowings: claims.memberFollowings ?? 0,
		memberComments: claims.memberComments ?? 0,
		memberPoints: claims.memberPoints ?? 0,
		memberLikes: claims.memberLikes ?? 0,
		memberViews: claims.memberViews ?? 0,
		memberRank: claims.memberRank ?? 0,
		memberWarnings: claims.memberWarnings ?? 0,
		memberBlocks: claims.memberBlocks ?? 0,
	});

	// Fallback: some JWTs omit latest `memberImage` or `memberPhone` even if the DB has them.
	const shouldFetchMember =
		claims.memberImage === null ||
		claims.memberImage === undefined ||
		claims.memberImage === '' ||
		claims.memberImage === 'default' ||
		claims.memberImage === '/img/profile/defaultUser.svg' ||
		!String(claims.memberPhone ?? '').trim();

	if (shouldFetchMember && claims._id) {
		const apolloClient = initializeApollo();
		void apolloClient
			.query({
				query: GET_MEMBER,
				variables: { input: claims._id },
				fetchPolicy: 'network-only',
			})
			.then((res) => {
				const member = res?.data?.getMember;
				if (!member) return;
				const prev = userVar();
				userVar({
					...prev,
					...(member.memberImage ? { memberImage: member.memberImage } : {}),
					...(!String(prev.memberPhone ?? '').trim() && member.memberPhone
						? { memberPhone: member.memberPhone }
						: {}),
				});
			})
			.catch(() => {
				// If fetch fails, keep the JWT values.
			});
	}
};

export const logOut = () => {
	deleteStorage();
	deleteUserInfo();
	window.location.reload();
};

const deleteStorage = () => {
	localStorage.removeItem('accessToken');
	window.localStorage.setItem('logout', Date.now().toString());
};

const deleteUserInfo = () => {
	userVar({
		_id: '',
		memberType: MemberType.USER,
		memberStatus: MemberStatus.ACTIVE,
		memberAuthType: MemberAuthType.PHONE,
		memberPhone: '',
		memberNick: '',
		memberFullName: '',
		memberImage: '',
		memberAddress: '',
		memberDesc: '',
		shopProfile: undefined,
		memberProducts: 0,
		memberArticles: 0,
		memberFollowers: 0,
		memberFollowings: 0,
		memberComments: 0,
		memberPoints: 0,
		memberLikes: 0,
		memberViews: 0,
		memberRank: 0,
		memberWarnings: 0,
		memberBlocks: 0,
	});
};
import React, { useCallback, useState } from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import {
	Box,
	Button,
	Checkbox,
	FormControlLabel,
	FormGroup,
	IconButton,
	Stack,
} from '@mui/material';
import Close from '@mui/icons-material/Close';
import PersonOutline from '@mui/icons-material/PersonOutline';
import LockOutlined from '@mui/icons-material/LockOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import { useRouter } from 'next/router';
import { logIn, signUp } from '../../libs/auth';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const Join: NextPage = () => {
	const router = useRouter();
	const device = useDeviceDetect();
	const [input, setInput] = useState({ nick: '', password: '', phone: '', type: 'USER' });
	const [loginView, setLoginView] = useState<boolean>(true);

	const handleCloseJoin = useCallback(() => {
		if (typeof window !== 'undefined' && window.history.length > 1) {
			router.back();
		} else {
			router.push('/');
		}
	}, [router]);

	/** HANDLERS **/
	const viewChangeHandler = (state: boolean) => {
		setLoginView(state);
	};

	const checkUserTypeHandler = (e: any) => {
		const checked = e.target.checked;
		if (checked) {
			const value = e.target.name;
			handleInput('type', value);
		} else {
			handleInput('type', 'USER');
		}
	};

	const handleInput = useCallback((name: any, value: any) => {
		setInput((prev) => {
			return { ...prev, [name]: value };
		});
	}, []);

	const doLogin = useCallback(async () => {
		console.warn(input);
		try {
			await logIn(input.nick, input.password);
			await router.push(`${router.query.referrer ?? '/'}`);
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
	}, [input]);

	const doSignUp = useCallback(async () => {
		console.warn(input);
		try {
			await signUp(input.nick, input.password, input.phone, input.type);
			await router.push(`${router.query.referrer ?? '/'}`);
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
	}, [input]);

	console.log('+input: ', input);

	if (device === 'mobile') {
		return <div>LOGIN MOBILE</div>;
	} else {
		return (
			<Stack className={loginView ? 'join-page' : 'join-page join-page--signup'}>
				<Box className={'join-page__bg'} aria-hidden />
				<Box className={'join-page__dim'} aria-hidden />
				<Stack className={loginView ? 'join-page__shell' : 'join-page__shell join-page__shell--signup'}>
					<Stack className={loginView ? 'join-card' : 'join-card join-card--signup'}>
						<IconButton
							className={'join-card__close'}
							onClick={handleCloseJoin}
							aria-label="Close"
							size="small"
						>
							<Close />
						</IconButton>

						<Box className={'logo'}>
							<img src="/img/logo/logoBlue.png" alt="ElectraHub" />
						</Box>

						<Box className={'info'}>
							<h1 className={'info__title'}>{loginView ? 'Login' : 'Sign up'}</h1>
							<p className={'info__desc'}>
								{loginView
									? 'Sign in with your account to continue.'
									: 'Create an account to get started.'}
							</p>
						</Box>

						<Box className={'input-wrap'}>
							<div className={'input-line'}>
								<label className={'input-line__label'} htmlFor="join-nick">
									Nickname
								</label>
								<div className={'input-line__row'}>
									<input
										id="join-nick"
										className={'input-line__field'}
										type="text"
										placeholder={'Enter nickname'}
										autoComplete="username"
										onChange={(e) => handleInput('nick', e.target.value)}
										required={true}
										onKeyDown={(event) => {
											if (event.key == 'Enter' && loginView) doLogin();
											if (event.key == 'Enter' && !loginView) doSignUp();
										}}
									/>
									<span className={'input-line__icon'} aria-hidden>
										<PersonOutline sx={{ fontSize: 22 }} />
									</span>
								</div>
							</div>

							<div className={'input-line'}>
								<label className={'input-line__label'} htmlFor="join-password">
									Password
								</label>
								<div className={'input-line__row'}>
									<input
										id="join-password"
										className={'input-line__field'}
										type="password"
										placeholder={'Enter password'}
										autoComplete={loginView ? 'current-password' : 'new-password'}
										onChange={(e) => handleInput('password', e.target.value)}
										required={true}
										onKeyDown={(event) => {
											if (event.key == 'Enter' && loginView) doLogin();
											if (event.key == 'Enter' && !loginView) doSignUp();
										}}
									/>
									<span className={'input-line__icon'} aria-hidden>
										<LockOutlined sx={{ fontSize: 22 }} />
									</span>
								</div>
							</div>

							{!loginView && (
								<div className={'input-line'}>
									<label className={'input-line__label'} htmlFor="join-phone">
										Phone
									</label>
									<div className={'input-line__row'}>
										<input
											id="join-phone"
											className={'input-line__field'}
											type="tel"
											placeholder={'Enter phone'}
											autoComplete="tel"
											onChange={(e) => handleInput('phone', e.target.value)}
											required={true}
											onKeyDown={(event) => {
												if (event.key == 'Enter') doSignUp();
											}}
										/>
										<span className={'input-line__icon'} aria-hidden>
											<PhoneOutlined sx={{ fontSize: 22 }} />
										</span>
									</div>
								</div>
							)}
						</Box>

						<Box className={'register'}>
							{!loginView && (
								<div className={'type-option'}>
									<span className={'text'}>I want to be registered as:</span>
									<div>
										<FormGroup>
											<FormControlLabel
												control={
													<Checkbox
														size="small"
														name={'USER'}
														onChange={checkUserTypeHandler}
														checked={input?.type == 'USER'}
													/>
												}
												label="User"
											/>
										</FormGroup>
										<FormGroup>
											<FormControlLabel
												control={
													<Checkbox
														size="small"
														name={'AGENT'}
														onChange={checkUserTypeHandler}
														checked={input?.type == 'AGENT'}
													/>
												}
												label="Shop"
											/>
										</FormGroup>
									</div>
								</div>
							)}

							{loginView && (
								<div className={'remember-info'}>
									<FormGroup>
										<FormControlLabel
											control={<Checkbox defaultChecked size="small" />}
											label="Remember me"
										/>
									</FormGroup>
									<button type="button" className={'remember-info__forgot'}>
										Forgot password?
									</button>
								</div>
							)}

							{loginView ? (
								<Button
									variant="contained"
									className={'join-submit'}
									disabled={input.nick == '' || input.password == ''}
									onClick={doLogin}
								>
									Login
								</Button>
							) : (
								<Button
									variant="contained"
									className={'join-submit'}
									disabled={
										input.nick == '' || input.password == '' || input.phone == '' || input.type == ''
									}
									onClick={doSignUp}
								>
									Sign up
								</Button>
							)}
						</Box>

						<Box className={'ask-info'}>
							{loginView ? (
								<p>
									Don&apos;t have an account?{' '}
									<button
										type="button"
										className={'ask-info__link'}
										onClick={() => {
											viewChangeHandler(false);
										}}
									>
										Register
									</button>
								</p>
							) : (
								<p>
									Already have an account?{' '}
									<button type="button" className={'ask-info__link'} onClick={() => viewChangeHandler(true)}>
										Login
									</button>
								</p>
							)}
						</Box>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

export default withLayoutBasic(Join);

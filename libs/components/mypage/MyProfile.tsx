import React, { useCallback, useEffect, useState } from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Box, Button, Stack, Typography, TextField } from '@mui/material';
import axios from 'axios';
import { Messages, NEXT_PUBLIC_API_URL, getGraphqlHttpUrl } from '../../config';
import { getJwtToken, updateStorage, updateUserInfo } from '../../auth';
import { useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { UpdateMyProfileInput } from '../../types/member/member.update';
import { UPDATE_MY_PROFILE } from '../../../apollo/user/mutation';
import { sweetConfirmAlert, sweetErrorHandling, sweetMixinErrorAlert, sweetMixinSuccessAlert } from '../../sweetAlert';
import { MemberStatus } from '../../enums/member.enum';

const MyProfile: NextPage = ({ initialValues, ...props }: any) => {
	const device = useDeviceDetect();
	const token = getJwtToken();
	const user = useReactiveVar(userVar);
	const NAVY = '#1e3a5f';
	const NAVY_HOVER = '#16324d';
	const NAVY_BORDER = 'rgba(30, 58, 95, 0.18)';
	const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
	const RED_DELETE = '#c62828';
	const RED_DELETE_HOVER = '#b71c1c';

	const getMemberImageSrc = (img?: string | null) => {
		if (!img) return '/img/profile/defaultUser.svg';
		if (typeof img !== 'string') return '/img/profile/defaultUser.svg';
		if (img.startsWith('http://') || img.startsWith('https://')) return img;
		if (img.startsWith('/img/')) return img;
		if (img.startsWith('img/')) return `/${img}`;
		if (img.startsWith('/')) return img;
		return `${process.env.NEXT_PUBLIC_API_URL}/${img}`;
	};

	/** Normal outlined inputs: reset theme fixed height/notch so labels sit in border; navy border + focus ring */
	const fieldSx = {
		bgcolor: '#fff',
		'& .MuiInputLabel-root': { color: NAVY },
		'& .MuiInputLabel-root.Mui-focused': { color: NAVY },
		'& .MuiInputBase-input': { color: NAVY },
		'& .MuiInputBase-input::placeholder': { color: NAVY, opacity: 0.85 },
		'& .MuiOutlinedInput-root': {
			height: 'auto',
			minHeight: 48,
			'& .MuiOutlinedInput-notchedOutline': {
				borderColor: NAVY_BORDER,
				top: 0,
			},
			'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
			'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
			'&.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
		},
	};

	const [updateData, setUpdateData] = useState<UpdateMyProfileInput>(initialValues);
	const [newPassword, setNewPassword] = useState<string>('');
	const [repeatPassword, setRepeatPassword] = useState<string>('');

	/** APOLLO REQUESTS **/
	const [updateMyProfile] = useMutation(UPDATE_MY_PROFILE);

	const [isFormDirty, setIsFormDirty] = useState<boolean>(false);

	const fillFormFromUser = useCallback(() => {
		if (!user?._id) return;
		setUpdateData((prev) => ({
			...prev,
			_id: user._id,
			memberNick: user.memberNick ?? '',
			memberPhone: user.memberPhone ?? '',
			memberAddress: user.memberAddress ?? '',
			memberImage: user.memberImage ?? '',
			memberFullName: user.memberFullName ?? '',
			memberDesc: user.memberDesc ?? '',
			memberStatus: user.memberStatus ?? prev.memberStatus,
		}));
	}, [user]);

	useEffect(() => {
		if (!user?._id || isFormDirty) return;
		fillFormFromUser();
	}, [user, isFormDirty, fillFormFromUser]);

	const updateProfileField = useCallback((patch: Partial<UpdateMyProfileInput>) => {
		setIsFormDirty(true);
		setUpdateData((prev) => ({ ...prev, ...patch }));
	}, []);

	/** HANDLERS **/
	const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const inputEl = e?.target;
		try {
			const image = inputEl?.files?.[0];
			if (!image) return;
			if (!token) {
				await sweetMixinErrorAlert('Please log in to upload images.');
				return;
			}

			const graphqlUrl = getGraphqlHttpUrl();
			if (!graphqlUrl) {
				await sweetMixinErrorAlert(
					'Upload endpoint is not configured. Set REACT_APP_API_GRAPHQL_URL or NEXT_PUBLIC_API_GRAPHQL_URL.',
				);
				return;
			}

			const formData = new FormData();

			formData.append(
				'operations',
				JSON.stringify({
					query: `mutation ImageUploader($file: Upload!, $target: String!) {
						imageUploader(file: $file, target: $target)
					}`,
					variables: {
						file: null,
						target: 'members',
					},
				}),
			);

			formData.append('map', JSON.stringify({ '0': ['variables.file'] }));

			formData.append('0', image);

			const response = await axios.post(graphqlUrl, formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
					'apollo-require-preflight': true,
					Authorization: `Bearer ${token}`,
				},
			});

			if (response.data?.errors?.length) {
				throw new Error(response.data.errors[0]?.message || 'Upload failed');
			}

			const responseImage = response.data?.data?.imageUploader;
			if (!responseImage || typeof responseImage !== 'string') {
				throw new Error('No image path returned from server');
			}

			setIsFormDirty(true);
			setUpdateData((prev) => ({ ...prev, memberImage: responseImage }));
			await sweetMixinSuccessAlert('Image uploaded successfully');
			return `${NEXT_PUBLIC_API_URL}/${responseImage}`;
		} catch (err: any) {
			console.error('Error, uploadImage:', err);
			const errorMsg =
				err.response?.data?.errors?.[0]?.message || err.message || 'Upload failed';
			await sweetMixinErrorAlert(errorMsg);
		} finally {
			if (inputEl) inputEl.value = '';
		}
	};

	const updateProfileHandler = useCallback(async () => {
		try {
			if (!user?._id) throw new Error(Messages.error2);

			if (newPassword || repeatPassword) {
				if (!newPassword || !repeatPassword) {
					throw new Error('Please fill both password fields.');
				}
				if (newPassword !== repeatPassword) {
					throw new Error('Passwords do not match.');
				}
			}

			const input: UpdateMyProfileInput & { _id: string } = { _id: user._id };
			const changedFields: (keyof UpdateMyProfileInput)[] = [
				'memberFullName',
				'memberNick',
				'memberPhone',
				'memberAddress',
				'memberDesc',
				'memberImage',
			];

			changedFields.forEach((field) => {
				const nextValue = updateData[field];
				const currentUserValue = (user as any)?.[field];

				if (typeof nextValue === 'string') {
					const normalizedNext = nextValue.trim();
					const normalizedCurrent = typeof currentUserValue === 'string' ? currentUserValue.trim() : '';
					// Only send filled values that were changed from current user data.
					if (normalizedNext !== '' && normalizedNext !== normalizedCurrent) {
						(input as any)[field] = normalizedNext;
					}
					return;
				}

				if (nextValue !== undefined && nextValue !== currentUserValue) {
					(input as any)[field] = nextValue;
				}
			});

			if (newPassword && repeatPassword) {
				input.memberPassword = newPassword;
			}

			if (Object.keys(input).length === 1) {
				await sweetMixinErrorAlert('No changed filled fields to update.');
				return;
			}

			const result = await updateMyProfile({
				variables: {
					input,
				},
			});

			//@ts-ignore
			const jwtToken = result.data.updateMyProfile?.accessToken;
			await updateStorage({ jwtToken });
			updateUserInfo(result.data.updateMyProfile?.accessToken);
			await sweetMixinSuccessAlert('Information updated successfully');
			setNewPassword('');
			setRepeatPassword('');
			setIsFormDirty(false);
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	}, [updateData, newPassword, repeatPassword, user, updateMyProfile]);

	const deleteProfileHandler = useCallback(async () => {
		try {
			if (!user?._id) throw new Error(Messages.error2);
			const ok = await sweetConfirmAlert('Do you want to delete your profile?');
			if (!ok) return;

			const result = await updateMyProfile({
				variables: {
					input: {
						_id: user?._id,
						memberStatus: MemberStatus.DELETE,
					},
				},
			});

			//@ts-ignore
			const jwtToken = result.data.updateMyProfile?.accessToken;
			await updateStorage({ jwtToken });
			updateUserInfo(result.data.updateMyProfile?.accessToken);
			await sweetMixinSuccessAlert('Profile deleted successfully');
		} catch (err: any) {
			await sweetMixinErrorAlert(err?.message ?? 'Delete failed');
		}
	}, [updateMyProfile, user]);

	/** All fields optional; only disable when user not loaded */
	const doDisabledCheck = () => !user?._id;

	if (device === 'mobile') {
		return <>MY PROFILE PAGE MOBILE</>;
	} else
		return (
			<Box
				id="my-profile-page"
				sx={{
					p: 4,
					maxWidth: 900,
					width: '100%',
					alignSelf: 'flex-start',
				}}
			>
				<Box mb={3}>
					<Typography
						variant="h5"
						fontWeight={700}
						sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
					>
						My Profile
					</Typography>
					<Typography variant="body2" color="text.secondary" mt={0.5}>
						We are glad to see you again!
					</Typography>
				</Box>

				<Box
					sx={{
						p: 3,
						borderRadius: 2,
						border: `1px solid rgba(30, 58, 95, 0.12)`,
						bgcolor: '#fff',
						boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
					}}
				>
					<Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="flex-start">
						<Stack sx={{ alignItems: 'center', minWidth: 180 }}>
							<Typography sx={{ mb: 1, color: NAVY, fontWeight: 700 }} variant="body2">
								Photo
							</Typography>
							<Stack
								sx={{
									width: 128,
									height: 128,
									borderRadius: '50%',
									overflow: 'hidden',
									border: `2px solid rgba(30, 58, 95, 0.15)`,
								}}
								alignItems="center"
								justifyContent="center"
							>
								<img
									src={getMemberImageSrc(updateData?.memberImage)}
									alt=""
									style={{ width: '100%', height: '100%', objectFit: 'cover' }}
								/>
							</Stack>

							<Box mt={2} textAlign="center">
								<input
									type="file"
									hidden
									id="hidden-input"
									onChange={uploadImage}
									accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
								/>
								<label
									htmlFor="hidden-input"
									style={{
										display: 'flex',
										width: 210,
										height: 40,
										justifyContent: 'center',
										alignItems: 'center',
										cursor: 'pointer',
										borderRadius: 12,
										border: `1px solid ${NAVY}`,
										color: NAVY,
										fontWeight: 700,
										fontSize: 13,
										margin: '0 auto',
									}}
								>
									Upload Profile Image
								</label>
								<Typography variant="caption" sx={{ display: 'block', mt: 1, color: NAVY }}>
									JPG, JPEG or PNG format.
								</Typography>
							</Box>
						</Stack>

						<Stack flex={1} spacing={2}>
							<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
								<TextField
									variant="outlined"
									label="Full name"
									fullWidth
									value={updateData.memberFullName ?? ''}
									onChange={(e) => updateProfileField({ memberFullName: e.target.value })}
									sx={fieldSx}
								/>
								<TextField
									variant="outlined"
									label="Username"
									fullWidth
									value={updateData.memberNick ?? ''}
									onChange={(e) => updateProfileField({ memberNick: e.target.value })}
									sx={fieldSx}
								/>
							</Stack>

							<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
								<TextField
									variant="outlined"
									label="Phone"
									fullWidth
									value={updateData.memberPhone ?? ''}
									onChange={(e) => updateProfileField({ memberPhone: e.target.value })}
									sx={fieldSx}
								/>
								<TextField
									variant="outlined"
									label="Address"
									fullWidth
									value={updateData.memberAddress ?? ''}
									onChange={(e) => updateProfileField({ memberAddress: e.target.value })}
									sx={fieldSx}
								/>
							</Stack>

							<TextField
								label="About me"
								fullWidth
								multiline
								minRows={3}
								value={updateData.memberDesc ?? ''}
								onChange={(e) => updateProfileField({ memberDesc: e.target.value })}
								variant="outlined"
								sx={{
									...fieldSx,
									'& .MuiOutlinedInput-root': {
										...fieldSx['& .MuiOutlinedInput-root'],
										minHeight: 80,
										alignItems: 'flex-start',
									},
									'& .MuiInputBase-input': { color: NAVY, paddingTop: '14px !important' },
								}}
							/>

							<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
								<TextField
									variant="outlined"
									type="password"
									label="New password"
									fullWidth
									value={newPassword}
									onChange={(e) => {
										setIsFormDirty(true);
										setNewPassword(e.target.value);
									}}
									sx={fieldSx}
								/>
								<TextField
									variant="outlined"
									type="password"
									label="Repeat password"
									fullWidth
									value={repeatPassword}
									onChange={(e) => {
										setIsFormDirty(true);
										setRepeatPassword(e.target.value);
									}}
									sx={fieldSx}
								/>
							</Stack>

							<Stack direction="row" spacing={2} justifyContent="flex-end" mt={1}>
								<Button
									variant="contained"
									onClick={deleteProfileHandler}
									sx={{
										bgcolor: RED_DELETE,
										color: '#fff',
										width: 180,
										height: 40,
										borderRadius: 2,
										fontWeight: 700,
										textTransform: 'none',
										boxShadow: 'none',
										'&:hover': { bgcolor: RED_DELETE_HOVER, boxShadow: 'none' },
									}}
								>
									Delete Profile
								</Button>
								<Button
									variant="contained"
									onClick={updateProfileHandler}
									disabled={doDisabledCheck()}
									sx={{
										bgcolor: NAVY,
										color: '#fff',
										width: 180,
										height: 40,
										borderRadius: 2,
										fontWeight: 700,
										textTransform: 'none',
										'&:hover': { bgcolor: NAVY_HOVER },
										'&:disabled': {
											bgcolor: 'rgba(30, 58, 95, 0.25)',
											color: '#fff',
										},
									}}
								>
									Update Profile
								</Button>
							</Stack>
						</Stack>
					</Stack>
				</Box>
			</Box>
		);
};

MyProfile.defaultProps = {
	initialValues: {
		_id: '',
		memberImage: '',
		memberNick: '',
		memberPhone: '',
		memberAddress: '',
		memberFullName: '',
		memberDesc: '',
	},
};

export default MyProfile;

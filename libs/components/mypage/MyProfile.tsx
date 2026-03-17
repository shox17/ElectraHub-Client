import React, { useCallback, useEffect, useState } from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Button, Stack, Typography, TextField } from '@mui/material';
import axios from 'axios';
import { Messages, REACT_APP_API_URL } from '../../config';
import { getJwtToken, updateStorage, updateUserInfo } from '../../auth';
import { useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { UpdateMyProfileInput } from '../../types/member/member.update';
import { UPDATE_MY_PROFILE } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';

const MyProfile: NextPage = ({ initialValues, ...props }: any) => {
	const device = useDeviceDetect();
	const token = getJwtToken();
	const user = useReactiveVar(userVar);
	const [updateData, setUpdateData] = useState<UpdateMyProfileInput>(initialValues);

	/** APOLLO REQUESTS **/
	const [updateMyProfile] = useMutation(UPDATE_MY_PROFILE);

	/** LIFECYCLES **/
	useEffect(() => {
		setUpdateData({
			...updateData,
			memberNick: user?.memberNick,
			memberPhone: user?.memberPhone,
			memberAddress: user?.memberAddress,
			memberImage: user?.memberImage,
			memberFullName: user?.memberFullName,
			memberDesc: user?.memberDesc,
		});
	}, [user]);

	/** HANDLERS **/
	const uploadImage = async (e: any) => {
		try {
			const image = e.target.files[0];
			console.log('+image:', image);

			const formData = new FormData();
			formData.append(
				'operations',
				JSON.stringify({
					query: `mutation ImageUploader($file: Upload!, $target: String!) {
						imageUploader(file: $file, target: $target) 
				  }`,
					variables: {
						file: null,
						target: 'member',
					},
				}),
			);
			formData.append(
				'map',
				JSON.stringify({
					'0': ['variables.file'],
				}),
			);
			formData.append('0', image);

			const response = await axios.post(`${process.env.REACT_APP_API_GRAPHQL_URL}`, formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
					'apollo-require-preflight': true,
					Authorization: `Bearer ${token}`,
				},
			});

			const responseImage = response.data.data.imageUploader;
			console.log('+responseImage: ', responseImage);
			updateData.memberImage = responseImage;
			setUpdateData({ ...updateData });

			return `${REACT_APP_API_URL}/${responseImage}`;
		} catch (err) {
			console.log('Error, uploadImage:', err);
		}
	};

	const updateProfileHandler = useCallback(async () => {
		try {
			if (!user?._id) throw new Error(Messages.error2);
			//@ts-ignore
			updateData._id = user?._id;
			const result = await updateMyProfile({
				variables: {
					input: updateData,
				},
			});

			//@ts-ignore
			const jwtToken = result.data.updateMyProfile?.accessToken;
			await updateStorage({ jwtToken });
			updateUserInfo(result.data.updateMyProfile?.accessToken);
			await sweetMixinSuccessAlert('Information updated successfully');
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	}, [updateData]);

	const doDisabledCheck = () => {
		if (
			(updateData.memberNick ?? '') === '' ||
			(updateData.memberPhone ?? '') === '' ||
			(updateData.memberAddress ?? '') === '' ||
			(updateData.memberImage ?? '') === ''
		) {
			return true;
		}
	};

	console.log('+updateData', updateData);

	if (device === 'mobile') {
		return <>MY PROFILE PAGE MOBILE</>;
	} else
		return (
			<div id="my-profile-page">
				<Stack className="main-title-box">
					<Stack className="right-box">
						<Typography className="main-title">My Profile</Typography>
						<Typography className="sub-title">We are glad to see you again!</Typography>
					</Stack>
				</Stack>
				<Stack className="top-box" sx={{ maxWidth: 900, p: 3, borderRadius: 2, border: '1px solid rgba(30, 58, 95, 0.12)', bgcolor: '#fff', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)', gap: 3 }}>
					<Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="flex-start">
						<Stack className="photo-box" sx={{ alignItems: 'center', minWidth: 180 }}>
							<Typography className="title" sx={{ mb: 1 }}>
								Photo
							</Typography>
							<Stack className="image-big-box" alignItems="center" spacing={1.5}>
								<Stack className="image-box" sx={{ width: 128, height: 128, borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(30, 58, 95, 0.15)' }}>
									<img
										src={
											updateData?.memberImage
												? `${REACT_APP_API_URL}/${updateData?.memberImage}`
												: `/img/profile/defaultUser.svg`
										}
										alt=""
										style={{ width: '100%', height: '100%', objectFit: 'cover' }}
									/>
								</Stack>
								<>
									<input
										type="file"
										hidden
										id="hidden-input"
										onChange={uploadImage}
										accept="image/jpg, image/jpeg, image/png"
									/>
									<label htmlFor="hidden-input" className="labeler">
										<Typography>Upload Profile Image</Typography>
									</label>
									<Typography className="upload-text" variant="caption">
										JPG, JPEG or PNG format.
									</Typography>
								</>
							</Stack>
						</Stack>
						<Stack flex={1} spacing={2}>
							<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
								<TextField
									label="Full name"
									fullWidth
									value={updateData.memberFullName ?? ''}
									onChange={(e) => setUpdateData({ ...updateData, memberFullName: e.target.value })}
								/>
								<TextField
									label="Username"
									fullWidth
									value={updateData.memberNick ?? ''}
									onChange={(e) => setUpdateData({ ...updateData, memberNick: e.target.value })}
								/>
							</Stack>
							<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
								<TextField
									label="Phone"
									fullWidth
									value={updateData.memberPhone ?? ''}
									onChange={(e) => setUpdateData({ ...updateData, memberPhone: e.target.value })}
								/>
								<TextField
									label="Address"
									fullWidth
									value={updateData.memberAddress ?? ''}
									onChange={(e) => setUpdateData({ ...updateData, memberAddress: e.target.value })}
								/>
							</Stack>
							<TextField
								label="About me"
								fullWidth
								multiline
								minRows={3}
								value={updateData.memberDesc ?? ''}
								onChange={(e) => setUpdateData({ ...updateData, memberDesc: e.target.value })}
							/>
							<Stack alignItems="flex-end" mt={1}>
								<Button className="update-button" onClick={updateProfileHandler} disabled={doDisabledCheck()}>
									<Typography>Update Profile</Typography>
								</Button>
							</Stack>
						</Stack>
					</Stack>
				</Stack>
			</div>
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

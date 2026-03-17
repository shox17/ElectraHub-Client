import React, { useCallback, useEffect, useState } from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { UpdateMyShopProfileInput } from '../../types/member/member.update';
import { UPDATE_MY_SHOP_PROFILE } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';
import { StoreCity } from '../../enums/product.enum';

const NAVY = '#1e3a5f';

const MyShopProfile: NextPage = () => {
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const [updateData, setUpdateData] = useState<UpdateMyShopProfileInput>({ shopProfile: {} });

	const [updateMyShopProfile] = useMutation(UPDATE_MY_SHOP_PROFILE);

	useEffect(() => {
		if (!user) return;
		const shop = user.shopProfile ?? ({} as any);
		setUpdateData({
			shopProfile: {
				shopName: shop.shopName ?? '',
				shopCity: shop.shopCity as StoreCity,
				shopAddress: shop.shopAddress ?? '',
				shopBusinessNumber: shop.shopBusinessNumber ?? '',
				pickupAvailable: shop.pickupAvailable ?? false,
				deliveryAvailable: shop.deliveryAvailable ?? false,
			},
		});
	}, [user]);

	const handleChange = (field: keyof NonNullable<UpdateMyShopProfileInput['shopProfile']>, value: any) => {
		setUpdateData((prev) => ({
			shopProfile: {
				...(prev.shopProfile ?? {}),
				[field]: value,
			},
		}));
	};

	const updateShopProfileHandler = useCallback(async () => {
		try {
			if (!user?._id) throw new Error('You must be logged in.');
			const result = await updateMyShopProfile({
				variables: {
					input: updateData,
				},
			});

			// server returns updated member with shopProfile; userVar will be updated via auth flow elsewhere
			await sweetMixinSuccessAlert('Shop profile updated successfully');
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	}, [updateData, updateMyShopProfile, user]);

	if (device === 'mobile') {
		return <>MY SHOP PROFILE MOBILE</>;
	}

	return (
		<div id="my-shop-profile-page">
			<Stack className="main-title-box">
				<Stack className="right-box">
					<Typography className="main-title">My Shop Profile</Typography>
					<Typography className="sub-title">
						Manage your shop information shown to buyers.
					</Typography>
				</Stack>
			</Stack>
			<Stack
				sx={{
					p: 3,
					borderRadius: 2,
					border: '1px solid rgba(30, 58, 95, 0.12)',
					bgcolor: '#fff',
					boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
					gap: 3,
					maxWidth: 900,
				}}
			>
				<Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
					<TextField
						label="Shop name"
						fullWidth
						value={updateData.shopProfile?.shopName ?? ''}
						onChange={(e) => handleChange('shopName', e.target.value)}
					/>
					<TextField
						select
						label="City"
						fullWidth
						value={updateData.shopProfile?.shopCity ?? ''}
						onChange={(e) => handleChange('shopCity', e.target.value as StoreCity)}
					>
						<MenuItem value="">Select city</MenuItem>
						{Object.values(StoreCity).map((city) => (
							<MenuItem key={city} value={city}>
								{city}
							</MenuItem>
						))}
					</TextField>
				</Stack>

				<TextField
					label="Shop address"
					fullWidth
					value={updateData.shopProfile?.shopAddress ?? ''}
					onChange={(e) => handleChange('shopAddress', e.target.value)}
				/>

				<TextField
					label="Business registration number"
					fullWidth
					value={updateData.shopProfile?.shopBusinessNumber ?? ''}
					onChange={(e) => handleChange('shopBusinessNumber', e.target.value)}
				/>

				<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
					<Button
						variant={updateData.shopProfile?.pickupAvailable ? 'contained' : 'outlined'}
						onClick={() => handleChange('pickupAvailable', !updateData.shopProfile?.pickupAvailable)}
						sx={{
							flex: 1,
							bgcolor: updateData.shopProfile?.pickupAvailable ? NAVY : undefined,
							color: updateData.shopProfile?.pickupAvailable ? '#fff' : NAVY,
							borderColor: NAVY,
							'&:hover': {
								bgcolor: updateData.shopProfile?.pickupAvailable ? '#16324d' : 'rgba(30, 58, 95, 0.08)',
							},
						}}
					>
						Pickup available
					</Button>
					<Button
						variant={updateData.shopProfile?.deliveryAvailable ? 'contained' : 'outlined'}
						onClick={() => handleChange('deliveryAvailable', !updateData.shopProfile?.deliveryAvailable)}
						sx={{
							flex: 1,
							bgcolor: updateData.shopProfile?.deliveryAvailable ? NAVY : undefined,
							color: updateData.shopProfile?.deliveryAvailable ? '#fff' : NAVY,
							borderColor: NAVY,
							'&:hover': {
								bgcolor: updateData.shopProfile?.deliveryAvailable ? '#16324d' : 'rgba(30, 58, 95, 0.08)',
							},
						}}
					>
						Delivery available
					</Button>
				</Stack>

				<Stack alignItems="flex-end">
					<Button
						variant="contained"
						onClick={updateShopProfileHandler}
						sx={{
							bgcolor: NAVY,
							color: '#fff',
							px: 3,
							'&:hover': { bgcolor: '#16324d' },
						}}
					>
						Update shop profile
					</Button>
				</Stack>
			</Stack>
		</div>
	);
};

export default MyShopProfile;


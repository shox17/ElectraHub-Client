import React, { useCallback, useEffect, useState } from 'react';
import { NextPage } from 'next';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Box, Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { ShopProfileUpdateInput, UpdateMyShopProfileInput } from '../../types/member/member.update';
import { UPDATE_MY_SHOP_PROFILE } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetMixinErrorAlert, sweetMixinSuccessAlert } from '../../sweetAlert';
import { StoreCity } from '../../enums/product.enum';
import { updateStorage, updateUserInfo } from '../../auth';
import { JwtShopProfile } from '../../types/customJwtPayload';

const NAVY = '#1e3a5f';
const NAVY_HOVER = '#16324d';
const NAVY_BORDER = 'rgba(30, 58, 95, 0.18)';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';

const emptyShopForm = (): ShopProfileUpdateInput => ({
	_id: '',
	shopName: '',
	shopCity: undefined,
	shopAddress: '',
	shopBusinessNumber: '',
	pickupAvailable: false,
	deliveryAvailable: false,
});

const MyShopProfile: NextPage = () => {
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const [updateData, setUpdateData] = useState<ShopProfileUpdateInput>(() => emptyShopForm());
	const [isFormDirty, setIsFormDirty] = useState(false);

	const [updateMyShopProfile, { loading }] = useMutation(UPDATE_MY_SHOP_PROFILE);

	/** Same outlined styling as MyProfile (theme overrides reset) */
	const fieldSx = {
		bgcolor: '#fff',
		'& .MuiInputLabel-root': { color: NAVY },
		'& .MuiInputLabel-root.Mui-focused': { color: NAVY },
		'& .MuiInputBase-input': { color: NAVY },
		'& .MuiInputBase-input::placeholder': { color: NAVY, opacity: 0.85 },
		'& .MuiSelect-icon': { color: NAVY },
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

	const fillFormFromUser = useCallback(() => {
		if (!user?._id) return;
		const shop = (user.shopProfile ?? {}) as Partial<JwtShopProfile>;
		setUpdateData({
			_id: user._id,
			shopName: shop.shopName ?? '',
			shopCity: shop.shopCity,
			shopAddress: shop.shopAddress ?? '',
			shopBusinessNumber: shop.shopBusinessNumber ?? '',
			pickupAvailable: shop.pickupAvailable ?? false,
			deliveryAvailable: shop.deliveryAvailable ?? false,
		});
	}, [user]);

	useEffect(() => {
		if (!user?._id || isFormDirty) return;
		fillFormFromUser();
	}, [user, isFormDirty, fillFormFromUser]);

	const patchShop = useCallback((patch: Partial<ShopProfileUpdateInput>) => {
		setIsFormDirty(true);
		setUpdateData((prev) => ({ ...prev, ...patch }));
	}, []);

	const buildMutationInput = useCallback((): UpdateMyShopProfileInput | null => {
		if (!user?._id) return null;
		const shop = (user.shopProfile ?? {}) as Partial<JwtShopProfile>;
		const next: ShopProfileUpdateInput = { _id: user._id };

		const strFields: (keyof Pick<ShopProfileUpdateInput, 'shopName' | 'shopAddress' | 'shopBusinessNumber'>)[] = [
			'shopName',
			'shopAddress',
			'shopBusinessNumber',
		];
		for (const key of strFields) {
			const v = (updateData[key] as string | undefined) ?? '';
			const trimmed = typeof v === 'string' ? v.trim() : '';
			const cur = typeof shop[key] === 'string' ? (shop[key] as string).trim() : '';
			if (trimmed !== '' && trimmed !== cur) {
				(next as any)[key] = trimmed;
			}
		}

		if (updateData.shopCity !== undefined && updateData.shopCity !== shop.shopCity) {
			next.shopCity = updateData.shopCity;
		}

		if (updateData.pickupAvailable !== undefined && updateData.pickupAvailable !== (shop.pickupAvailable ?? false)) {
			next.pickupAvailable = updateData.pickupAvailable;
		}
		if (
			updateData.deliveryAvailable !== undefined &&
			updateData.deliveryAvailable !== (shop.deliveryAvailable ?? false)
		) {
			next.deliveryAvailable = updateData.deliveryAvailable;
		}

		const keys = Object.keys(next).filter((k) => k !== '_id');
		if (keys.length === 0) return null;
		return { shopProfile: next };
	}, [updateData, user]);

	const updateShopProfileHandler = useCallback(async () => {
		try {
			if (!user?._id) {
				await sweetMixinErrorAlert('You must be logged in.');
				return;
			}
			const input = buildMutationInput();
			if (!input) {
				await sweetMixinErrorAlert('No changes to save.');
				return;
			}

			const result = await updateMyShopProfile({
				variables: { input },
			});

			const jwtToken = result.data?.updateMyShopProfile?.accessToken;
			if (jwtToken) {
				await updateStorage({ jwtToken });
				updateUserInfo(jwtToken);
			}
			setIsFormDirty(false);
			await sweetMixinSuccessAlert('Shop profile updated successfully');
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	}, [buildMutationInput, updateMyShopProfile, user?._id]);

	if (device === 'mobile') {
		return <>MY SHOP PROFILE MOBILE</>;
	}

	const verified = user?.shopProfile?.isVerified;

	return (
		<Box
			id="my-shop-profile-page"
			sx={{
				p: 4,
				maxWidth: 900,
				width: '100%',
				alignSelf: 'flex-start',
			}}
		>
			<Box mb={3}>
				<Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
					<Typography
						variant="h5"
						fontWeight={700}
						sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
					>
						My Shop Profile
					</Typography>
					{verified && (
						<Chip label="Verified shop" size="small" sx={{ bgcolor: NAVY_LIGHT, color: NAVY, fontWeight: 700 }} />
					)}
				</Stack>
				<Typography variant="body2" color="text.secondary" mt={0.5}>
					Manage your shop information shown to buyers.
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
				<Stack spacing={2}>
					<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
						<TextField
							variant="outlined"
							label="Shop name"
							fullWidth
							value={updateData.shopName ?? ''}
							onChange={(e) => patchShop({ shopName: e.target.value })}
							sx={fieldSx}
						/>
						<TextField
							variant="outlined"
							select
							label="City"
							fullWidth
							value={updateData.shopCity ?? ''}
							onChange={(e) =>
								patchShop({
									shopCity: (e.target.value as StoreCity) || undefined,
								})
							}
							InputLabelProps={{ shrink: Boolean(updateData.shopCity) }}
							SelectProps={{
								displayEmpty: true,
								renderValue: (selected) =>
									selected ? String(selected) : '',
								MenuProps: {
									PaperProps: {
										sx: {
											bgcolor: '#fff',
											mt: 0.5,
											border: `1px solid ${NAVY_BORDER}`,
											borderRadius: 1,
											boxShadow: '0 4px 14px rgba(15, 23, 42, 0.1)',
											maxHeight: 320,
										},
									},
									MenuListProps: {
										sx: { bgcolor: '#fff', py: 0.5 },
									},
								},
							}}
							sx={fieldSx}
						>
							{/* Hidden item so value="" is valid for MUI; display is empty — only "City" label shows */}
							<MenuItem value="" sx={{ display: 'none' }} aria-hidden />
							{Object.values(StoreCity).map((city) => (
								<MenuItem
									key={city}
									value={city}
									sx={{
										bgcolor: '#fff',
										color: NAVY,
										'&:hover': { bgcolor: NAVY_LIGHT },
										'&.Mui-selected': {
											bgcolor: 'rgba(30, 58, 95, 0.1)',
											'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.14)' },
										},
									}}
								>
									{city}
								</MenuItem>
							))}
						</TextField>
					</Stack>

					<TextField
						variant="outlined"
						label="Shop address"
						fullWidth
						value={updateData.shopAddress ?? ''}
						onChange={(e) => patchShop({ shopAddress: e.target.value })}
						sx={fieldSx}
					/>

					<TextField
						variant="outlined"
						label="Business registration number"
						fullWidth
						value={updateData.shopBusinessNumber ?? ''}
						onChange={(e) => patchShop({ shopBusinessNumber: e.target.value })}
						sx={fieldSx}
					/>

					<Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
						<Button
							variant={updateData.pickupAvailable ? 'contained' : 'outlined'}
							onClick={() => patchShop({ pickupAvailable: !updateData.pickupAvailable })}
							sx={{
								flex: 1,
								height: 48,
								fontWeight: 700,
								textTransform: 'none',
								borderRadius: 2,
								borderColor: NAVY,
								bgcolor: updateData.pickupAvailable ? NAVY : 'transparent',
								color: updateData.pickupAvailable ? '#fff' : NAVY,
								'&:hover': {
									borderColor: NAVY_HOVER,
									bgcolor: updateData.pickupAvailable ? NAVY_HOVER : NAVY_LIGHT,
								},
							}}
						>
							Pickup available
						</Button>
						<Button
							variant={updateData.deliveryAvailable ? 'contained' : 'outlined'}
							onClick={() => patchShop({ deliveryAvailable: !updateData.deliveryAvailable })}
							sx={{
								flex: 1,
								height: 48,
								fontWeight: 700,
								textTransform: 'none',
								borderRadius: 2,
								borderColor: NAVY,
								bgcolor: updateData.deliveryAvailable ? NAVY : 'transparent',
								color: updateData.deliveryAvailable ? '#fff' : NAVY,
								'&:hover': {
									borderColor: NAVY_HOVER,
									bgcolor: updateData.deliveryAvailable ? NAVY_HOVER : NAVY_LIGHT,
								},
							}}
						>
							Delivery available
						</Button>
					</Stack>

					<Stack direction="row" justifyContent="flex-end" mt={1}>
						<Button
							variant="contained"
							disabled={loading || !user?._id}
							onClick={updateShopProfileHandler}
							sx={{
								bgcolor: NAVY,
								color: '#fff',
								minWidth: 200,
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
							{loading ? 'Saving…' : 'Update shop profile'}
						</Button>
					</Stack>
				</Stack>
			</Box>
		</Box>
	);
};

export default MyShopProfile;

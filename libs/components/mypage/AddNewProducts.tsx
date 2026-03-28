import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { Button, Stack, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { ProductCategory, ProductStatus, StoreCity } from '../../enums/product.enum';
import { NEXT_PUBLIC_API_URL, getGraphqlHttpUrl } from '../../config';
import { ProductInput } from '../../types/product/product.input';
import { ProductUpdate } from '../../types/product/product.update';
import axios from 'axios';
import { getJwtToken } from '../../auth';
import { sweetErrorHandling, sweetMixinErrorAlert, sweetMixinSuccessAlert } from '../../sweetAlert';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { CREATE_PRODUCT, UPDATE_MY_PRODUCT } from '../../../apollo/user/mutation';
import { GET_PRODUCT } from '../../../apollo/user/query';

const NAVY = '#1e3a5f';

const MAX_IMAGES = 5;
const UPLOAD_TARGET = 'products';

function getDefaultProductInput(): ProductInput {
	return {
		productTitle: '',
		productPrice: 0,
		productCategory: ProductCategory.PHONE,
		storeCity: StoreCity.SEOUL,
		storeAddress: '',
		brand: '',
		model: '',
		sku: '',
		productImages: [],
		productDesc: '',
		specs: {},
		deliveryAvailable: false,
		pickupAvailable: false,
		stockQty: 0,
		warrantyMonths: 0,
	};
}

export interface AddNewProductsProps {
	initialValues?: Partial<ProductInput>;
}

const AddNewProducts = ({ initialValues }: AddNewProductsProps) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const inputRef = useRef<HTMLInputElement>(null);
	const [insertProductData, setInsertProductData] = useState<ProductInput>(() => ({
		...getDefaultProductInput(),
		...initialValues,
	}));
	const productCategoryList = Object.values(ProductCategory);
	const storeCityList = Object.values(StoreCity);
	const token = getJwtToken();
	const user = useReactiveVar(userVar);

	const rawProductId = router.query.productId ?? router.query.propertyId;
	const productId = Array.isArray(rawProductId) ? rawProductId[0] : rawProductId;
	const isEditMode = Boolean(productId);

	const dropdownArrowStyle: React.CSSProperties = {
		position: 'absolute',
		right: 16,
		// Field block contains: title + gap + select. Center arrow to the select control.
		top: '68%',
		transform: 'translateY(-50%)',
		width: 0,
		height: 0,
		borderLeft: '5px solid transparent',
		borderRight: '5px solid transparent',
		borderTop: '6px solid #1e3a5f',
		pointerEvents: 'none',
		opacity: 1,
	};

	/** APOLLO REQUESTS **/
	const [createProduct] = useMutation(CREATE_PRODUCT);
	const [updateProduct] = useMutation(UPDATE_MY_PRODUCT);

	const { data: getProductData } = useQuery(GET_PRODUCT, {
		fetchPolicy: 'cache-and-network',
		variables: { input: productId },
		skip: !productId,
	});

	/** LIFECYCLES **/
	useEffect(() => {
		const product = getProductData?.getProduct;
		if (!product || !isEditMode) return;
		setInsertProductData({
			productTitle: product.productTitle ?? '',
			productPrice: product.productPrice ?? 0,
			productCategory: (product.productCategory as ProductCategory) ?? ProductCategory.PHONE,
			storeCity: (product.storeCity as StoreCity) ?? StoreCity.SEOUL,
			storeAddress: product.storeAddress ?? '',
			brand: product.brand ?? '',
			model: product.model ?? '',
			sku: product.sku ?? '',
			productImages: product.productImages ?? [],
			productDesc: product.productDesc ?? '',
			specs: (product.specs && typeof product.specs === 'object') ? product.specs : {},
			deliveryAvailable: product.deliveryAvailable ?? false,
			pickupAvailable: product.pickupAvailable ?? false,
			stockQty: product.stockQty ?? 0,
			warrantyMonths: product.warrantyMonths ?? 0,
		});
	}, [getProductData, isEditMode]);

	/** HANDLERS **/
	const uploadImages = useCallback(
		async (filesOverride?: FileList | File[] | null) => {
			const selectedFiles = filesOverride ?? inputRef.current?.files;
			const fileList = selectedFiles ? (Array.from(selectedFiles as any) as File[]) : [];
			if (!fileList.length) return;
			if (!token) {
				await sweetMixinErrorAlert('Please log in to upload images.');
				return;
			}
			if (fileList.length > MAX_IMAGES) {
				await sweetMixinErrorAlert(`Cannot upload more than ${MAX_IMAGES} images!`);
				return;
			}

			const graphqlUrl = getGraphqlHttpUrl();
			if (!graphqlUrl || graphqlUrl === '/graphql') {
				await sweetMixinErrorAlert(
					'Upload endpoint is not configured. Set REACT_APP_API_GRAPHQL_URL or NEXT_PUBLIC_API_GRAPHQL_URL.',
				);
				return;
			}

			try {
				const formData = new FormData();

				// Keep the multipart upload structure identical to AddNewProperty:
				// fixed files array (5 slots) + fixed map keys (0..4).
				formData.append(
					'operations',
					JSON.stringify({
						query: `mutation ImagesUploader($files: [Upload!]!, $target: String!) { 
						imagesUploader(files: $files, target: $target)
					  }`,
						variables: {
							files: [null, null, null, null, null],
							target: UPLOAD_TARGET,
						},
					}),
				);

				formData.append(
					'map',
					JSON.stringify({
						'0': ['variables.files.0'],
						'1': ['variables.files.1'],
						'2': ['variables.files.2'],
						'3': ['variables.files.3'],
						'4': ['variables.files.4'],
					}),
				);

				for (let i = 0; i < fileList.length; i++) {
					formData.append(String(i), fileList[i]);
				}

				const response = await axios.post(graphqlUrl, formData, {
					headers: {
						'Content-Type': 'multipart/form-data',
						'apollo-require-preflight': true,
						Authorization: `Bearer ${token}`,
					},
				});

				const responseImages: string[] = response?.data?.data?.imagesUploader ?? [];
				setInsertProductData((prev) => ({ ...prev, productImages: responseImages }));
				if (inputRef.current) inputRef.current.value = '';
			} catch (err: any) {
				await sweetMixinErrorAlert(err?.message ?? 'Upload failed');
			}
		},
		[token],
	);

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		e.stopPropagation();
	}, []);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			e.stopPropagation();
			const files = e.dataTransfer?.files;
			if (files?.length) uploadImages(files);
		},
		[uploadImages],
	);

	const doDisabledCheck = useCallback((): boolean => {
		const d = insertProductData;
		return (
			!d.productTitle?.trim() ||
			Number(d.productPrice) <= 0 ||
			!d.storeAddress?.trim() ||
			!(d.productImages?.length ?? 0)
		);
	}, [insertProductData]);

	const insertProductHandler = useCallback(async () => {
		try {
			const input: any = {
				...insertProductData,
				productTitle: insertProductData.productTitle.trim(),
				storeAddress: insertProductData.storeAddress.trim(),
				brand: insertProductData.brand.trim(),
				model: insertProductData.model.trim(),
				productPrice: Number(insertProductData.productPrice) || 0,
				stockQty: Number(insertProductData.stockQty) || 0,
				warrantyMonths: Number(insertProductData.warrantyMonths) || 0,
				productImages: insertProductData.productImages ?? [],
			};

			if (!input.specs || Object.keys(input.specs).length === 0) {
				delete input.specs;
			}

			if (!input.sku?.trim()) {
				delete input.sku;
			}

			if (!input.productDesc?.trim()) {
				delete input.productDesc;
			}

			if (!input.productImages.length) {
				throw new Error('Please upload at least one image.');
			}
			await createProduct({ variables: { input } });
			await sweetMixinSuccessAlert('Product has been created successfully.');
			await router.push({
				pathname: '/mypage',
				query: { category: 'myProducts', status: ProductStatus.PENDING },
			});
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	}, [insertProductData, createProduct, router]);

	const updateProductHandler = useCallback(async () => {
		const existingId = getProductData?.getProduct?._id;
		if (!productId || !existingId) return;
		try {
			const input: ProductUpdate = {
				_id: existingId,
				productTitle: insertProductData.productTitle.trim(),
				productPrice: Number(insertProductData.productPrice) || 0,
				productCategory: insertProductData.productCategory,
				storeCity: insertProductData.storeCity,
				storeAddress: insertProductData.storeAddress.trim(),
				brand: insertProductData.brand,
				model: insertProductData.model,
				sku: insertProductData.sku || undefined,
				productImages: insertProductData.productImages,
				productDesc: insertProductData.productDesc,
				specs: insertProductData.specs && Object.keys(insertProductData.specs).length > 0 ? insertProductData.specs : undefined,
				deliveryAvailable: insertProductData.deliveryAvailable,
				pickupAvailable: insertProductData.pickupAvailable,
				stockQty: insertProductData.stockQty,
				warrantyMonths: insertProductData.warrantyMonths,
			};
			await updateProduct({ variables: { input } });
			await sweetMixinSuccessAlert('Product has been updated successfully.');
			await router.push({ pathname: '/mypage', query: { category: 'myProducts' } });
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	}, [productId, getProductData, insertProductData, updateProduct, router]);

	useEffect(() => {
		if (user?.memberType !== 'AGENT') router.back();
	}, [user?.memberType, router]);

	if (device === 'mobile') {
		return <div>ADD NEW PRODUCT MOBILE PAGE</div>;
	}
	return (
		<div id="add-product-page">
			<div>
				<Stack className="config" sx={{ gap: '14px' }}>
					<Stack sx={{ mb: '18px' }}>
						<Typography
							variant="h5"
							fontWeight={700}
							sx={{ color: NAVY, letterSpacing: '-0.02em', fontSize: '26px', lineHeight: 1.2 }}
						>
							{isEditMode ? 'Edit Product' : 'Add New Product'}
						</Typography>
						<Typography variant="body2" color="text.secondary" mt={0.5}>
							{isEditMode
								? 'Update your listing and save changes.'
								: 'We are glad to see you again!'}
						</Typography>
					</Stack>

					<Stack className="description-box">
						<Typography className="title">Product title</Typography>
						<input
							type="text"
							className="description-input"
							placeholder="Product title"
							value={insertProductData.productTitle}
							onChange={({ target: { value } }) =>
								setInsertProductData((prev) => ({ ...prev, productTitle: value }))
							}
						/>
					</Stack>

					<Stack className="config-row">
						<Stack className="price-year-after-price">
							<Typography className="title">Price (₩)</Typography>
							<input
								type="number"
								className="description-input"
								placeholder="Price"
								min={0}
								value={insertProductData.productPrice || ''}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, productPrice: Number(value) || 0 }))
								}
							/>
						</Stack>
						<Stack className="price-year-after-price" sx={{ position: 'relative' }}>
							<Typography className="title">Category</Typography>
							<select
								className="select-description"
								value={insertProductData.productCategory ?? ''}
								onChange={({ target: { value } }) =>
									value && setInsertProductData((prev) => ({ ...prev, productCategory: value as ProductCategory }))
								}
							>
								<option value="">Select</option>
								{productCategoryList.map((category) => (
									<option value={category} key={category}>
										{category}
									</option>
								))}
							</select>
							<span className="arrow-down" aria-hidden style={dropdownArrowStyle} />
						</Stack>
					</Stack>

					<Stack className="config-row">
						<Stack className="price-year-after-price" sx={{ position: 'relative' }}>
							<Typography className="title">Location (city)</Typography>
							<select
								className="select-description"
								value={insertProductData.storeCity ?? ''}
								onChange={({ target: { value } }) =>
									value && setInsertProductData((prev) => ({ ...prev, storeCity: value as StoreCity }))
								}
							>
								<option value="">Select</option>
								{storeCityList.map((city) => (
									<option value={city} key={city}>
										{city}
									</option>
								))}
							</select>
							<span className="arrow-down" aria-hidden style={dropdownArrowStyle} />
						</Stack>
						<Stack className="price-year-after-price">
							<Typography className="title">Store address</Typography>
							<input
								type="text"
								className="description-input"
								placeholder="Store address"
								value={insertProductData.storeAddress}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, storeAddress: value }))
								}
							/>
						</Stack>
					</Stack>

					<Stack className="config-row">
						<Stack className="price-year-after-price">
							<Typography className="title">Brand</Typography>
							<input
								type="text"
								className="description-input"
								placeholder="e.g. Apple, Samsung"
								value={insertProductData.brand ?? ''}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, brand: value }))
								}
							/>
						</Stack>
						<Stack className="price-year-after-price">
							<Typography className="title">Model</Typography>
							<input
								type="text"
								className="description-input"
								placeholder="e.g. MacBook Pro 14"
								value={insertProductData.model ?? ''}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, model: value }))
								}
							/>
						</Stack>
						<Stack className="price-year-after-price">
							<Typography className="title">SKU</Typography>
							<input
								type="text"
								className="description-input"
								placeholder="Stock keeping unit (optional)"
								value={insertProductData.sku ?? ''}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, sku: value }))
								}
							/>
						</Stack>
					</Stack>

					<Stack className="config-row">
						<Stack className="price-year-after-price" sx={{ position: 'relative' }}>
							<Typography className="title">Delivery Available</Typography>
							<select
								className={'select-description'}
								value={insertProductData.deliveryAvailable ? 'yes' : 'no'}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, deliveryAvailable: value === 'yes' }))
								}
							>
								<option value={'yes'}>Yes</option>
								<option value={'no'}>No</option>
							</select>
							<span className="arrow-down" aria-hidden style={dropdownArrowStyle} />
						</Stack>
						<Stack className="price-year-after-price" sx={{ position: 'relative' }}>
							<Typography className="title">Pickup Available</Typography>
							<select
								className={'select-description'}
								value={insertProductData.pickupAvailable ? 'yes' : 'no'}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, pickupAvailable: value === 'yes' }))
								}
							>
								<option value={'yes'}>Yes</option>
								<option value={'no'}>No</option>
							</select>
							<span className="arrow-down" aria-hidden style={dropdownArrowStyle} />
						</Stack>
					</Stack>

					<Stack className="config-row">
						<Stack className="price-year-after-price">
							<Typography className="title">Stock quantity</Typography>
							<input
								type="number"
								className="description-input"
								placeholder="0"
								min={0}
								value={insertProductData.stockQty || ''}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, stockQty: Math.max(0, Number(value) || 0) }))
								}
							/>
						</Stack>
						<Stack className="price-year-after-price" sx={{ position: 'relative' }}>
							<Typography className="title">Warranty (months)</Typography>
							<select
								className={'select-description'}
								value={insertProductData.warrantyMonths ?? ''}
								onChange={({ target: { value } }) =>
									setInsertProductData((prev) => ({ ...prev, warrantyMonths: Number(value) || 0 }))
								}
							>
								<option value="">Select</option>
								{[0, 6, 12, 24, 36, 48, 60].map((months) => (
									<option value={months} key={months}>{months} mo</option>
								))}
							</select>
							<span className="arrow-down" aria-hidden style={dropdownArrowStyle} />
						</Stack>
					</Stack>

					<Stack className="config-column" sx={{ gap: 1, mb: 2 }}>
						<Typography className="title">Specs (e.g. storage: 512GB SSD, CPU: Apple M3)</Typography>
						{Object.entries(insertProductData.specs ?? {}).map(([name, value]) => (
							<Stack key={name} direction="row" alignItems="center" gap={1} sx={{ flexWrap: 'wrap' }}>
								<input
									type="text"
									className="description-input"
									placeholder="Field name"
									value={name}
									style={{ minWidth: 120, flex: 1 }}
									readOnly
									title={name}
								/>
								<input
									type="text"
									className="description-input"
									placeholder="Value"
									value={typeof value === 'string' ? value : JSON.stringify(value)}
									style={{ minWidth: 140, flex: 1 }}
									onChange={(e) => {
										const newVal = e.target.value;
										setInsertProductData((prev) => ({
											...prev,
											specs: { ...prev.specs, [name]: newVal },
										}));
									}}
								/>
								<Button
									size="small"
									variant="outlined"
									color="error"
									onClick={() => {
										setInsertProductData((prev) => {
											const next = { ...prev.specs };
											delete next[name];
											return { ...prev, specs: next };
										});
									}}
								>
									Remove
								</Button>
							</Stack>
						))}
						<Stack direction="row" alignItems="center" gap={1} sx={{ flexWrap: 'wrap' }}>
							<input
								type="text"
								id="new-spec-name"
								className="description-input"
								placeholder="Field name (e.g. storage)"
								style={{ minWidth: 120, flex: 1 }}
							/>
							<input
								type="text"
								id="new-spec-value"
								className="description-input"
								placeholder="Value (e.g. 512GB SSD)"
								style={{ minWidth: 140, flex: 1 }}
								onKeyDown={(e) => {
									if (e.key === 'Enter') {
										const nameInput = document.getElementById('new-spec-name') as HTMLInputElement;
										const valueInput = document.getElementById('new-spec-value') as HTMLInputElement;
										const name = nameInput?.value?.trim();
										const value = valueInput?.value?.trim();
										if (name) {
											setInsertProductData((prev) => ({
												...prev,
												specs: { ...prev.specs, [name]: value ?? '' },
											}));
											nameInput.value = '';
											valueInput.value = '';
										}
									}
								}}
							/>
							<Button
								size="small"
								variant="outlined"
								onClick={() => {
									const nameInput = document.getElementById('new-spec-name') as HTMLInputElement;
									const valueInput = document.getElementById('new-spec-value') as HTMLInputElement;
									const name = nameInput?.value?.trim();
									const value = valueInput?.value?.trim();
									if (name) {
										setInsertProductData((prev) => ({
											...prev,
											specs: { ...prev.specs, [name]: value ?? '' },
										}));
										nameInput.value = '';
										valueInput.value = '';
									}
								}}
							>
								Add spec
							</Button>
						</Stack>
					</Stack>

					<Stack className="config-column">
						<Typography className="title">Description</Typography>
						<textarea
							className="description-text"
							value={insertProductData.productDesc ?? ''}
							onChange={({ target: { value } }) =>
								setInsertProductData((prev) => ({ ...prev, productDesc: value }))
							}
						/>
					</Stack>
					<Typography className="upload-title">Photos</Typography>
					<Stack className="images-box" sx={{ gap: '16px', mb: '0px' }}>
						<Stack
							className="upload-box"
							onDragOver={handleDragOver}
							onDrop={handleDrop}
							sx={{
								cursor: 'pointer',
								width: '100%',
								height: '260px',
								alignItems: 'center',
								justifyContent: 'center',
								gap: '14px',
								padding: 0,
								borderRadius: '12px',
								border: '1px dashed #1e3a5f',
								background: '#fff',
								boxSizing: 'border-box',
								transition: 'border-color 0.2s, background 0.2s',
								'&:hover': {
									borderColor: 'rgba(30, 58, 95, 0.95)',
									background: '#fbfdff',
								},
								'& svg': { opacity: 0.5, flexShrink: 0 },
							}}
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="121" height="120" viewBox="0 0 121 120" fill="none">
								<g clipPath="url(#clip0_7037_5336)">
									<path
										d="M68.9453 52.0141H52.9703C52.4133 52.0681 51.8511 52.005 51.32 51.8289C50.7888 51.6528 50.3004 51.3675 49.886 50.9914C49.4716 50.6153 49.1405 50.1567 48.9139 49.645C48.6874 49.1333 48.5703 48.5799 48.5703 48.0203C48.5703 47.4607 48.6874 46.9073 48.9139 46.3956C49.1405 45.884 49.4716 45.4253 49.886 45.0492C50.3004 44.6731 50.7888 44.3878 51.32 44.2117C51.8511 44.0356 52.4133 43.9725 52.9703 44.0266H68.9828C69.5397 43.9725 70.1019 44.0356 70.633 44.2117C71.1642 44.3878 71.6527 44.6731 72.067 45.0492C72.4814 45.4253 72.8125 45.884 73.0391 46.3956C73.2657 46.9073 73.3827 47.4607 73.3827 48.0203C73.3827 48.5799 73.2657 49.1333 73.0391 49.645C72.8125 50.1567 72.4814 50.6153 72.067 50.9914C71.6527 51.3675 71.1642 51.6528 70.633 51.8289C70.1019 52.005 69.5397 52.0681 68.9828 52.0141H68.9453Z"
										fill="#DDDDDD"
									/>
									<path
										d="M72.4361 65.0288L63.6236 57.0413C62.8704 56.3994 61.9132 56.0469 60.9236 56.0469C59.934 56.0469 58.9768 56.3994 58.2236 57.0413L49.4111 65.0288C48.6807 65.7585 48.2597 66.7415 48.2355 67.7736C48.2113 68.8057 48.5859 69.8074 49.2813 70.5704C49.9767 71.3335 50.9394 71.7991 51.9693 71.8705C52.9992 71.9419 54.017 71.6136 54.8111 70.9538L56.9111 69.0413V88.0163C57.0074 89.0088 57.4697 89.9298 58.208 90.6C58.9464 91.2701 59.9077 91.6414 60.9048 91.6414C61.9019 91.6414 62.8633 91.2701 63.6016 90.6C64.34 89.9298 64.8023 89.0088 64.8986 88.0163V69.0413L66.9986 70.9538C67.3823 71.3372 67.8398 71.6387 68.3434 71.8403C68.8469 72.0418 69.3861 72.1392 69.9284 72.1265C70.4706 72.1138 71.0046 71.9913 71.4982 71.7664C71.9918 71.5415 72.4346 71.2188 72.8 70.8179C73.1653 70.417 73.4456 69.9463 73.6239 69.434C73.8022 68.9217 73.8748 68.3786 73.8373 67.8375C73.7997 67.2965 73.6529 66.7686 73.4056 66.2858C73.1584 65.8031 72.8158 65.3755 72.3986 65.0288H72.4361Z"
										fill="#DDDDDD"
									/>
									<path
										d="M100.975 120.003C100.418 120.057 99.8558 119.994 99.3247 119.818C98.7935 119.642 98.3051 119.357 97.8907 118.98C97.4763 118.604 97.1452 118.146 96.9186 117.634C96.6921 117.122 96.575 116.569 96.575 116.009C96.575 115.45 96.6921 114.896 96.9186 114.385C97.1452 113.873 97.4763 113.414 97.8907 113.038C98.3051 112.662 98.7935 112.377 99.3247 112.201C99.8558 112.025 100.418 111.962 100.975 112.016C104.158 112.016 107.21 110.751 109.46 108.501C111.711 106.25 112.975 103.198 112.975 100.016V19.9906C112.975 16.808 111.711 13.7558 109.46 11.5053C107.21 9.25491 104.158 7.99063 100.975 7.99063H36.9624C36.4055 8.04466 35.8433 7.98159 35.3122 7.80547C34.781 7.62935 34.2926 7.34408 33.8782 6.96797C33.4638 6.59186 33.1327 6.13324 32.9061 5.62156C32.6796 5.10989 32.5625 4.55648 32.5625 3.99688C32.5625 3.43728 32.6796 2.88386 32.9061 2.37219C33.1327 1.86051 33.4638 1.40189 33.8782 1.02578C34.2926 0.649674 34.781 0.364397 35.3122 0.188277C35.8433 0.0121578 36.4055 -0.05091 36.9624 0.00312538H100.975C106.273 0.0130374 111.351 2.12204 115.097 5.86828C118.844 9.61451 120.953 14.6927 120.962 19.9906V100.016C120.953 105.314 118.844 110.392 115.097 114.138C111.351 117.884 106.273 119.993 100.975 120.003Z"
										fill="#DDDDDD"
									/>
									<path
										d="M84.9609 120.003H20.9484C15.6505 119.993 10.5723 117.884 6.82609 114.138C3.07985 110.392 0.97085 105.314 0.960938 100.016L0.960938 19.9906C0.97085 14.6927 3.07985 9.61451 6.82609 5.86828C10.5723 2.12204 15.6505 0.0130374 20.9484 0.00312538C21.5054 -0.05091 22.0676 0.0121578 22.5987 0.188277C23.1299 0.364397 23.6183 0.649674 24.0327 1.02578C24.4471 1.40189 24.7782 1.86051 25.0047 2.37219C25.2313 2.88386 25.3484 3.43728 25.3484 3.99688C25.3484 4.55648 25.2313 5.10989 25.0047 5.62156C24.7782 6.13324 24.4471 6.59186 24.0327 6.96797C23.6183 7.34408 23.1299 7.62935 22.5987 7.80547C22.0676 7.98159 21.5054 8.04466 20.9484 7.99063C17.7658 7.99063 14.7136 9.25491 12.4632 11.5053C10.2127 13.7558 8.94844 16.808 8.94844 19.9906V100.016C8.94844 103.198 10.2127 106.25 12.4632 108.501C14.7136 110.751 17.7658 112.016 20.9484 112.016H84.9609C85.5179 111.962 86.08 112.025 86.6112 112.201C87.1424 112.377 87.6308 112.662 88.0452 113.038C88.4595 113.414 88.7907 113.873 89.0172 114.385C89.2438 114.896 89.3609 115.45 89.3609 116.009C89.3609 116.569 89.2438 117.122 89.0172 117.634C88.7907 118.146 88.4595 118.604 88.0452 118.98C87.6308 119.357 87.1424 119.642 86.6112 119.818C86.08 119.994 85.5179 120.057 84.9609 120.003Z"
										fill="#DDDDDD"
									/>
									<path
										d="M28.9704 24.0031H20.9454C19.9529 23.9068 19.0319 23.4445 18.3617 22.7062C17.6916 21.9679 17.3203 21.0065 17.3203 20.0094C17.3203 19.0123 17.6916 18.0509 18.3617 17.3126C19.0319 16.5743 19.9529 16.1119 20.9454 16.0156H28.9704C29.9628 16.1119 30.8839 16.5743 31.554 17.3126C32.2242 18.0509 32.5954 19.0123 32.5954 20.0094C32.5954 21.0065 32.2242 21.9679 31.554 22.7062C30.8839 23.4445 29.9628 23.9068 28.9704 24.0031Z"
										fill="#DDDDDD"
									/>
									<path
										d="M76.9736 24.0016C76.4485 24.0065 75.9275 23.9074 75.4409 23.7098C74.9543 23.5123 74.5117 23.2203 74.1386 22.8507C73.7655 22.481 73.4693 22.0412 73.2672 21.5564C73.0651 21.0717 72.9611 20.5517 72.9611 20.0266C72.9537 19.2314 73.1827 18.452 73.619 17.7872C74.0554 17.1224 74.6794 16.6023 75.4119 16.2929C76.1444 15.9834 76.9524 15.8986 77.7332 16.0491C78.514 16.1997 79.2324 16.5789 79.7973 17.1385C80.3623 17.6981 80.7482 18.413 80.906 19.1924C81.0639 19.9717 80.9867 20.7804 80.6841 21.5158C80.3816 22.2512 79.8673 22.8801 79.2067 23.3226C78.546 23.7652 77.7688 24.0015 76.9736 24.0016Z"
										fill="#DDDDDD"
									/>
									<path
										d="M88.9736 24.0016C88.4485 24.0065 87.9275 23.9074 87.4409 23.7098C86.9543 23.5123 86.5117 23.2203 86.1386 22.8507C85.7655 22.481 85.4693 22.0412 85.2672 21.5564C85.0651 21.0717 84.9611 20.5517 84.9611 20.0266C84.9537 19.2314 85.1827 18.452 85.619 17.7872C86.0554 17.1224 86.6794 16.6023 87.4119 16.2929C88.1444 15.9834 88.9524 15.8986 89.7332 16.0491C90.514 16.1997 91.2324 16.5789 91.7974 17.1385C92.3623 17.6981 92.7482 18.413 92.9061 19.1924C93.0639 19.9717 92.9867 20.7804 92.6841 21.5158C92.3816 22.2512 91.8673 22.8801 91.2067 23.3226C90.5461 23.7652 89.7688 24.0015 88.9736 24.0016Z"
										fill="#DDDDDD"
									/>
									<path
										d="M100.974 24.0016C100.448 24.0065 99.9275 23.9074 99.4409 23.7098C98.9543 23.5123 98.5117 23.2203 98.1386 22.8507C97.7655 22.481 97.4693 22.0412 97.2672 21.5564C97.0651 21.0717 96.9611 20.5517 96.9611 20.0266C96.9537 19.2314 97.1827 18.452 97.619 17.7872C98.0554 17.1224 98.6794 16.6023 99.4119 16.2929C100.144 15.9834 100.952 15.8986 101.733 16.0491C102.514 16.1997 103.232 16.5789 103.797 17.1385C104.362 17.6981 104.748 18.413 104.906 19.1924C105.064 19.9717 104.987 20.7804 104.684 21.5158C104.382 22.2512 103.867 22.8801 103.207 23.3226C102.546 23.7652 101.769 24.0015 100.974 24.0016Z"
										fill="#DDDDDD"
									/>
								</g>
								<defs>
									<clipPath id="clip0_7037_5336">
										<rect width="120" height="120" fill="white" transform="translate(0.960938)" />
									</clipPath>
								</defs>
							</svg>
							<Stack
								className="text-box"
								sx={{
									alignItems: 'center',
									justifyContent: 'center',
									textAlign: 'center',
									maxWidth: '320px',
								}}
							>
								<Typography
									className="drag-title"
									sx={{ color: '#1e3a5f', fontSize: '17px', fontWeight: 600 }}
								>
									Drag and drop images here
								</Typography>
								<Typography
									className="format-title"
									sx={{ color: '#64748b', fontSize: '14px', fontWeight: 400, lineHeight: '26px' }}
								>
									Photos must be JPEG or PNG format and at least 2048×768
								</Typography>
							</Stack>
							<Button
								className="browse-button"
								variant="outlined"
								onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
									e.stopPropagation();
									inputRef.current?.click();
								}}
								sx={{
									width: '210px',
									borderRadius: '12px',
									border: '1px solid #1e3a5f',
									background: '#fff',
									boxShadow: 'none',
									padding: '16px 30px',
									minWidth: '0',
									color: '#1e3a5f',
									'&:hover': {
										background: 'rgba(30, 58, 95, 0.05)',
										borderColor: '#1e3a5f',
										boxShadow: 'none',
									},
									'& .browse-button-text': {
										color: '#1e3a5f',
										fontSize: '15px',
										fontWeight: 600,
										textTransform: 'none',
									},
									'& svg path': {
										fill: '#1e3a5f',
									},
								}}
							>
								<Typography className="browse-button-text">Browse Files</Typography>
								<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
									<g clipPath="url(#clip0_7309_3249)">
										<path
											d="M15.5556 0H5.7778C5.53214 0 5.33334 0.198792 5.33334 0.444458C5.33334 0.690125 5.53214 0.888917 5.7778 0.888917H14.4827L0.130219 15.2413C-0.0434062 15.415 -0.0434062 15.6962 0.130219 15.8698C0.21701 15.9566 0.33076 16 0.444469 16C0.558177 16 0.671885 15.9566 0.758719 15.8698L15.1111 1.51737V10.2222C15.1111 10.4679 15.3099 10.6667 15.5556 10.6667C15.8013 10.6667 16.0001 10.4679 16.0001 10.2222V0.444458C16 0.198792 15.8012 0 15.5556 0Z"
											fill="#181A20"
										/>
									</g>
									<defs>
										<clipPath id="clip0_7309_3249">
											<rect width="16" height="16" fill="white" />
										</clipPath>
									</defs>
								</svg>
							</Button>
							<input
								ref={inputRef}
								type="file"
								hidden
								onChange={(e) => {
									const f = e.target.files;
									if (f?.length) uploadImages(f);
								}}
								multiple
								accept="image/jpg, image/jpeg, image/png"
							/>
						</Stack>
						<Stack
							className="gallery-box"
							direction="row"
							flexWrap="wrap"
							gap={1.5}
							sx={{ gap: '14px', width: '100%', justifyContent: 'center' }}
						>
							{(insertProductData?.productImages ?? []).map((image: string, index: number) => (
								<Stack
									className="image-box"
									key={`${image}-${index}`}
									sx={{
										position: 'relative',
										width: '110px',
										height: '105px',
										overflow: 'hidden',
										borderRadius: '12px',
										background: '#f7fbff',
									}}
								>
									<img
										src={`${NEXT_PUBLIC_API_URL}/${image}`}
										alt=""
										style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
									/>
								</Stack>
							))}
						</Stack>
					</Stack>
					<Stack className="buttons-row">
						{isEditMode ? (
							<Button className="next-button" disabled={doDisabledCheck()} onClick={updateProductHandler}>
								<Typography className="next-button-text">Save</Typography>
							</Button>
						) : (
							<Button className="next-button" disabled={doDisabledCheck()} onClick={insertProductHandler}>
								<Typography className="next-button-text">Save</Typography>
							</Button>
						)}
					</Stack>
				</Stack>
			</div>
		</div>
	);
};

AddNewProducts.defaultProps = {
	initialValues: undefined,
};

export default AddNewProducts;

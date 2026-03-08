import React, { useCallback, useEffect, useState } from 'react';
import {
	Stack,
	Typography,
	Checkbox,
	Button,
	OutlinedInput,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
	Tooltip,
	IconButton,
} from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { StoreCity, ProductCategory } from '../../enums/product.enum';
import { ProductsInquiry } from '../../types/product/product.input';
import { useRouter } from 'next/router';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import RefreshIcon from '@mui/icons-material/Refresh';

const MenuProps = {
	PaperProps: {
		style: {
			maxHeight: '200px',
		},
	},
};

interface FilterType {
	searchFilter: ProductsInquiry;
	setSearchFilter: any;
	initialInput: ProductsInquiry;
}

const Filter = (props: FilterType) => {
	const { searchFilter, setSearchFilter, initialInput } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const [storeCityList, setStoreCityList] = useState<StoreCity[]>(Object.values(StoreCity));
	const [productCategoryList, setProductCategoryList] = useState<ProductCategory[]>(Object.values(ProductCategory));
	const [searchText, setSearchText] = useState<string>('');
	const [showMore, setShowMore] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (searchFilter?.search?.storeCityList?.length == 0) {
			delete searchFilter.search.storeCityList;
			setShowMore(false);
			router
				.push(
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
						},
					})}`,
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
						},
					})}`,
					{ scroll: false },
				)
				.then();
		}

		if (searchFilter?.search?.categoryList?.length == 0) {
			delete searchFilter.search.categoryList;
			router
				.push(
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
						},
					})}`,
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
						},
					})}`,
					{ scroll: false },
				)
				.then();
		}

		if (
			searchFilter?.search?.warrantyRange != null &&
			searchFilter?.search?.warrantyRange?.min == null &&
			searchFilter?.search?.warrantyRange?.max == null
		) {
			delete searchFilter.search.warrantyRange;
			router
				.push(
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
						},
					})}`,
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
						},
					})}`,
					{ scroll: false },
				)
				.then();
		}

		if (searchFilter?.search?.storeCityList?.length) setShowMore(true);
	}, [searchFilter]);

	/** HANDLERS **/
	const storeCitySelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			try {
				const isChecked = e.target.checked;
				const value = e.target.value as StoreCity;
				const currentList = searchFilter?.search?.storeCityList || [];
				if (isChecked) {
					await router.push(
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: { ...searchFilter.search, storeCityList: [...currentList, value] },
						})}`,
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: { ...searchFilter.search, storeCityList: [...currentList, value] },
						})}`,
						{ scroll: false },
					);
				} else {
					await router.push(
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: {
								...searchFilter.search,
								storeCityList: currentList.filter((item) => item !== value),
							},
						})}`,
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: {
								...searchFilter.search,
								storeCityList: currentList.filter((item) => item !== value),
							},
						})}`,
						{ scroll: false },
					);
				}
			} catch (err: any) {
				console.error('storeCitySelectHandler:', err);
			}
		},
		[searchFilter, router],
	);

	const categorySelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			try {
				const isChecked = e.target.checked;
				const value = e.target.value as ProductCategory;
				const currentList = searchFilter?.search?.categoryList || [];
				if (isChecked) {
					await router.push(
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: { ...searchFilter.search, categoryList: [...currentList, value] },
						})}`,
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: { ...searchFilter.search, categoryList: [...currentList, value] },
						})}`,
						{ scroll: false },
					);
				} else {
					await router.push(
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: {
								...searchFilter.search,
								categoryList: currentList.filter((item) => item !== value),
							},
						})}`,
						`/product?input=${JSON.stringify({
							...searchFilter,
							search: {
								...searchFilter.search,
								categoryList: currentList.filter((item) => item !== value),
							},
						})}`,
						{ scroll: false },
					);
				}
			} catch (err: any) {
				console.error('categorySelectHandler:', err);
			}
		},
		[searchFilter, router],
	);

	const deliveryPickupSelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>, option: 'pickup' | 'delivery') => {
			try {
				const checked = e.target.checked;
				await router.push(
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
							...(option === 'pickup' ? { pickupAvailable: checked || undefined } : { deliveryAvailable: checked || undefined }),
						},
					})}`,
					`/product?input=${JSON.stringify({
						...searchFilter,
						search: {
							...searchFilter.search,
							...(option === 'pickup' ? { pickupAvailable: checked || undefined } : { deliveryAvailable: checked || undefined }),
						},
					})}`,
					{ scroll: false },
				);
			} catch (err: any) {
				console.error('deliveryPickupSelectHandler:', err);
			}
		},
		[searchFilter, router],
	);

	const WARRANTY_MONTHS_OPTIONS = [0, 6, 12, 24, 36, 48, 60];

	const warrantyRangeHandler = useCallback(
		async (e: any, type: 'min' | 'max') => {
			const value = Number(e.target.value);
			const current = searchFilter?.search?.warrantyRange || {};
			await router.push(
				`/product?input=${JSON.stringify({
					...searchFilter,
					search: {
						...searchFilter.search,
						warrantyRange: { ...current, [type]: value },
					},
				})}`,
				`/product?input=${JSON.stringify({
					...searchFilter,
					search: {
						...searchFilter.search,
						warrantyRange: { ...current, [type]: value },
					},
				})}`,
				{ scroll: false },
			);
		},
		[searchFilter, router],
	);

	const priceRangeHandler = useCallback(
		async (value: number, type: 'min' | 'max') => {
			const current = searchFilter?.search?.priceRange || {};
			await router.push(
				`/product?input=${JSON.stringify({
					...searchFilter,
					search: {
						...searchFilter.search,
						priceRange: { ...current, [type]: value },
					},
				})}`,
				`/product?input=${JSON.stringify({
					...searchFilter,
					search: {
						...searchFilter.search,
						priceRange: { ...current, [type]: value },
					},
				})}`,
				{ scroll: false },
			);
		},
		[searchFilter, router],
	);

	const refreshHandler = async () => {
		try {
			setSearchText('');
			await router.push(
				`/product?input=${JSON.stringify(initialInput)}`,
				`/product?input=${JSON.stringify(initialInput)}`,
				{ scroll: false },
			);
		} catch (err: any) {
			console.error('refreshHandler:', err);
		}
	};

	if (device === 'mobile') {
		return <div>PRODUCTS FILTER</div>;
	} else {
		return (
			<Stack className={'filter-main'}>
				<Stack className={'find-your-home'} mb={'40px'}>
					<Typography className={'title-main'}>Find Your Product</Typography>
					<Stack className={'input-box'}>
						<OutlinedInput
							value={searchText}
							type={'text'}
							className={'search-input'}
							placeholder={'Brand, model, or keyword...'}
							onChange={(e: any) => setSearchText(e.target.value)}
							onKeyDown={(event: any) => {
								if (event.key == 'Enter') {
									setSearchFilter({
										...searchFilter,
										search: { ...searchFilter.search, text: searchText },
									});
								}
							}}
							endAdornment={
								<>
									<CancelRoundedIcon
										onClick={() => {
											setSearchText('');
											setSearchFilter({
												...searchFilter,
												search: { ...searchFilter.search, text: '' },
											});
										}}
									/>
								</>
							}
						/>
						<img src={'/img/icons/search_icon.png'} alt={''} />
						<Tooltip title="Reset">
							<IconButton onClick={refreshHandler}>
								<RefreshIcon />
							</IconButton>
						</Tooltip>
					</Stack>
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<p className={'title'} style={{ textShadow: '0px 3px 4px #b9b9b9' }}>
						Location
					</p>
					<Stack
						className={'filter-location'}
						style={{ height: showMore ? '253px' : '115px' }}
						onMouseEnter={() => setShowMore(true)}
						onMouseLeave={() => {
							if (!searchFilter?.search?.storeCityList?.length) {
								setShowMore(false);
							}
						}}
					>
						{storeCityList.map((city: StoreCity) => (
							<Stack className={'input-box'} key={city}>
								<Checkbox
									id={city}
									className="filter-checkbox"
									color="default"
									size="small"
									value={city}
									checked={(searchFilter?.search?.storeCityList || []).includes(city)}
									onChange={storeCitySelectHandler}
								/>
								<label htmlFor={city} style={{ cursor: 'pointer' }}>
									<Typography className="filter-label">{city}</Typography>
								</label>
							</Stack>
						))}
					</Stack>
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Category</Typography>
					{productCategoryList.map((category: ProductCategory) => (
						<Stack className={'input-box'} key={category}>
							<Checkbox
								id={category}
								className="filter-checkbox"
								color="default"
								size="small"
								value={category}
								onChange={categorySelectHandler}
								checked={(searchFilter?.search?.categoryList || []).includes(category)}
							/>
							<label htmlFor={category} style={{ cursor: 'pointer' }}>
								<Typography className="filter-label">{category}</Typography>
							</label>
						</Stack>
					))}
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Delivery & Pickup</Typography>
					<Stack className={'input-box'}>
						<Checkbox
							id="pickup"
							className="filter-checkbox"
							color="default"
							size="small"
							checked={!!searchFilter?.search?.pickupAvailable}
							onChange={(e) => deliveryPickupSelectHandler(e, 'pickup')}
						/>
						<label htmlFor="pickup" style={{ cursor: 'pointer' }}>
							<Typography className="filter-label">Pickup available</Typography>
						</label>
					</Stack>
					<Stack className={'input-box'}>
						<Checkbox
							id="delivery"
							className="filter-checkbox"
							color="default"
							size="small"
							checked={!!searchFilter?.search?.deliveryAvailable}
							onChange={(e) => deliveryPickupSelectHandler(e, 'delivery')}
						/>
						<label htmlFor="delivery" style={{ cursor: 'pointer' }}>
							<Typography className="filter-label">Delivery available</Typography>
						</label>
					</Stack>
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Warranty (months)</Typography>
					<Stack className="square-year-input">
						<FormControl>
							<InputLabel id="warranty-min-label">Min</InputLabel>
							<Select
								labelId="warranty-min-label"
								id="warranty-min"
								value={searchFilter?.search?.warrantyRange?.min ?? 0}
								label="Min"
								onChange={(e) => warrantyRangeHandler(e, 'min')}
								MenuProps={MenuProps}
							>
								{WARRANTY_MONTHS_OPTIONS.map((months) => (
									<MenuItem
										value={months}
										disabled={(searchFilter?.search?.warrantyRange?.max ?? 60) < months}
										key={months}
									>
										{months}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						<div className="central-divider" />
						<FormControl>
							<InputLabel id="warranty-max-label">Max</InputLabel>
							<Select
								labelId="warranty-max-label"
								id="warranty-max"
								value={searchFilter?.search?.warrantyRange?.max ?? 60}
								label="Max"
								onChange={(e) => warrantyRangeHandler(e, 'max')}
								MenuProps={MenuProps}
							>
								{WARRANTY_MONTHS_OPTIONS.map((months) => (
									<MenuItem
										value={months}
										disabled={(searchFilter?.search?.warrantyRange?.min ?? 0) > months}
										key={months}
									>
										{months}
									</MenuItem>
								))}
							</Select>
						</FormControl>
					</Stack>
				</Stack>
				<Stack className={'find-your-home'}>
					<Typography className={'title'}>Price Range</Typography>
					<Stack className="square-year-input">
						<input
							type="number"
							placeholder="$ min"
							min={0}
							value={searchFilter?.search?.priceRange?.min ?? ''}
							onChange={(e) => {
								const v = Number(e.target.value);
								if (!Number.isNaN(v) && v >= 0) priceRangeHandler(v, 'min');
							}}
						/>
						<div className="central-divider" />
						<input
							type="number"
							placeholder="$ max"
							min={0}
							value={searchFilter?.search?.priceRange?.max ?? ''}
							onChange={(e) => {
								const v = Number(e.target.value);
								if (!Number.isNaN(v) && v >= 0) priceRangeHandler(v, 'max');
							}}
						/>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

export default Filter;

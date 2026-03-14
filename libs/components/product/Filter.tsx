import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
	Box,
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
	InputAdornment,
} from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { StoreCity, ProductCategory } from '../../enums/product.enum';
import { ProductSearchInput, ProductsInquiry } from '../../types/product/product.input';
import { useRouter } from 'next/router';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import RefreshIcon from '@mui/icons-material/Refresh';

const MenuProps = {
	PaperProps: {
		style: { maxHeight: '200px' },
		sx: {
			backgroundColor: '#ffffff',
			boxShadow: '0 4px 20px rgba(24, 26, 32, 0.12)',
			'& .MuiMenuItem-root': {
				color: '#181a20',
			},
			'& .MuiMenuItem-root.Mui-disabled': {
				color: 'rgba(24, 26, 32, 0.5)',
			},
			'& .MuiMenuItem-root.Mui-selected': {
				backgroundColor: 'rgba(30, 58, 95, 0.12)',
				color: '#1e3a5f',
			},
			'& .MuiMenuItem-root.Mui-selected:hover': {
				backgroundColor: 'rgba(30, 58, 95, 0.18)',
			},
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
	const [locationHover, setLocationHover] = useState<boolean>(false);

	/** LIFECYCLES **/
	// Sync URL when empty filter keys should be removed (immutable update)
	useEffect(() => {
		const search = searchFilter?.search ?? {};
		const nextSearch: ProductSearchInput = { ...search };
		let changed = false;
		if (Array.isArray(nextSearch.storeCityList) && nextSearch.storeCityList.length === 0) {
			delete nextSearch.storeCityList;
			changed = true;
		}
		if (Array.isArray(nextSearch.categoryList) && nextSearch.categoryList.length === 0) {
			delete nextSearch.categoryList;
			changed = true;
		}
		const wr = nextSearch.warrantyRange;
		if (wr != null && wr.min == null && wr.max == null) {
			delete nextSearch.warrantyRange;
			changed = true;
		}
		if (changed) {
			const nextFilter: ProductsInquiry = { ...searchFilter, search: nextSearch, page: 1 };
			setSearchFilter(nextFilter);
			router
				.push(
					`/product?input=${JSON.stringify(nextFilter)}`,
					`/product?input=${JSON.stringify(nextFilter)}`,
					{ scroll: false },
				)
				.then();
		}
	}, [searchFilter]);

	// Sync local search text from URL/filter when they change (e.g. back navigation or refresh)
	useEffect(() => {
		const text = searchFilter?.search?.text ?? '';
		setSearchText(typeof text === 'string' ? text : '');
	}, [searchFilter?.search?.text]);

	/** HANDLERS **/
	const applySearch = useCallback(
		async (text: string) => {
			const trimmed = (text ?? '').trim();
			const currentSearch = searchFilter?.search ?? {};
			const nextSearch: ProductSearchInput = { ...currentSearch };
			if (trimmed) nextSearch.text = trimmed;
			else delete nextSearch.text;
			const nextFilter: ProductsInquiry = {
				...searchFilter,
				search: nextSearch,
				page: 1,
			};
			setSearchFilter(nextFilter);
			setSearchText(trimmed);
			await router.push(
				`/product?input=${JSON.stringify(nextFilter)}`,
				`/product?input=${JSON.stringify(nextFilter)}`,
				{ scroll: false },
			);
		},
		[searchFilter, router, setSearchFilter],
	);

	const searchSubmitHandler = useCallback(() => {
		applySearch(searchText);
	}, [searchText, applySearch]);

	const clearSearchHandler = useCallback(() => {
		setSearchText('');
		applySearch('');
	}, [applySearch]);

	// Apply filter update: build search per ProductSearchInput, set page 1, push URL and parent state
	const applyFilter = useCallback(
		async (nextSearch: ProductSearchInput) => {
			const nextFilter: ProductsInquiry = {
				...searchFilter,
				search: { ...nextSearch },
				page: 1,
			};
			setSearchFilter(nextFilter);
			await router.push(
				`/product?input=${JSON.stringify(nextFilter)}`,
				`/product?input=${JSON.stringify(nextFilter)}`,
				{ scroll: false },
			);
		},
		[searchFilter, router, setSearchFilter],
	);

	const currentSearch = useMemo(() => searchFilter?.search ?? {}, [searchFilter?.search]);

	const storeCitySelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			try {
				const isChecked = e.target.checked;
				const value = e.target.value as StoreCity;
				const currentList = currentSearch.storeCityList ?? [];
				const nextList = isChecked ? [...currentList, value] : currentList.filter((item) => item !== value);
				const nextSearch: ProductSearchInput = { ...currentSearch };
				if (nextList.length) nextSearch.storeCityList = nextList;
				else delete nextSearch.storeCityList;
				await applyFilter(nextSearch);
			} catch (err: any) {
				console.error('storeCitySelectHandler:', err);
			}
		},
		[currentSearch, applyFilter],
	);

	const categorySelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			try {
				const isChecked = e.target.checked;
				const value = e.target.value as ProductCategory;
				const currentList = currentSearch.categoryList ?? [];
				const nextList = isChecked ? [...currentList, value] : currentList.filter((item) => item !== value);
				const nextSearch: ProductSearchInput = { ...currentSearch };
				if (nextList.length) nextSearch.categoryList = nextList;
				else delete nextSearch.categoryList;
				await applyFilter(nextSearch);
			} catch (err: any) {
				console.error('categorySelectHandler:', err);
			}
		},
		[currentSearch, applyFilter],
	);

	const deliveryPickupSelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>, option: 'pickup' | 'delivery') => {
			try {
				const checked = e.target.checked;
				const nextSearch: ProductSearchInput = { ...currentSearch };
				if (option === 'pickup') {
					if (checked) nextSearch.pickupAvailable = true;
					else delete nextSearch.pickupAvailable;
				} else {
					if (checked) nextSearch.deliveryAvailable = true;
					else delete nextSearch.deliveryAvailable;
				}
				await applyFilter(nextSearch);
			} catch (err: any) {
				console.error('deliveryPickupSelectHandler:', err);
			}
		},
		[currentSearch, applyFilter],
	);

	const inStockOnlySelectHandler = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			try {
				const checked = e.target.checked;
				const nextSearch: ProductSearchInput = { ...currentSearch };
				if (checked) nextSearch.inStockOnly = true;
				else delete nextSearch.inStockOnly;
				await applyFilter(nextSearch);
			} catch (err: any) {
				console.error('inStockOnlySelectHandler:', err);
			}
		},
		[currentSearch, applyFilter],
	);

	const WARRANTY_MONTHS_OPTIONS = [0, 6, 12, 24, 36, 48, 60];

	const PRICE_MIN_WON = 30000;
	const PRICE_MAX_WON = 8000000;
	const PRICE_OPTIONS_WON = [
		30000, 50000, 100000, 200000, 300000, 500000, 700000,
		1000000, 1500000, 2000000, 3000000, 4000000, 5000000, 6000000, 7000000, 8000000,
	];
	const formatPrice = (n: number) => `₩${n.toLocaleString()}`;

	const warrantyRangeHandler = useCallback(
		async (e: any, type: 'min' | 'max') => {
			const value = Number(e.target.value);
			const current = currentSearch.warrantyRange ?? {};
			const warrantyRange = { ...current, [type]: value };
			const nextSearch: ProductSearchInput = { ...currentSearch, warrantyRange };
			if (warrantyRange.min == null && warrantyRange.max == null) delete nextSearch.warrantyRange;
			await applyFilter(nextSearch);
		},
		[currentSearch, applyFilter],
	);

	const priceRangeHandler = useCallback(
		async (e: { target: { value: unknown } }, type: 'min' | 'max') => {
			const raw = e.target.value;
			const value = raw === '' || raw === undefined ? undefined : Number(raw);
			const current = currentSearch.priceRange ?? {};
			let applied: number | undefined = value;
			if (typeof value === 'number' && !Number.isNaN(value)) {
				applied = Math.max(PRICE_MIN_WON, Math.min(PRICE_MAX_WON, value));
				if (type === 'min' && current.max != null && applied > current.max) applied = current.max;
				if (type === 'max' && current.min != null && applied < current.min) applied = current.min;
			}
			const priceRange = { ...current, [type]: applied };
			const nextSearch: ProductSearchInput = { ...currentSearch, priceRange };
			if (priceRange.min == null && priceRange.max == null) delete nextSearch.priceRange;
			await applyFilter(nextSearch);
		},
		[currentSearch, applyFilter],
	);

	const refreshHandler = async () => {
		try {
			setSearchText('');
			setSearchFilter({ ...initialInput });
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
				<Stack className={'filter-search-block'} mb={'40px'}>
					<Typography className={'title-main'}>Refine your search</Typography>
					<Stack className={'search-field-wrap'}>
						<OutlinedInput
							value={searchText}
							type="text"
							className="search-input"
							placeholder="Brand, model, or keyword"
							onChange={(e) => setSearchText(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									searchSubmitHandler();
								}
							}}
							startAdornment={
								<InputAdornment position="start" sx={{ color: '#64748b', mr: 0 }}>
									<SearchRoundedIcon sx={{ fontSize: 22 }} />
								</InputAdornment>
							}
							endAdornment={
								<InputAdornment position="end" sx={{ gap: 0.5 }}>
									{searchText ? (
										<Tooltip title="Clear search">
											<IconButton
												aria-label="Clear search"
												size="small"
												onClick={clearSearchHandler}
												sx={{ color: '#64748b', p: 0.5, '&:hover': { color: '#181a20' } }}
											>
												<ClearRoundedIcon sx={{ fontSize: 20 }} />
											</IconButton>
										</Tooltip>
									) : null}
									<Tooltip title="Reset all filters">
										<IconButton
											aria-label="Reset filters"
											size="small"
											onClick={refreshHandler}
											sx={{ color: '#64748b', p: 0.5, '&:hover': { color: '#181a20' } }}
										>
											<RefreshIcon sx={{ fontSize: 20 }} />
										</IconButton>
									</Tooltip>
								</InputAdornment>
							}
							sx={{
								'& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(24, 26, 32, 0.12)' },
								'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(24, 26, 32, 0.2)' },
								'&.Mui-focused .MuiOutlinedInput-notchedOutline': {
									borderWidth: '1px',
									borderColor: '#1e3a5f',
								},
							}}
						/>
						<Button
							className="search-submit-btn"
							variant="contained"
							size="medium"
							onClick={searchSubmitHandler}
							startIcon={<SearchRoundedIcon sx={{ fontSize: 18 }} />}
							sx={{
								flexShrink: 0,
								textTransform: 'none',
								fontWeight: 600,
								fontSize: '14px',
								borderRadius: '10px',
								px: 2,
								color: '#fff',
								boxShadow: '0 2px 8px rgba(30, 58, 95, 0.25)',
								'&:hover': { boxShadow: '0 4px 12px rgba(30, 58, 95, 0.3)', color: '#fff' },
								'& .MuiButton-startIcon': { color: '#fff' },
							}}
						>
							Apply search
						</Button>
					</Stack>
				</Stack>
				<Stack
					className={'find-your-home'}
					mb={'30px'}
					onMouseEnter={() => setLocationHover(true)}
					onMouseLeave={() => setLocationHover(false)}
				>
					<Typography className={'title'}>Store location</Typography>
					<Stack
						className={'filter-location'}
						style={{
							height: locationHover ? 'auto' : '140px',
							overflow: 'hidden',
							transition: 'height 0.3s ease',
						}}
					>
						{storeCityList.map((city: StoreCity) => (
							<Stack className={'input-box'} key={city} component="label" htmlFor={city}>
								<Box className="filter-checkbox-wrap">
									<Checkbox
										id={city}
										className="filter-checkbox"
										color="default"
										size="small"
										value={city}
										checked={(searchFilter?.search?.storeCityList || []).includes(city)}
										onChange={storeCitySelectHandler}
									/>
								</Box>
								<Typography className="filter-label" component="span">{city}</Typography>
							</Stack>
						))}
					</Stack>
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Product category</Typography>
					{productCategoryList.map((category: ProductCategory) => (
						<Stack className={'input-box'} key={category} component="label" htmlFor={category}>
							<Box className="filter-checkbox-wrap">
								<Checkbox
									id={category}
									className="filter-checkbox"
									color="default"
									size="small"
									value={category}
									onChange={categorySelectHandler}
									checked={(searchFilter?.search?.categoryList || []).includes(category)}
								/>
							</Box>
							<Typography className="filter-label" component="span">{category}</Typography>
						</Stack>
					))}
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Delivery options</Typography>
					<Stack className={'input-box'} component="label" htmlFor="pickup">
						<Box className="filter-checkbox-wrap">
							<Checkbox
								id="pickup"
								className="filter-checkbox"
								color="default"
								size="small"
								checked={!!searchFilter?.search?.pickupAvailable}
								onChange={(e) => deliveryPickupSelectHandler(e, 'pickup')}
							/>
						</Box>
						<Typography className="filter-label" component="span">In-store pickup</Typography>
					</Stack>
					<Stack className={'input-box'} component="label" htmlFor="delivery">
						<Box className="filter-checkbox-wrap">
							<Checkbox
								id="delivery"
								className="filter-checkbox"
								color="default"
								size="small"
								checked={!!searchFilter?.search?.deliveryAvailable}
								onChange={(e) => deliveryPickupSelectHandler(e, 'delivery')}
							/>
						</Box>
						<Typography className="filter-label" component="span">Shipped to you</Typography>
					</Stack>
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Stock</Typography>
					<Stack className={'input-box'} component="label" htmlFor="inStockOnly">
						<Box className="filter-checkbox-wrap">
							<Checkbox
								id="inStockOnly"
								className="filter-checkbox"
								color="default"
								size="small"
								checked={!!searchFilter?.search?.inStockOnly}
								onChange={inStockOnlySelectHandler}
							/>
						</Box>
						<Typography className="filter-label" component="span">In stock only</Typography>
					</Stack>
				</Stack>
				<Stack className={'find-your-home'} mb={'30px'}>
					<Typography className={'title'}>Warranty</Typography>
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
					<Typography className={'title'}>Price range</Typography>
					<Stack className="square-year-input">
						<FormControl>
							<InputLabel id="price-min-label">Min</InputLabel>
							<Select
								labelId="price-min-label"
								id="price-min"
								value={searchFilter?.search?.priceRange?.min ?? PRICE_MIN_WON}
								label="Min"
								onChange={(e) => priceRangeHandler(e, 'min')}
								MenuProps={MenuProps}
							>
								{PRICE_OPTIONS_WON.map((price) => (
									<MenuItem
										value={price}
										disabled={(searchFilter?.search?.priceRange?.max ?? PRICE_MAX_WON) < price}
										key={price}
									>
										{formatPrice(price)}
									</MenuItem>
								))}
							</Select>
						</FormControl>
						<div className="central-divider" />
						<FormControl>
							<InputLabel id="price-max-label">Max</InputLabel>
							<Select
								labelId="price-max-label"
								id="price-max"
								value={searchFilter?.search?.priceRange?.max ?? PRICE_MAX_WON}
								label="Max"
								onChange={(e) => priceRangeHandler(e, 'max')}
								MenuProps={MenuProps}
							>
								{PRICE_OPTIONS_WON.map((price) => (
									<MenuItem
										value={price}
										disabled={(searchFilter?.search?.priceRange?.min ?? PRICE_MIN_WON) > price}
										key={price}
									>
										{formatPrice(price)}
									</MenuItem>
								))}
							</Select>
						</FormControl>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

export default Filter;

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Stack, Box, Modal, Divider, Button } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { StoreCity, ProductCategory } from '../../enums/product.enum';
import { ProductsInquiry } from '../../types/product/product.input';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

const style = {
	position: 'absolute' as 'absolute',
	top: '50%',
	left: '50%',
	transform: 'translate(-50%, -50%)',
	width: 'auto',
	bgcolor: 'background.paper',
	borderRadius: '12px',
	outline: 'none',
	boxShadow: 24,
};

const MenuProps = {
	PaperProps: {
		style: {
			maxHeight: '200px',
		},
	},
};

interface HeaderFilterProps {
	initialInput: ProductsInquiry;
}

const HeaderFilter = (props: HeaderFilterProps) => {
	const { initialInput } = props;
	const device = useDeviceDetect();
	const { t } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState<ProductsInquiry>(initialInput);

	const locationRef: any = useRef();
	const typeRef: any = useRef();
	const router = useRouter();

	const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);
	const [openLocation, setOpenLocation] = useState(false);
	const [openType, setOpenType] = useState(false);

	// Fixed: Using the new Electronics Enums
	const [storeCities] = useState<StoreCity[]>(Object.values(StoreCity));
	const [productCategories] = useState<ProductCategory[]>(Object.values(ProductCategory));

	/** LIFECYCLES **/
	useEffect(() => {
		const clickHandler = (event: MouseEvent) => {
			if (locationRef?.current && !locationRef.current.contains(event.target)) {
				setOpenLocation(false);
			}
			if (typeRef?.current && !typeRef.current.contains(event.target)) {
				setOpenType(false);
			}
		};

		document.addEventListener('mousedown', clickHandler);
		return () => {
			document.removeEventListener('mousedown', clickHandler);
		};
	}, []);

	/** HANDLERS **/
	const advancedFilterHandler = (status: boolean) => {
		setOpenLocation(false);
		setOpenType(false);
		setOpenAdvancedFilter(status);
	};

	const locationStateChangeHandler = () => {
		setOpenLocation((prev) => !prev);
		setOpenType(false);
	};

	const typeStateChangeHandler = () => {
		setOpenType((prev) => !prev);
		setOpenLocation(false);
	};

	const storeCitySelectHandler = useCallback(
		async (value: StoreCity) => {
			try {
				setSearchFilter((prev) => ({
					...prev,
					search: {
						...prev.search,
						storeCityList: [value],
					},
				}));
				typeStateChangeHandler();
			} catch (err: any) {
				console.log('ERROR, storeCitySelectHandler:', err);
			}
		},
		[]
	);

	const productCategorySelectHandler = useCallback(
		async (value: ProductCategory) => {
			try {
				setSearchFilter((prev) => ({
					...prev,
					search: {
						...prev.search,
						categoryList: [value],
					},
				}));
				setOpenType(false);
			} catch (err: any) {
				console.log('ERROR, productCategorySelectHandler:', err);
			}
		},
		[]
	);

	const resetFilterHandler = () => {
		setSearchFilter(initialInput);
	};

	const pushSearchHandler = async () => {
		try {
			const filterCopy = { ...searchFilter };

			if (filterCopy?.search?.storeCityList?.length === 0) {
				delete filterCopy.search.storeCityList;
			}
			if (filterCopy?.search?.categoryList?.length === 0) {
				delete filterCopy.search.categoryList;
			}

			// Changed router push path to /product instead of /property
			await router.push(
				`/product?input=${JSON.stringify(filterCopy)}`,
				`/product?input=${JSON.stringify(filterCopy)}`,
			);
		} catch (err: any) {
			console.log('ERROR, pushSearchHandler:', err);
		}
	};

	if (device === 'mobile') {
		return <div>HEADER FILTER MOBILE</div>;
	} else {
		return (
			<>
				<Stack className={'search-box'}>
					<Stack className={'select-box'}>
						<Box component={'div'} className={`box ${openLocation ? 'on' : ''}`} onClick={locationStateChangeHandler}>
							<span>{searchFilter?.search?.storeCityList ? searchFilter?.search?.storeCityList[0] : t('City')} </span>
							<ExpandMoreIcon />
						</Box>
						<Box className={`box ${openType ? 'on' : ''}`} onClick={typeStateChangeHandler}>
							<span> {searchFilter?.search?.categoryList ? searchFilter?.search?.categoryList[0] : t('Category')} </span>
							<ExpandMoreIcon />
						</Box>
					</Stack>
					<Stack className={'search-box-other'}>
						<Box className={'advanced-filter'} onClick={() => advancedFilterHandler(true)}>
							<img src="/img/icons/tune.svg" alt="" />
							<span>{t('Advanced')}</span>
						</Box>
						<Box className={'search-btn'} onClick={pushSearchHandler}>
							<img src="/img/icons/search_white.svg" alt="" />
						</Box>
					</Stack>

					{/* DROPDOWN MENUS */}
					<div className={`filter-location ${openLocation ? 'on' : ''}`} ref={locationRef}>
						{storeCities.map((city: StoreCity) => {
							return (
								<div onClick={() => storeCitySelectHandler(city)} key={city}>
									<img src={`/img/banner/cities/${city.toLowerCase()}.webp`} alt="" />
									<span>{city}</span>
								</div>
							);
						})}
					</div>

					<div className={`filter-type ${openType ? 'on' : ''}`} ref={typeRef}>
						{productCategories.map((category: ProductCategory) => {
							return (
								<div
									style={{ backgroundImage: `url(/img/banner/types/${category.toLowerCase()}.webp)` }}
									onClick={() => productCategorySelectHandler(category)}
									key={category}
								>
									<span>{category}</span>
								</div>
							);
						})}
					</div>
				</Stack>

				{/* ADVANCED FILTER MODAL */}
				<Modal
					open={openAdvancedFilter}
					onClose={() => advancedFilterHandler(false)}
					aria-labelledby="modal-modal-title"
					aria-describedby="modal-modal-description"
				>
					<Box sx={style}>
						<Box className={'advanced-filter-modal'}>
							<div className={'close'} onClick={() => advancedFilterHandler(false)}>
								<CloseIcon />
							</div>
							<div className={'top'}>
								<span>Find your gadget</span>
								<div className={'search-input-box'}>
									<img src="/img/icons/search.svg" alt="" />
									<input
										value={searchFilter?.search?.text ?? ''}
										type="text"
										placeholder={'What are you looking for?'}
										onChange={(e: any) => {
											setSearchFilter({
												...searchFilter,
												search: { ...searchFilter.search, text: e.target.value },
											});
										}}
									/>
								</div>
							</div>
							<Divider sx={{ mt: '30px', mb: '35px' }} />
							<div className={'bottom'}>
								<div onClick={resetFilterHandler}>
									<img src="/img/icons/reset.svg" alt="" />
									<span>Reset all filters</span>
								</div>
								<Button
									startIcon={<img src={'/img/icons/search.svg'} />}
									className={'search-btn'}
									onClick={pushSearchHandler}
								>
									Search
								</Button>
							</div>
						</Box>
					</Box>
				</Modal>
			</>
		);
	}
};

HeaderFilter.defaultProps = {
	initialInput: {
		page: 1,
		limit: 9,
		search: {
			// Default search params for electronics
			priceRange: {
				min: 0,
				max: 5000,
			},
		},
	},
};

export default HeaderFilter;
import React, { ChangeEvent, MouseEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { Box, Button, Chip, Menu, MenuItem, Pagination, Stack, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ProductCard from '../../libs/components/product/ProductCard';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import useBasket from '../../libs/hooks/useBasket';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import Filter from '../../libs/components/product/Filter';
import { useRouter } from 'next/router';
import { ProductSearchInput, ProductsInquiry } from '../../libs/types/product/product.input';
import { Product } from '../../libs/types/product/product';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { Direction, Message } from '../../libs/enums/common.enum';
import { ProductCategory, StoreCity } from '../../libs/enums/product.enum';
import { useMutation, useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../apollo/user/query';
import { T } from '../../libs/types/common';
import { LIKE_TARGET_PRODUCT } from '../../apollo/user/mutation';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/**
 * Backend / GraphQL expect direction as "ASC" | "DESC", not numeric enum (Direction.DESC === -1).
 * Sending -1 breaks price sort on the server — UI showed "Highest Price" but order stayed wrong.
 */
const SORT_DESC: Direction = 'DESC' as unknown as Direction;
const SORT_ASC: Direction = 'ASC' as unknown as Direction;

const normalizeDirection = (d: unknown, fallback: Direction | undefined): Direction => {
	if (d === 'DESC' || d === -1 || d === Direction.DESC) return SORT_DESC;
	if (d === 'ASC' || d === 1 || d === Direction.ASC) return SORT_ASC;
	if (typeof d === 'string' && d.toUpperCase() === 'DESC') return SORT_DESC;
	if (typeof d === 'string' && d.toUpperCase() === 'ASC') return SORT_ASC;
	return (fallback ?? SORT_DESC) as Direction;
};

const buildFilterFromRouter = (query: Record<string, string | string[] | undefined>, fallback: ProductsInquiry): ProductsInquiry => {
	let result: ProductsInquiry;
	if (query?.input && typeof query.input === 'string') {
		try {
			const parsed = JSON.parse(query.input) as ProductsInquiry;
			result = {
				page: typeof parsed.page === 'number' ? parsed.page : fallback.page,
				limit: typeof parsed.limit === 'number' ? parsed.limit : fallback.limit,
				sort: parsed.sort ?? fallback.sort,
				direction: normalizeDirection(parsed.direction, fallback.direction),
				search: parsed.search && typeof parsed.search === 'object' ? parsed.search : {},
			};
		} catch {
			result = fallback;
		}
	} else if (query?.category != null && query.category !== '') {
		const raw = Array.isArray(query.category) ? query.category[0] : query.category;
		if (typeof raw !== 'string' || !raw.trim()) {
			result = fallback;
		} else {
			const normalized = raw.trim().toUpperCase();
			const allowed = Object.values(ProductCategory) as string[];
			if (!allowed.includes(normalized)) {
				result = fallback;
			} else {
				const cat = normalized as ProductCategory;
				result = {
					page: 1,
					limit: 9,
					sort: 'createdAt',
					direction: SORT_DESC,
					search: { categoryList: [cat] },
				};
			}
		}
	} else {
		result = fallback;
	}
	return result;
};

const ProductList: NextPage = ({ initialInput, ...props }: any) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const [searchFilter, setSearchFilter] = useState<ProductsInquiry>(initialInput);
	const [products, setProducts] = useState<Product[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [currentPage, setCurrentPage] = useState<number>(1);

	/** Single source from URL once router is ready — avoids firing getProducts with {} before ?category= is applied. */
	const inquiryFromUrl = useMemo(() => {
		if (!router.isReady) return initialInput;
		return buildFilterFromRouter(router.query as Record<string, string | string[] | undefined>, initialInput);
	}, [router.isReady, router.asPath, initialInput]);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [sortingOpen, setSortingOpen] = useState(false);
	const [filterSortName, setFilterSortName] = useState('New');

	/** CART **/
	const { onAdd } = useBasket();
	const handleAddToCart = useCallback(
		(product: Product, imagePath: string) => {
			const image = product?.productImages?.[0] ?? '';
			onAdd({
				_id: product._id,
				quantity: 1,
				productTitle: product.productTitle ?? '',
				productPrice: product.productPrice ?? 0,
				image,
			});
			sweetTopSmallSuccessAlert('Added to cart', 1500).then();
		},
		[onAdd]
	);

	/** APOLLO REQUESTS **/
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	const {
		loading: getProductsLoading,
		data: getProductsData,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: inquiryFromUrl },
		skip: !router.isReady,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getProducts?.list);
			setTotal(data?.getProducts?.metaCounter[0]?.total);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		setSearchFilter(inquiryFromUrl);
		setCurrentPage(inquiryFromUrl.page ?? 1);
	}, [router.isReady, inquiryFromUrl]);

	// Sync sort label from current filter (e.g. from URL)
	useEffect(() => {
		const sort = searchFilter?.sort;
		const dir = searchFilter?.direction as Direction | string | number | undefined;
		const isAsc = dir === Direction.ASC || dir === 1 || dir === 'ASC';
		const isDesc = dir === Direction.DESC || dir === -1 || dir === 'DESC';
		if (sort === 'productPrice' && isAsc) setFilterSortName('Lowest Price');
		else if (sort === 'productPrice' && isDesc) setFilterSortName('Highest Price');
		else if (sort === 'createdAt') setFilterSortName('New');
	}, [searchFilter?.sort, searchFilter?.direction]);

	/** HANDLERS **/
	const handlePaginationChange = async (event: ChangeEvent<unknown>, value: number) => {
		const nextFilter: ProductsInquiry = { ...searchFilter, page: value };
		setSearchFilter(nextFilter);
		setCurrentPage(value);
		await router.push(
			`/product?input=${JSON.stringify(nextFilter)}`,
			`/product?input=${JSON.stringify(nextFilter)}`,
			{ scroll: false },
		);
	};

	const likeProductHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);

			await likeTargetProduct({
				variables: { input: id },
			});

			await getProductsRefetch({ input: searchFilter });

			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error, likeProductHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const sortingClickHandler = (e: MouseEvent<HTMLElement>) => {
		setAnchorEl(e.currentTarget);
		setSortingOpen(true);
	};

	const sortingCloseHandler = () => {
		setSortingOpen(false);
		setAnchorEl(null);
	};

	const sortingHandler = useCallback(
		async (e: React.MouseEvent<HTMLLIElement>) => {
			setSortingOpen(false);
			setAnchorEl(null);
			const id = e?.currentTarget?.id;
			if (!id) return;
			let nextFilter: ProductsInquiry;
			switch (id) {
				case 'new':
					nextFilter = { ...searchFilter, sort: 'createdAt', direction: SORT_DESC, page: 1 };
					setFilterSortName('New');
					break;
				case 'lowest':
					nextFilter = { ...searchFilter, sort: 'productPrice', direction: SORT_ASC, page: 1 };
					setFilterSortName('Lowest Price');
					break;
				case 'highest':
					nextFilter = { ...searchFilter, sort: 'productPrice', direction: SORT_DESC, page: 1 };
					setFilterSortName('Highest Price');
					break;
				default:
					return;
			}
			setSearchFilter(nextFilter);
			setCurrentPage(1);
			await router.push(
				`/product?input=${JSON.stringify(nextFilter)}`,
				`/product?input=${JSON.stringify(nextFilter)}`,
				{ scroll: false },
			);
		},
		[searchFilter, router],
	);

	// Applied filters: list of { id, label } for chips with X to remove
	const appliedFilters = useMemo(() => {
		const list: { id: string; label: string }[] = [];
		const search = searchFilter?.search ?? {};
		(search.categoryList ?? []).forEach((c: ProductCategory) => list.push({ id: `category-${c}`, label: c }));
		(search.storeCityList ?? []).forEach((s: StoreCity) => list.push({ id: `location-${s}`, label: s }));
		if (search.pickupAvailable) list.push({ id: 'pickup', label: 'In-store pickup' });
		if (search.deliveryAvailable) list.push({ id: 'delivery', label: 'Shipped to you' });
		if (search.inStockOnly) list.push({ id: 'inStock', label: 'In stock only' });
		const wr = search.warrantyRange;
		if (wr != null && (wr.min != null || wr.max != null)) {
			const min = wr.min ?? 0;
			const max = wr.max ?? 60;
			list.push({ id: 'warranty', label: `Warranty ${min}–${max} mo` });
		}
		const pr = search.priceRange;
		if (pr != null && (pr.min != null || pr.max != null)) {
			const min = pr.min != null ? `₩${pr.min.toLocaleString()}` : '—';
			const max = pr.max != null ? `₩${pr.max.toLocaleString()}` : '—';
			list.push({ id: 'price', label: `Price ${min} – ${max}` });
		}
		if (search.text && String(search.text).trim()) list.push({ id: 'text', label: `"${String(search.text).trim()}"` });
		return list;
	}, [searchFilter?.search]);

	const removeAppliedFilter = useCallback(
		async (id: string) => {
			const nextSearch: ProductSearchInput = { ...searchFilter?.search };
			if (id.startsWith('category-')) {
				const value = id.replace('category-', '') as ProductCategory;
				const nextList = (nextSearch.categoryList ?? []).filter((c) => c !== value);
				if (nextList.length) nextSearch.categoryList = nextList;
				else delete nextSearch.categoryList;
			} else if (id.startsWith('location-')) {
				const value = id.replace('location-', '') as StoreCity;
				const nextList = (nextSearch.storeCityList ?? []).filter((s) => s !== value);
				if (nextList.length) nextSearch.storeCityList = nextList;
				else delete nextSearch.storeCityList;
			} else if (id === 'pickup') delete nextSearch.pickupAvailable;
			else if (id === 'delivery') delete nextSearch.deliveryAvailable;
			else if (id === 'inStock') delete nextSearch.inStockOnly;
			else if (id === 'warranty') delete nextSearch.warrantyRange;
			else if (id === 'price') delete nextSearch.priceRange;
			else if (id === 'text') delete nextSearch.text;
			const nextFilter: ProductsInquiry = { ...searchFilter, search: nextSearch, page: 1 };
			setSearchFilter(nextFilter);
			setCurrentPage(1);
			await router.push(
				`/product?input=${JSON.stringify(nextFilter)}`,
				`/product?input=${JSON.stringify(nextFilter)}`,
				{ scroll: false },
			);
		},
		[searchFilter, router, setSearchFilter],
	);

	if (device === 'mobile') {
		return <h1>PRODUCTS MOBILE</h1>;
	} else {
		return (
			<Stack id="product-list-page" className="product-list-page">
				<Stack className="container">
					{/* Page title and subtitle removed per request */}

					<Stack className="main-layout">
						<Stack className="filter-sidebar">
							{/* @ts-ignore */}
							<Filter searchFilter={searchFilter} setSearchFilter={setSearchFilter} initialInput={initialInput} />
						</Stack>

						<Stack className="content-main">
							<Box component="div" className="filter-bar">
								<span className="filter-bar-label">Sort by</span>
								<Box component="div" className="sort-wrap">
									<Button onClick={sortingClickHandler} endIcon={<KeyboardArrowDownRoundedIcon />} className="sort-btn">
										{filterSortName}
									</Button>
									<Menu
										anchorEl={anchorEl}
										open={sortingOpen}
										onClose={sortingCloseHandler}
										PaperProps={{
											sx: {
												backgroundColor: '#fff',
												boxShadow: '0 4px 20px rgba(24, 26, 32, 0.1), 0 1px 3px rgba(24, 26, 32, 0.08)',
												borderRadius: '10px',
												mt: 1.5,
												'& .MuiMenuItem-root': {
													color: '#000',
												},
												'& .MuiMenuItem-root:hover': {
													backgroundColor: 'rgba(30, 58, 95, 0.06)',
												},
												'& .MuiMenuItem-root.Mui-selected': {
													backgroundColor: 'rgba(30, 58, 95, 0.12)',
												},
												'& .MuiMenuItem-root.Mui-selected:hover': {
													backgroundColor: 'rgba(30, 58, 95, 0.18)',
												},
											},
										}}
									>
										<MenuItem onClick={sortingHandler} id="new" disableRipple selected={filterSortName === 'New'}>New</MenuItem>
										<MenuItem onClick={sortingHandler} id="lowest" disableRipple selected={filterSortName === 'Lowest Price'}>Lowest Price</MenuItem>
										<MenuItem onClick={sortingHandler} id="highest" disableRipple selected={filterSortName === 'Highest Price'}>Highest Price</MenuItem>
									</Menu>
								</Box>
								{appliedFilters.length > 0 && (
									<Box component="div" className="applied-filters">
										{appliedFilters.map(({ id, label }) => (
											<Chip
												key={id}
												label={label}
												onDelete={() => removeAppliedFilter(id)}
												deleteIcon={<CloseRoundedIcon sx={{ fontSize: 18 }} />}
												className="applied-filter-chip"
												size="small"
											/>
										))}
									</Box>
								)}
							</Box>

							<Stack className="products-grid">
								{products?.length === 0 ? (
									<Box component="div" className="no-data">
										{getProductsLoading ? (
											<>
												<img src="/img/icons/icoAlert.svg" alt="" style={{ opacity: 0.6 }} />
												<p>Loading products…</p>
											</>
										) : getProductsError ? (
											<>
												<img src="/img/icons/icoAlert.svg" alt="" />
												<p>Failed to load products.</p>
												<span className="no-data-hint">{getProductsError.message}</span>
											</>
										) : (
											<>
												<img src="/img/icons/icoAlert.svg" alt="" />
												<p>No products found!</p>
												<span className="no-data-hint">Try adjusting your filters or search terms</span>
											</>
										)}
									</Box>
								) : (
									products.map((product: Product) => (
										<ProductCard
											product={product}
											likeProductHandler={likeProductHandler}
											onAddToCart={handleAddToCart}
											key={product?._id}
										/>
									))
								)}
							</Stack>

							{products.length > 0 && (
								<Stack className="pagination-row">
									<Pagination
										page={currentPage}
										count={Math.ceil(total / searchFilter.limit)}
										onChange={handlePaginationChange}
										shape="rounded"
										showFirstButton
										showLastButton
										sx={{
											'& .MuiPaginationItem-icon': {
												color: '#1e3a5f',
											},
										}}
									/>
									<span className="pagination-label">
										Total {total} product{total > 1 ? 's' : ''} available
									</span>
								</Stack>
							)}
						</Stack>
					</Stack>
				</Stack>

			</Stack>
		);
	}
};

ProductList.defaultProps = {
	initialInput: {
		page: 1,
		limit: 9,
		sort: 'createdAt',
		direction: 'DESC',
		search: {},
	},
};

export default withLayoutBasic(ProductList);

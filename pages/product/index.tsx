import React, { ChangeEvent, MouseEvent, useEffect, useState } from 'react';
import { NextPage } from 'next';
import { Box, Button, Menu, MenuItem, Pagination, Stack, Typography } from '@mui/material';
import ProductCard from '../../libs/components/product/ProductCard';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import Filter from '../../libs/components/product/Filter';
import { useRouter } from 'next/router';
import { ProductsInquiry } from '../../libs/types/product/product.input';
import { Product } from '../../libs/types/product/product';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { Direction, Message } from '../../libs/enums/common.enum';
import { ProductCategory } from '../../libs/enums/product.enum';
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

const buildFilterFromRouter = (query: Record<string, string | string[] | undefined>, fallback: ProductsInquiry): ProductsInquiry => {
	if (query?.input && typeof query.input === 'string') {
		try {
			return JSON.parse(query.input) as ProductsInquiry;
		} catch {
			return fallback;
		}
	}
	if (query?.category && typeof query.category === 'string') {
		const cat = query.category as ProductCategory;
		return {
			page: 1,
			limit: 9,
			sort: 'createdAt',
			direction: Direction.DESC,
			search: { categoryList: [cat] },
		};
	}
	return fallback;
};

const ProductList: NextPage = ({ initialInput, ...props }: any) => {
	const device = useDeviceDetect();
	const router = useRouter();
	const [searchFilter, setSearchFilter] = useState<ProductsInquiry>(
		buildFilterFromRouter(router?.query ?? {}, initialInput),
	);
	const [products, setProducts] = useState<Product[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [currentPage, setCurrentPage] = useState<number>(1);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [sortingOpen, setSortingOpen] = useState(false);
	const [filterSortName, setFilterSortName] = useState('New');

	/** APOLLO REQUESTS **/
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	const {
		loading: getProductsLoading,
		data: getProductsData,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getProducts?.list);
			setTotal(data?.getProducts?.metaCounter[0]?.total);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		const nextFilter = buildFilterFromRouter(router.query, initialInput);
		setSearchFilter(nextFilter);
		setCurrentPage(nextFilter.page ?? 1);
	}, [router.query]);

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
		searchFilter.page = value;
		await router.push(
			`/product?input=${JSON.stringify(searchFilter)}`,
			`/product?input=${JSON.stringify(searchFilter)}`,
			{
				scroll: false,
			},
		);
		setCurrentPage(value);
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

	const sortingHandler = async (e: React.MouseEvent<HTMLLIElement>) => {
		setSortingOpen(false);
		setAnchorEl(null);
		const id = e.currentTarget.id;
		let nextFilter: ProductsInquiry;
		switch (id) {
			case 'new':
				nextFilter = { ...searchFilter, sort: 'createdAt', direction: Direction.DESC, page: 1 };
				setFilterSortName('New');
				break;
			case 'lowest':
				nextFilter = { ...searchFilter, sort: 'productPrice', direction: Direction.ASC, page: 1 };
				setFilterSortName('Lowest Price');
				break;
			case 'highest':
				nextFilter = { ...searchFilter, sort: 'productPrice', direction: Direction.DESC, page: 1 };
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
	};

	if (device === 'mobile') {
		return <h1>PRODUCTS MOBILE</h1>;
	} else {
		return (
			<Stack id="product-list-page" className="product-list-page">
				<Stack className="container">
					<Box component="div" className="header-box">
						<Box component="div" className="header-left">
							<span className="page-title">Products</span>
							<p className="page-desc">Find the best deals on electronics and gadgets</p>
						</Box>
					</Box>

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
									<Menu anchorEl={anchorEl} open={sortingOpen} onClose={sortingCloseHandler} sx={{ paddingTop: '5px' }}>
										<MenuItem onClick={sortingHandler} id="new" disableRipple>New</MenuItem>
										<MenuItem onClick={sortingHandler} id="lowest" disableRipple>Lowest Price</MenuItem>
										<MenuItem onClick={sortingHandler} id="highest" disableRipple>Highest Price</MenuItem>
									</Menu>
								</Box>
							</Box>

							<Stack className="products-grid">
								{products?.length === 0 ? (
									<Box component="div" className="no-data">
										<img src="/img/icons/icoAlert.svg" alt="" />
										<p>No products found!</p>
										<span className="no-data-hint">Try adjusting your filters or search terms</span>
									</Box>
								) : (
									products.map((product: Product) => (
										<ProductCard product={product} likeProductHandler={likeProductHandler} key={product?._id} />
									))
								)}
							</Stack>

							{products.length > 0 && (
								<Stack className="pagination-row">
									<Pagination
										page={currentPage}
										count={Math.ceil(total / searchFilter.limit)}
										onChange={handlePaginationChange}
										shape="circular"
										color="primary"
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

import { Direction } from '../../enums/common.enum';
import { ProductCategory, ProductStatus, StoreCity } from '../../enums/product.enum';

/* =========================================================
   CREATE / UPDATE PRODUCT
========================================================= */

export interface ProductInput {
	productCategory: ProductCategory;
	productStatus?: ProductStatus;
	storeCity: StoreCity;
	storeAddress: string;
	productTitle: string;
	brand: string;
	model: string;
	productPrice: number
	currency?: string;
	stockQty?: number;
	warrantyMonths?: number;
	pickupAvailable?: boolean;
	deliveryAvailable?: boolean;
	deliveryFee?: number;
	productImages: string[];
	productDesc?: string;
	specs?: Record<string, any>;
	sku?: string;
	memberId?: string;
}

/* =========================================================
   RANGE FILTER INPUTS
========================================================= */

export interface PriceRange {
	min?: number;
	max?: number;
}

export interface WarrantyRange {
	min?: number;
	max?: number;
}

export interface PeriodRange {
	start?: Date;
	end?: Date;
}

/* =========================================================
   PUBLIC PRODUCTS SEARCH
========================================================= */

export interface ProductSearchInput {
	memberId?: string;
	storeCityList?: StoreCity[];
	categoryList?: ProductCategory[];
	brand?: string;
	model?: string;
	priceRange?: PriceRange;
	warrantyRange?: WarrantyRange;
	pickupAvailable?: boolean;
	deliveryAvailable?: boolean;
	inStockOnly?: boolean;
	createdAtRange?: PeriodRange;
	text?: string;
}

export interface ProductsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: ProductSearchInput;
}

/* =========================================================
   SHOP PRODUCTS INQUIRY (AGENT)
========================================================= */

export interface ShopProductSearch {
	productStatus?: ProductStatus;
}

export interface ShopProductsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: ShopProductSearch;
}

/* =========================================================
   ADMIN ALL PRODUCTS INQUIRY
========================================================= */

export interface AdminProductSearchInput {
	productStatus?: ProductStatus;
	storeCityList?: StoreCity[];
	categoryList?: ProductCategory[];
}

export interface AllProductsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: AdminProductSearchInput;
} 

/* =========================================================
   SIMPLE PAGINATION
========================================================= */

export interface OrdinaryInquiry {
	page: number;
	limit: number;
}
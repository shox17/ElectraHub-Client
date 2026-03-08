import { ProductCategory, ProductStatus, StoreCity } from '../../enums/product.enum';

/* =========================================================
   UPDATE PRODUCT
========================================================= */

export interface ProductUpdate {
	_id: string;
	productCategory?: ProductCategory;
	productStatus?: ProductStatus;
	storeCity?: StoreCity;
	storeAddress?: string;
	productTitle?: string;
	brand?: string;
	model?: string;
	productPrice?: number;
	currency?: string;
	stockQty?: number;
	warrantyMonths?: number;
	pickupAvailable?: boolean;
	deliveryAvailable?: boolean;
	deliveryFee?: number;
	productImages?: string[];
	productDesc?: string;
	specs?: Record<string, any>;
	sku?: string;
}
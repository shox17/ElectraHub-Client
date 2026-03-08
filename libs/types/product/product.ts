import { Member } from '../member/member';
import { ProductCategory, ProductStatus, StoreCity } from '../../enums/product.enum';
import { MeLiked } from '../like/like';

export interface TotalCounter {
	total: number;
}

/* =========================================================
   PRODUCT
========================================================= */

export interface Product {
	_id: string;
	productCategory: ProductCategory;
	productStatus: ProductStatus;
	storeCity: StoreCity;
	storeAddress: string;
	productTitle: string;
	brand: string;
	model: string
	productPrice: number;
	currency: string;
	stockQty: number;
	warrantyMonths: number;
	pickupAvailable: boolean;
	deliveryAvailable: boolean;
	deliveryFee: number;
	productImages: string[];
	productDesc?: string;
	specs?: Record<string, any>;
	productViews: number;
	productLikes: number;
	productComments: number;
	productRank: number;
	sku?: string;
	memberId: string;
	approvedAt?: Date;
	rejectedAt?: Date;
	deletedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
	/** from aggregation */
	memberData?: Member;
	meLiked?: MeLiked[];
}

/* =========================================================
   PRODUCTS
========================================================= */

export interface Products {
	list: Product[];
	metaCounter: TotalCounter[];
}


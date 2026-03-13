/**
 * Cart item for basket (product snapshot for display + quantity).
 * _id is the productId for order creation.
 */
export interface CartItem {
	_id: string;
	quantity: number;
	productTitle: string;
	productPrice: number;
	/** Relative image path (e.g. from product.productImages[0]) for building full URL */
	image: string;
}

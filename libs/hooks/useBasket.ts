import { useEffect } from 'react';
import { useReactiveVar } from '@apollo/client';
import { cartVar, getCartFromStorage, persistCart } from '../../apollo/store';
import { CartItem } from '../types/cart/cart';

export function useBasket() {
	const cartItems = useReactiveVar(cartVar);

	useEffect(() => {
		const stored = getCartFromStorage();
		if (stored.length > 0 && cartVar().length === 0) {
			cartVar(stored);
		}
	}, []);

	const onAdd = (input: CartItem) => {
		const exist = cartItems.find((item) => item._id === input._id);
		if (exist) {
			const next = cartItems.map((item) =>
				item._id === input._id ? { ...exist, quantity: exist.quantity + 1 } : item
			);
			persistCart(next);
		} else {
			const next = [...cartItems, { ...input, quantity: input.quantity || 1 }];
			persistCart(next);
		}
	};

	const onRemove = (input: CartItem) => {
		const exist = cartItems.find((item) => item._id === input._id);
		if (!exist) return;
		if (exist.quantity <= 1) {
			const next = cartItems.filter((item) => item._id !== input._id);
			persistCart(next);
		} else {
			const next = cartItems.map((item) =>
				item._id === input._id ? { ...exist, quantity: exist.quantity - 1 } : item
			);
			persistCart(next);
		}
	};

	const onDelete = (input: CartItem) => {
		const next = cartItems.filter((item) => item._id !== input._id);
		persistCart(next);
	};

	const onDeleteAll = () => {
		persistCart([]);
	};

	return {
		cartItems,
		onAdd,
		onRemove,
		onDelete,
		onDeleteAll,
	};
}

export default useBasket;

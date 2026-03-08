import { Direction } from '../../enums/common.enum';
import { DeliveryStatus, OrderStatus, PaymentStatus, ReturnStatus } from '../../enums/order.enum';

/* =========================================================
   ORDER ITEM
========================================================= */

export interface OrderItemInput {
    productId: string;
    quantity: number;
}

/* =========================================================
   CREATE ORDER
========================================================= */

export interface CreateOrderInput {
    items: OrderItemInput[];
    deliveryAddress: string;
    phone: string;
    memberId?: string;
}

/* =========================================================
   CANCEL ORDER
========================================================= */

export interface CancelOrderInput {
    orderId: string;
    memberId?: string;
}

/* =========================================================
   REQUEST RETURN ITEM
========================================================= */

export interface RequestReturnItemInput {
    orderItemId: string;
    reason: string;
    memberId?: string;
}

/* =========================================================
   ORDERS LIST / SEARCH
========================================================= */

export interface OrderSearchInput {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    deliveryStatus?: DeliveryStatus;
    returnStatus?: ReturnStatus;
}

export interface OrdersInquiry {
    page: number;
    limit: number;
    sort?: string;
    direction?: Direction;
    search: OrderSearchInput;
}  
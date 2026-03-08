import { DeliveryStatus, OrderStatus, ReturnStatus } from '../../enums/order.enum';

/* =========================================================
    ADMIN / GENERIC ORDER UPDATE (order-level)
========================================================= */

export interface OrderUpdate {
    _id: string;
    orderStatus?: OrderStatus;
    returnReason?: string;
}

export interface AdminOrderUpdate {
    _id: string;
    orderStatus?: OrderStatus;
    adminNote?: string;
}

/* =========================================================
    UPDATE ORDER ITEM DELIVERY
========================================================= */

export interface UpdateOrderItemDeliveryInput {
    orderItemId: string;
    deliveryStatus: DeliveryStatus;
}

/* =========================================================
    UPDATE ORDER ITEM RETURN STATUS
========================================================= */

export interface ShopUpdateOrderItemReturnInput {
    orderItemId: string;
    returnStatus: ReturnStatus;
}
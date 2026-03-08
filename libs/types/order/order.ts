import { DeliveryStatus, OrderStatus, PaymentStatus, ReturnStatus } from '../../enums/order.enum';
import { Member } from '../member/member';
import { Product, TotalCounter } from '../product/product';


/* =========================================================
    ORDER
========================================================= */

export interface Order {
    _id: string;
    orderCode: string;
    memberId: string;
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    orderSubtotal: number;
    orderDelivery: number;
    orderTotal: number;
    deliveryAddress: string;
    phone: string;
    createdAt: Date;
    updatedAt: Date;
    memberData?: Member;
    orderItems?: OrderItem[];
    productData?: Product[];
}

/* =========================================================
    ORDER ITEM
========================================================= */

export interface OrderItem {
    _id: string;
    orderId: string;
    productId: string;
    shopId: string;
    itemQuantity: number;
    itemPrice: number;
    itemTotal: number;
    productNameSnapshot?: string;
    deliveryStatus: DeliveryStatus;
    shippedAt?: Date;
    deliveredAt?: Date;
    returnStatus: ReturnStatus;
    returnReason?: string;
    returnRequestedAt?: Date;
    returnedAt?: Date;
    approvedAt?: Date;
    rejectedAt?: Date;
    refundedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface Orders {
    list: Order[];
    metaCounter: TotalCounter[];
}

/* =========================================================
    ADMIN ORDER & NOTES
========================================================= */

export interface AdminNote {
    note: string;
    adminId: string;
    createdAt: Date;
}

export interface AdminOrder extends Order {
    adminNotes?: AdminNote[];
}


import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    id: ProductId;
    inStock: bigint;
    name: string;
    unit: string;
    description: string;
    imageKey?: string;
    category: string;
    price: number;
}
export type OrderId = bigint;
export type Time = bigint;
export interface DeliveryDetails {
    name: string;
    note: string;
    address: string;
    phone: string;
}
export type ProductId = bigint;
export interface Order {
    id: OrderId;
    status: OrderStatus;
    lineItems: Array<OrderLineItem>;
    deliveryDetails: DeliveryDetails;
    deliveryFee: number;
    createdAt: Time;
    updatedAt: Time;
    totalAmount: number;
    buyer: Principal;
    subtotal: number;
}
export interface UserProfile {
    name: string;
}
export interface OrderLineItem {
    productId: ProductId;
    productName: string;
    quantity: bigint;
    unitPrice: number;
    totalPrice: number;
}
export enum OrderStatus {
    shipped = "shipped",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<ProductId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOrder(orderId: OrderId): Promise<Order>;
    getProduct(productId: ProductId): Promise<Product>;
    getUserOrders(user: Principal): Promise<Array<Order>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(lineItems: Array<OrderLineItem>, deliveryDetails: DeliveryDetails): Promise<OrderId>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedInitialProducts(): Promise<void>;
    updateOrderStatus(orderId: OrderId, status: OrderStatus): Promise<void>;
    updateProduct(product: Product): Promise<void>;
}

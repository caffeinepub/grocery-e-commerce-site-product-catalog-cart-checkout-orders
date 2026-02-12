export interface CartItem {
  productId: bigint;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export function calculateItemTotal(item: CartItem): number {
  return item.unitPrice * item.quantity;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
}

export const DELIVERY_FEE = 5.0;

export function calculateCartTotal(items: CartItem[]): number {
  return calculateCartSubtotal(items) + DELIVERY_FEE;
}


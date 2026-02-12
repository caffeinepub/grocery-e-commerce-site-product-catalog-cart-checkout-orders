import { createContext, ReactNode, useState, useEffect } from 'react';
import { CartItem, CartState } from './cartTypes';
import { loadCartFromStorage, saveCartToStorage, clearCartStorage } from './cartStorage';

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (productId: bigint) => void;
  updateQuantity: (productId: bigint, quantity: number) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<CartState>(() => loadCartFromStorage());

  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  const addItem = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setCart((prev) => {
      const existingIndex = prev.items.findIndex(
        (i) => i.productId.toString() === item.productId.toString()
      );

      if (existingIndex >= 0) {
        const newItems = [...prev.items];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + (item.quantity || 1),
        };
        return { items: newItems };
      }

      return {
        items: [...prev.items, { ...item, quantity: item.quantity || 1 }],
      };
    });
  };

  const removeItem = (productId: bigint) => {
    setCart((prev) => ({
      items: prev.items.filter((item) => item.productId.toString() !== productId.toString()),
    }));
  };

  const updateQuantity = (productId: bigint, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    setCart((prev) => ({
      items: prev.items.map((item) =>
        item.productId.toString() === productId.toString()
          ? { ...item, quantity }
          : item
      ),
    }));
  };

  const clearCart = () => {
    setCart({ items: [] });
    clearCartStorage();
  };

  return (
    <CartContext.Provider
      value={{
        items: cart.items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}


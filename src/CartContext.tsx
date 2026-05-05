import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, ProductVariant } from './types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedSize?: string, selectedVariant?: ProductVariant) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateCartItem: (cartItemId: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('luxury_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('luxury_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, quantity: number = 1, selectedSize?: string, selectedVariant?: ProductVariant) => {
    setCart(prev => {
      // Unique key for cart items could be id + size + variant_name to allow multiple of same product with different options
      const cartItemId = `${product.id}-${selectedSize || ''}-${selectedVariant?.name || ''}`;
      const existing = prev.find(item => 
        item.id === product.id && 
        item.selectedSize === selectedSize && 
        item.selectedVariant?.name === selectedVariant?.name
      );
      
      if (existing) {
        return prev.map(item =>
          (item.id === product.id && 
           item.selectedSize === selectedSize && 
           item.selectedVariant?.name === selectedVariant?.name) 
          ? { ...item, quantity: item.quantity + quantity } 
          : item
        );
      }
      return [...prev, { ...product, quantity, selectedSize, selectedVariant }];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    // We'll use a more flexible check since I didn't change the ID property of CartItem itself yet
    setCart(prev => prev.filter(item => {
      const currentCartItemId = `${item.id}-${item.selectedSize || ''}-${item.selectedVariant?.name || ''}`;
      // Fallback for older items that don't have these fields
      return currentCartItemId !== cartItemId && item.id !== cartItemId;
    }));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity < 1) return;
    setCart(prev => {
      const updated = prev.map(item => {
        const currentCartItemId = `${item.id}-${item.selectedSize || ''}-${item.selectedVariant?.name || ''}`;
        return (currentCartItemId === cartItemId || item.id === cartItemId) ? { ...item, quantity } : item;
      });
      return updated;
    });
  };

  const updateCartItem = (cartItemId: string, updates: Partial<CartItem>) => {
    setCart(prev => {
      // First, update the item
      const updated = prev.map(item => {
        const currentCartItemId = `${item.id}-${item.selectedSize || ''}-${item.selectedVariant?.name || ''}`;
        if (currentCartItemId === cartItemId || item.id === cartItemId) {
          return { ...item, ...updates };
        }
        return item;
      });

      // Then, merge duplicates that might have been created
      const merged: CartItem[] = [];
      updated.forEach(item => {
        const existingIndex = merged.findIndex(m => 
          m.id === item.id && 
          m.selectedSize === item.selectedSize && 
          m.selectedVariant?.name === item.selectedVariant?.name
        );
        
        if (existingIndex > -1) {
          merged[existingIndex].quantity += item.quantity;
        } else {
          merged.push({ ...item });
        }
      });
      
      return merged;
    });
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, updateCartItem, clearCart, cartCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

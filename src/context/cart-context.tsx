"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import {
  useCartStore,
  SuggestedServiceWithWorkshop,
  WorkshopCartGroup,
} from "@/store/cart.store";
import {
  CartItem,
  DeliveryMethod,
  Product,
  TechnicalService,
  Workshop,
} from "@/types/domain";

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  addProduct: (product: Product, workshopName: string) => boolean;
  addService: (
    service: TechnicalService,
    workshop: Workshop | { id: string; name: string }
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  selectedDeliveryMethod: DeliveryMethod;
  setSelectedDeliveryMethod: (method: DeliveryMethod) => void;
  safePointId: string | null;
  setSafePointId: (id: string | null) => void;
  shippingCost: number;
  total: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  suggestedServices: SuggestedServiceWithWorkshop[];
  itemsByWorkshop: Record<string, WorkshopCartGroup>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const emptySubscribe = () => () => {};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const store = useCartStore();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const items = mounted ? store.items : [];
  const itemCount = mounted ? store.getItemCount() : 0;
  const subtotal = mounted ? store.getSubtotal() : 0;
  const shippingCost = mounted ? store.getShippingCost() : 0;
  const total = mounted ? store.getTotal() : 0;
  const suggestedServices = mounted ? store.getSuggestedServices() : [];
  const itemsByWorkshop = mounted ? store.getItemsByWorkshop() : {};

  return (
    <CartContext.Provider
      value={{
        items,
        addItem: store.addItem,
        addProduct: store.addProduct,
        addService: store.addService,
        removeItem: store.removeItem,
        updateQuantity: store.updateQuantity,
        clearCart: store.clearCart,
        itemCount,
        subtotal,
        selectedDeliveryMethod: store.selectedDeliveryMethod,
        setSelectedDeliveryMethod: store.setSelectedDeliveryMethod,
        safePointId: store.safePointId,
        setSafePointId: store.setSafePointId,
        shippingCost,
        total,
        isOpen: store.isOpen,
        setIsOpen: store.setIsOpen,
        suggestedServices,
        itemsByWorkshop,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  CartItem,
  DeliveryMethod,
  Product,
  TechnicalService,
  Workshop,
} from "@/types/domain";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { SEED_TECHNICAL_SERVICES, SEED_WORKSHOPS } from "@/repositories/seed.repository";

export interface WorkshopCartGroup {
  workshopId: string;
  workshopName: string;
  items: CartItem[];
  subtotal: number;
}

export interface SuggestedServiceWithWorkshop {
  service: TechnicalService;
  workshop: Workshop;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  selectedDeliveryMethod: DeliveryMethod;
  safePointId: string | null;

  // Actions
  setIsOpen: (isOpen: boolean) => void;
  setSelectedDeliveryMethod: (method: DeliveryMethod) => void;
  setSafePointId: (safePointId: string | null) => void;
  addItem: (item: Omit<CartItem, "id">) => void;
  addProduct: (product: Product, workshopName: string) => boolean;
  addService: (service: TechnicalService, workshop: Workshop | { id: string; name: string }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;

  // Getters / Selectors
  getItemCount: () => number;
  getSubtotal: () => number;
  getShippingCost: () => number;
  getTotal: () => number;
  getItemsByWorkshop: () => Record<string, WorkshopCartGroup>;
  getSuggestedServices: () => SuggestedServiceWithWorkshop[];
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      selectedDeliveryMethod: PLATFORM_CONFIG.deliveryMethods[0],
      safePointId: PLATFORM_CONFIG.safeMeetingPoints[0]?.id || null,

      setIsOpen: (isOpen) => set({ isOpen }),

      setSelectedDeliveryMethod: (method) =>
        set({ selectedDeliveryMethod: method }),

      setSafePointId: (safePointId) => set({ safePointId }),

      addItem: (item) => {
        const { items } = get();
        const existingIndex = items.findIndex(
          (i) =>
            (item.type === "product" && i.productId === item.productId) ||
            (item.type === "service" &&
              i.serviceId === item.serviceId &&
              i.workshopId === item.workshopId)
        );

        if (existingIndex > -1) {
          const current = items[existingIndex];
          // If product, check stock
          if (current.product && current.quantity + item.quantity > current.product.stock) {
            return;
          }
          const updated = [...items];
          updated[existingIndex] = {
            ...current,
            quantity: current.quantity + item.quantity,
          };
          set({ items: updated, isOpen: true });
        } else {
          set({
            items: [
              ...items,
              {
                ...item,
                id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
              },
            ],
            isOpen: true,
          });
        }
      },

      addProduct: (product, workshopName) => {
        const { items } = get();
        const existing = items.find(
          (i) => i.type === "product" && i.productId === product.id
        );
        const currentQty = existing ? existing.quantity : 0;

        if (currentQty >= product.stock) {
          return false;
        }

        get().addItem({
          type: "product",
          productId: product.id,
          product,
          quantity: 1,
          unitPrice: product.price,
          workshopId: product.workshopId,
          workshopName,
        });
        return true;
      },

      addService: (service, workshop) => {
        get().addItem({
          type: "service",
          serviceId: service.id,
          service,
          quantity: 1,
          unitPrice: service.fixedPrice,
          workshopId: workshop.id,
          workshopName: workshop.name,
        });
      },

      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },

      updateQuantity: (id, delta) => {
        const updated = get().items
          .map((i) => {
            if (i.id === id) {
              const newQty = i.quantity + delta;
              if (newQty <= 0) return null;
              // Check stock for products
              if (delta > 0 && i.product && newQty > i.product.stock) {
                return i;
              }
              return { ...i, quantity: newQty };
            }
            return i;
          })
          .filter(Boolean) as CartItem[];

        set({ items: updated });
      },

      clearCart: () => {
        set({ items: [] });
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0
        );
      },

      getShippingCost: () => {
        const { items, selectedDeliveryMethod } = get();
        const hasProducts = items.some((i) => i.type === "product");
        return hasProducts ? selectedDeliveryMethod.cost : 0;
      },

      getTotal: () => {
        return get().getSubtotal() + get().getShippingCost();
      },

      getItemsByWorkshop: () => {
        const { items } = get();
        const groups: Record<string, WorkshopCartGroup> = {};

        items.forEach((item) => {
          if (!groups[item.workshopId]) {
            groups[item.workshopId] = {
              workshopId: item.workshopId,
              workshopName: item.workshopName,
              items: [],
              subtotal: 0,
            };
          }
          groups[item.workshopId].items.push(item);
          groups[item.workshopId].subtotal += item.unitPrice * item.quantity;
        });

        return groups;
      },

      getSuggestedServices: () => {
        const { items } = get();
        const productItems = items.filter((i) => i.type === "product");
        if (productItems.length === 0) return [];

        const lastProduct = productItems[productItems.length - 1];
        const workshopId = lastProduct.workshopId;
        const seedWorkshop = SEED_WORKSHOPS.find((w) => w.id === workshopId);

        const workshop: Workshop = seedWorkshop || {
          id: workshopId,
          slug: workshopId,
          name: lastProduct.workshopName,
          technicianName: "Técnico Verificado",
          isVerified: true,
          verificationStatus: "APPROVED",
          rating: 5.0,
          reviewCount: 0,
          completedJobs: 0,
          neighborhood: "Centro",
          address: "Cartagena de Indias",
          bio: "",
          specialties: [],
          serviceIds: ["srv-diag-01", "srv-maint-02", "srv-repot-03"],
        };

        const existingServiceIds = new Set(
          items
            .filter((i) => i.type === "service" && i.workshopId === workshopId)
            .map((i) => i.serviceId)
        );

        return SEED_TECHNICAL_SERVICES.filter(
          (s) => workshop.serviceIds.includes(s.id) && !existingServiceIds.has(s.id)
        ).map((service) => ({
          service,
          workshop,
        }));
      },
    }),
    {
      name: "techrelife-cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        selectedDeliveryMethod: state.selectedDeliveryMethod,
        safePointId: state.safePointId,
      }),
    }
  )
);

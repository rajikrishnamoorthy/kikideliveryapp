import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Cake, CakeSize, DeliverySlot } from '../types';

// Cart item interface
export interface CartItem {
  id: string;
  cake: Cake;
  selectedSize: CakeSize;
  quantity: number;
  deliveryDate: string;
  customizations?: {
    message?: string;
    selectedColors?: string[];
    selectedFlavors?: string[];
    selectedToppings?: string[];
    referenceImage?: string | null;
    totalCustomizationPrice?: number;
  };
  itemPrice: number;
  totalPrice: number;
}

// Cart state interface
interface CartState {
  items: CartItem[];
  deliverySlot: DeliverySlot | null;
  promoCode: string | null;
  promoDiscount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  isLoading: boolean;
  error: string | null;
}

// Cart actions
type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'APPLY_PROMO_CODE'; payload: { code: string; discount: number } }
  | { type: 'REMOVE_PROMO_CODE' }
  | { type: 'SET_DELIVERY_SLOT'; payload: DeliverySlot }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

// Initial state
const initialState: CartState = {
  items: [],
  deliverySlot: null,
  promoCode: null,
  promoDiscount: 0,
  subtotal: 0,
  deliveryFee: 0,
  total: 0,
  isLoading: false,
  error: null,
};

// Cart reducer
function cartReducer(state: CartState, action: CartAction): CartState {
  let newState: CartState;

  switch (action.type) {
    case 'ADD_ITEM':
      // Check if item already exists (same cake, size, customizations)
      const existingItemIndex = state.items.findIndex(
        item =>
          item.cake.id === action.payload.cake.id &&
          item.selectedSize.id === action.payload.selectedSize.id &&
          JSON.stringify(item.customizations) ===
            JSON.stringify(action.payload.customizations)
      );

      if (existingItemIndex >= 0) {
        // Update quantity of existing item
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity:
            updatedItems[existingItemIndex].quantity + action.payload.quantity,
          totalPrice:
            (updatedItems[existingItemIndex].quantity +
              action.payload.quantity) *
            updatedItems[existingItemIndex].itemPrice,
        };
        newState = { ...state, items: updatedItems };
      } else {
        // Add new item
        newState = { ...state, items: [...state.items, action.payload] };
      }
      break;

    case 'REMOVE_ITEM':
      newState = {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };
      break;

    case 'UPDATE_QUANTITY':
      newState = {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? {
                ...item,
                quantity: action.payload.quantity,
                totalPrice: action.payload.quantity * item.itemPrice,
              }
            : item
        ),
      };
      break;

    case 'APPLY_PROMO_CODE':
      newState = {
        ...state,
        promoCode: action.payload.code,
        promoDiscount: action.payload.discount,
      };
      break;

    case 'REMOVE_PROMO_CODE':
      newState = {
        ...state,
        promoCode: null,
        promoDiscount: 0,
      };
      break;

    case 'SET_DELIVERY_SLOT':
      newState = {
        ...state,
        deliverySlot: action.payload,
        deliveryFee: action.payload.price,
      };
      break;

    case 'CLEAR_CART':
      newState = { ...initialState };
      break;

    case 'SET_LOADING':
      newState = { ...state, isLoading: action.payload };
      break;

    case 'SET_ERROR':
      newState = { ...state, error: action.payload };
      break;

    default:
      return state;
  }

  // Recalculate totals
  const subtotal = newState.items.reduce(
    (sum, item) => sum + item.totalPrice,
    0
  );
  const total = subtotal + newState.deliveryFee - newState.promoDiscount;

  return {
    ...newState,
    subtotal,
    total: Math.max(0, total), // Ensure total is never negative
  };
}

// Context interface
interface CartContextType {
  state: CartState;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  applyPromoCode: (code: string) => Promise<void>;
  removePromoCode: () => void;
  setDeliverySlot: (slot: DeliverySlot) => void;
  clearCart: () => void;
  setError: (error: string | null) => void;
}

// Create context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Cart provider component
interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = (item: Omit<CartItem, 'id'>) => {
    const cartItem: CartItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    dispatch({ type: 'ADD_ITEM', payload: cartItem });
  };

  const removeItem = (id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
    } else {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
    }
  };

  const applyPromoCode = async (code: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Simulate API call to validate promo code
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock promo code validation
      const promoDiscounts: { [key: string]: number } = {
        SAVE10: 50,
        WELCOME20: 100,
        FIRST50: 150,
        BIRTHDAY: 75,
      };

      const discount = promoDiscounts[code.toUpperCase()];

      if (discount) {
        dispatch({
          type: 'APPLY_PROMO_CODE',
          payload: { code: code.toUpperCase(), discount },
        });
      } else {
        throw new Error('Invalid promo code');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload:
          error instanceof Error ? error.message : 'Failed to apply promo code',
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const removePromoCode = () => {
    dispatch({ type: 'REMOVE_PROMO_CODE' });
  };

  const setDeliverySlot = (slot: DeliverySlot) => {
    dispatch({ type: 'SET_DELIVERY_SLOT', payload: slot });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const value: CartContextType = {
    state,
    addItem,
    removeItem,
    updateQuantity,
    applyPromoCode,
    removePromoCode,
    setDeliverySlot,
    clearCart,
    setError,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Custom hook to use cart context
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WishlistItem, Cake } from '../types';

// Wishlist state interface
interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  error: string | null;
}

// Wishlist actions
type WishlistAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_ITEMS'; payload: WishlistItem[] }
  | { type: 'ADD_ITEM'; payload: WishlistItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'CLEAR_WISHLIST' };

// Initial state
const initialState: WishlistState = {
  items: [],
  isLoading: false,
  error: null,
};

// Wishlist reducer
function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case 'SET_ITEMS':
      return {
        ...state,
        items: action.payload,
        isLoading: false,
        error: null,
      };
    case 'ADD_ITEM':
      return {
        ...state,
        items: [...state.items, action.payload],
        error: null,
      };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
        error: null,
      };
    case 'CLEAR_WISHLIST':
      return {
        ...state,
        items: [],
        error: null,
      };
    default:
      return state;
  }
}

// Context interface
interface WishlistContextType {
  state: WishlistState;
  addToWishlist: (cake: Cake) => Promise<void>;
  removeFromWishlist: (itemId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  loadWishlist: () => Promise<void>;
  isInWishlist: (cakeId: string) => boolean;
  shareWishlist: () => Promise<void>;
}

// Create context
const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

// Storage key for AsyncStorage
const WISHLIST_STORAGE_KEY = '@kiki_wishlist';

// Wishlist provider component
interface WishlistProviderProps {
  children: ReactNode;
}

export function WishlistProvider({ children }: WishlistProviderProps) {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);

  // Load wishlist from AsyncStorage
  const loadWishlist = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const storedWishlist = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
      if (storedWishlist) {
        const items: WishlistItem[] = JSON.parse(storedWishlist);
        dispatch({ type: 'SET_ITEMS', payload: items });
      } else {
        dispatch({ type: 'SET_ITEMS', payload: [] });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load wishlist' });
    }
  };

  // Save wishlist to AsyncStorage
  const saveWishlist = async (items: WishlistItem[]) => {
    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save wishlist:', error);
    }
  };

  // Add item to wishlist
  const addToWishlist = async (cake: Cake) => {
    try {
      // Check if item already exists
      const existingItem = state.items.find(item => item.cakeId === cake.id);
      if (existingItem) {
        dispatch({ type: 'SET_ERROR', payload: 'Item already in wishlist' });
        return;
      }

      const newItem: WishlistItem = {
        id: `wishlist_${cake.id}_${Date.now()}`,
        cakeId: cake.id,
        cake,
        addedAt: new Date().toISOString(),
      };

      dispatch({ type: 'ADD_ITEM', payload: newItem });
      
      // Save to storage
      const updatedItems = [...state.items, newItem];
      await saveWishlist(updatedItems);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to add item to wishlist' });
    }
  };

  // Remove item from wishlist
  const removeFromWishlist = async (itemId: string) => {
    try {
      dispatch({ type: 'REMOVE_ITEM', payload: itemId });
      
      // Save to storage
      const updatedItems = state.items.filter(item => item.id !== itemId);
      await saveWishlist(updatedItems);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to remove item from wishlist' });
    }
  };

  // Clear entire wishlist
  const clearWishlist = async () => {
    try {
      dispatch({ type: 'CLEAR_WISHLIST' });
      await AsyncStorage.removeItem(WISHLIST_STORAGE_KEY);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to clear wishlist' });
    }
  };

  // Check if cake is in wishlist
  const isInWishlist = (cakeId: string): boolean => {
    return state.items.some(item => item.cakeId === cakeId);
  };

  // Mock wishlist sharing functionality
  const shareWishlist = async () => {
    try {
      // Mock sharing - in real app would integrate with native sharing
      const shareText = `Check out my wishlist on Kiki Delivery! I have ${state.items.length} items saved.`;
      console.log('Sharing wishlist:', shareText);
      
      // Simulate sharing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For now, just show success message
      alert('Wishlist shared successfully! (Mock implementation)');
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to share wishlist' });
    }
  };

  const value: WishlistContextType = {
    state,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    loadWishlist,
    isInWishlist,
    shareWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

// Custom hook to use wishlist context
export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
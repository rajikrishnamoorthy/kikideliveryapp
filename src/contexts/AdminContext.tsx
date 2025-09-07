import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AdminRole, AdminUser } from '../types';

// Admin state interface
interface AdminState {
  currentUser: AdminUser | null;
  isLoading: boolean;
  error: string | null;
  currentView: 'now' | 'next' | 'incidents';
  selectedFilters: Record<string, string>;
}

// Admin actions
type AdminAction =
  | { type: 'SET_CURRENT_USER'; payload: AdminUser }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CURRENT_VIEW'; payload: 'now' | 'next' | 'incidents' }
  | { type: 'SET_FILTERS'; payload: Record<string, string> }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'LOGOUT' };

// Initial state
const initialState: AdminState = {
  currentUser: null,
  isLoading: false,
  error: null,
  currentView: 'now',
  selectedFilters: {},
};

// Admin reducer
function adminReducer(state: AdminState, action: AdminAction): AdminState {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return {
        ...state,
        currentUser: action.payload,
        error: null,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'SET_CURRENT_VIEW':
      return {
        ...state,
        currentView: action.payload,
      };
    case 'SET_FILTERS':
      return {
        ...state,
        selectedFilters: { ...state.selectedFilters, ...action.payload },
      };
    case 'CLEAR_FILTERS':
      return {
        ...state,
        selectedFilters: {},
      };
    case 'LOGOUT':
      return {
        ...initialState,
      };
    default:
      return state;
  }
}

// Context interface
interface AdminContextType {
  state: AdminState;
  setCurrentUser: (user: AdminUser) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentView: (view: 'now' | 'next' | 'incidents') => void;
  setFilters: (filters: Record<string, string>) => void;
  clearFilters: () => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  getUserRole: () => AdminRole | null;
}

// Create context
const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Admin provider component
interface AdminProviderProps {
  children: ReactNode;
}

export function AdminProvider({ children }: AdminProviderProps) {
  const [state, dispatch] = useReducer(adminReducer, initialState);

  const setCurrentUser = (user: AdminUser) => {
    dispatch({ type: 'SET_CURRENT_USER', payload: user });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const setCurrentView = (view: 'now' | 'next' | 'incidents') => {
    dispatch({ type: 'SET_CURRENT_VIEW', payload: view });
  };

  const setFilters = (filters: Record<string, string>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const clearFilters = () => {
    dispatch({ type: 'CLEAR_FILTERS' });
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const hasPermission = (permission: string): boolean => {
    if (!state.currentUser) return false;
    
    const { adminService } = require('../services/adminService');
    return adminService.hasPermission(state.currentUser.role, permission);
  };

  const getUserRole = (): AdminRole | null => {
    return state.currentUser?.role || null;
  };

  const value: AdminContextType = {
    state,
    setCurrentUser,
    setLoading,
    setError,
    setCurrentView,
    setFilters,
    clearFilters,
    logout,
    hasPermission,
    getUserRole,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

// Custom hook to use admin context
export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
} 
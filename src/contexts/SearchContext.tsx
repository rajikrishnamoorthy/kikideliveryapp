import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Cake } from '../types';
import { SearchFilters } from '../components/common';
import { api } from '../services/api';

// Search state interface
interface SearchState {
  query: string;
  results: Cake[];
  filters: SearchFilters;
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
}

// Search actions
type SearchAction =
  | { type: 'SET_QUERY'; payload: string }
  | { type: 'SEARCH_START'; payload: { query: string; filters: SearchFilters } }
  | { type: 'SEARCH_SUCCESS'; payload: Cake[] }
  | { type: 'SEARCH_FAILURE'; payload: string }
  | { type: 'SET_FILTERS'; payload: SearchFilters }
  | { type: 'CLEAR_SEARCH' }
  | { type: 'CLEAR_ERROR' };

// Initial state
const initialFilters: SearchFilters = {
  dietaryTags: [],
  priceRange: { min: 0, max: 5000 },
  sortBy: 'relevance',
  sortOrder: 'desc',
};

const initialState: SearchState = {
  query: '',
  results: [],
  filters: initialFilters,
  isLoading: false,
  error: null,
  hasSearched: false,
};

// Search reducer
function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case 'SET_QUERY':
      return {
        ...state,
        query: action.payload,
        error: null,
      };
    case 'SEARCH_START':
      return {
        ...state,
        query: action.payload.query,
        filters: action.payload.filters,
        isLoading: true,
        error: null,
        hasSearched: true,
      };
    case 'SEARCH_SUCCESS':
      return {
        ...state,
        results: action.payload,
        isLoading: false,
        error: null,
      };
    case 'SEARCH_FAILURE':
      return {
        ...state,
        results: [],
        isLoading: false,
        error: action.payload,
      };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: action.payload,
      };
    case 'CLEAR_SEARCH':
      return {
        ...initialState,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

// Context interface
interface SearchContextType {
  state: SearchState;
  setQuery: (query: string) => void;
  search: (query: string, filters?: SearchFilters) => Promise<void>;
  setFilters: (filters: SearchFilters) => void;
  clearSearch: () => void;
  clearError: () => void;
}

// Create context
const SearchContext = createContext<SearchContextType | undefined>(undefined);

// Search provider component
interface SearchProviderProps {
  children: ReactNode;
}

export function SearchProvider({ children }: SearchProviderProps) {
  const [state, dispatch] = useReducer(searchReducer, initialState);

  const setQuery = (query: string) => {
    dispatch({ type: 'SET_QUERY', payload: query });
  };

  const search = async (
    query: string,
    filters: SearchFilters = state.filters
  ) => {
    dispatch({ type: 'SEARCH_START', payload: { query, filters } });

    try {
      // Prepare search filters for API
      const searchFilters = {
        search: query.trim() || undefined,
        dietaryTags:
          filters.dietaryTags.length > 0 ? filters.dietaryTags : undefined,
        priceRange:
          filters.priceRange.min > 0 || filters.priceRange.max < 5000
            ? filters.priceRange
            : undefined,
        sortBy: filters.sortBy !== 'relevance' ? filters.sortBy : undefined,
        sortOrder:
          filters.sortBy !== 'relevance' ? filters.sortOrder : undefined,
      };

      const results = await api.getCakes(searchFilters);
      dispatch({ type: 'SEARCH_SUCCESS', payload: results });
    } catch (error) {
      dispatch({
        type: 'SEARCH_FAILURE',
        payload: error instanceof Error ? error.message : 'Search failed',
      });
    }
  };

  const setFilters = (filters: SearchFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const clearSearch = () => {
    dispatch({ type: 'CLEAR_SEARCH' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value: SearchContextType = {
    state,
    setQuery,
    search,
    setFilters,
    clearSearch,
    clearError,
  };

  return (
    <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
  );
}

// Custom hook to use search context
export function useSearch() {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
}

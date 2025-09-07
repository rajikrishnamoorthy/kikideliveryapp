import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationPreferences, AvailabilityNotification } from '../types';

// Notification state interface
interface NotificationState {
  preferences: NotificationPreferences;
  notifications: AvailabilityNotification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

// Notification actions
type NotificationAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PREFERENCES'; payload: NotificationPreferences }
  | { type: 'SET_NOTIFICATIONS'; payload: AvailabilityNotification[] }
  | { type: 'ADD_NOTIFICATION'; payload: AvailabilityNotification }
  | { type: 'MARK_AS_READ'; payload: string }
  | { type: 'MARK_ALL_AS_READ' }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'UPDATE_UNREAD_COUNT'; payload: number };

// Initial state
const initialPreferences: NotificationPreferences = {
  availabilityNotifications: true,
  priceDropNotifications: true,
  newCakeNotifications: false,
  orderUpdates: true,
};

const initialState: NotificationState = {
  preferences: initialPreferences,
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

// Notification reducer
function notificationReducer(state: NotificationState, action: NotificationAction): NotificationState {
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
    case 'SET_PREFERENCES':
      return {
        ...state,
        preferences: action.payload,
        error: null,
      };
    case 'SET_NOTIFICATIONS':
      const unreadCount = action.payload.filter(n => !n.read).length;
      return {
        ...state,
        notifications: action.payload,
        unreadCount,
        isLoading: false,
        error: null,
      };
    case 'ADD_NOTIFICATION':
      const newNotifications = [action.payload, ...state.notifications];
      const newUnreadCount = newNotifications.filter(n => !n.read).length;
      return {
        ...state,
        notifications: newNotifications,
        unreadCount: newUnreadCount,
        error: null,
      };
    case 'MARK_AS_READ':
      const updatedNotifications = state.notifications.map(n =>
        n.id === action.payload ? { ...n, read: true } : n
      );
      const updatedUnreadCount = updatedNotifications.filter(n => !n.read).length;
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: updatedUnreadCount,
      };
    case 'MARK_ALL_AS_READ':
      const allReadNotifications = state.notifications.map(n => ({ ...n, read: true }));
      return {
        ...state,
        notifications: allReadNotifications,
        unreadCount: 0,
      };
    case 'CLEAR_NOTIFICATIONS':
      return {
        ...state,
        notifications: [],
        unreadCount: 0,
      };
    case 'UPDATE_UNREAD_COUNT':
      return {
        ...state,
        unreadCount: action.payload,
      };
    default:
      return state;
  }
}

// Context interface
interface NotificationContextType {
  state: NotificationState;
  loadPreferences: () => Promise<void>;
  updatePreferences: (preferences: NotificationPreferences) => Promise<void>;
  loadNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearNotifications: () => Promise<void>;
  simulateAvailabilityNotification: (cakeId: string, cakeName: string) => Promise<void>;
}

// Create context
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Storage keys for AsyncStorage
const PREFERENCES_STORAGE_KEY = '@kiki_notification_preferences';
const NOTIFICATIONS_STORAGE_KEY = '@kiki_notifications';

// Notification provider component
interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  // Load notification preferences from AsyncStorage
  const loadPreferences = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const storedPreferences = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (storedPreferences) {
        const preferences: NotificationPreferences = JSON.parse(storedPreferences);
        dispatch({ type: 'SET_PREFERENCES', payload: preferences });
      } else {
        dispatch({ type: 'SET_PREFERENCES', payload: initialPreferences });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load notification preferences' });
    }
  };

  // Update notification preferences
  const updatePreferences = async (preferences: NotificationPreferences) => {
    try {
      await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
      dispatch({ type: 'SET_PREFERENCES', payload: preferences });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update notification preferences' });
    }
  };

  // Load notifications from AsyncStorage
  const loadNotifications = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const storedNotifications = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (storedNotifications) {
        const notifications: AvailabilityNotification[] = JSON.parse(storedNotifications);
        dispatch({ type: 'SET_NOTIFICATIONS', payload: notifications });
      } else {
        dispatch({ type: 'SET_NOTIFICATIONS', payload: [] });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load notifications' });
    }
  };

  // Save notifications to AsyncStorage
  const saveNotifications = async (notifications: AvailabilityNotification[]) => {
    try {
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    } catch (error) {
      console.error('Failed to save notifications:', error);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      dispatch({ type: 'MARK_AS_READ', payload: notificationId });
      
      // Save to storage
      const updatedNotifications = state.notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      );
      await saveNotifications(updatedNotifications);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to mark notification as read' });
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      dispatch({ type: 'MARK_ALL_AS_READ' });
      
      // Save to storage
      const allReadNotifications = state.notifications.map(n => ({ ...n, read: true }));
      await saveNotifications(allReadNotifications);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to mark all notifications as read' });
    }
  };

  // Clear all notifications
  const clearNotifications = async () => {
    try {
      dispatch({ type: 'CLEAR_NOTIFICATIONS' });
      await AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to clear notifications' });
    }
  };

  // Simulate availability notification (mock implementation)
  const simulateAvailabilityNotification = async (cakeId: string, cakeName: string) => {
    try {
      // Only create notification if availability notifications are enabled
      if (!state.preferences.availabilityNotifications) {
        return;
      }

      const notification: AvailabilityNotification = {
        id: `notification_${cakeId}_${Date.now()}`,
        cakeId,
        cakeName,
        message: `Good news! "${cakeName}" is now available for order. Don't miss out!`,
        type: 'availability',
        createdAt: new Date().toISOString(),
        read: false,
      };

      dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
      
      // Save to storage
      const updatedNotifications = [notification, ...state.notifications];
      await saveNotifications(updatedNotifications);

      // In a real app, this would trigger a push notification
      console.log('Availability notification created:', notification);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create availability notification' });
    }
  };

  const value: NotificationContextType = {
    state,
    loadPreferences,
    updatePreferences,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    simulateAvailabilityNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

// Custom hook to use notification context
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
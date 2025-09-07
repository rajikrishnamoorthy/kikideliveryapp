import React, { ReactNode } from 'react';
import { AuthProvider } from './AuthContext';
import { AppProvider } from './AppContext';
import { SearchProvider } from './SearchContext';
import { CartProvider } from './CartContext';
import { WishlistProvider } from './WishlistContext';
import { NotificationProvider } from './NotificationContext';
import { AdminProvider } from './AdminContext';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <AppProvider>
      <AuthProvider>
        <SearchProvider>
          <CartProvider>
            <WishlistProvider>
              <NotificationProvider>
                <AdminProvider>{children}</AdminProvider>
              </NotificationProvider>
            </WishlistProvider>
          </CartProvider>
        </SearchProvider>
      </AuthProvider>
    </AppProvider>
  );
}

// Re-export hooks for convenience
export { useAuth } from './AuthContext';
export { useApp } from './AppContext';
export { useSearch } from './SearchContext';
export { useCart } from './CartContext';
export { useWishlist } from './WishlistContext';
export { useNotifications } from './NotificationContext';
export { useAdmin } from './AdminContext';

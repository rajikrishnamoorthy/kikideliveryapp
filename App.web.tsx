// Polyfills for AWS SDK and crypto support
import 'react-native-get-random-values';

// Set up global polyfills
import { Buffer } from '@craftzdog/react-native-buffer';
global.Buffer = Buffer;

import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Providers, useAuth, useApp, useCart } from './src/contexts';
import { SearchScreen } from './src/screens/SearchScreen';
import { CartScreen } from './src/screens/CartScreen';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { RecommendationsScreen } from './src/screens/RecommendationsScreen';
import { WishlistScreen } from './src/screens/WishlistScreen';
import { NotificationHistoryScreen } from './src/screens/NotificationHistoryScreen';
import { CommandCenterScreen } from './src/screens/admin/CommandCenterScreen';

function SimpleApp() {
  const [currentScreen, setCurrentScreen] = useState<
    | 'home'
    | 'search'
    | 'cart'
    | 'checkout'
    | 'recommendations'
    | 'wishlist'
    | 'notifications'
    | 'admin'
  >('home');
  const { state: authState, login, logout } = useAuth();
  const { state: appState } = useApp();
  const { state: cartState } = useCart();

  // determine if current user is admin (has role field)
  const isAdmin =
    authState.isAuthenticated &&
    authState.user &&
    Object.prototype.hasOwnProperty.call(authState.user, 'role');

  // Generic login helper so we can reuse for both normal and admin demo users
  const handleLogin = async (
    email: string = 'test@example.com',
    password: string = 'password',
  ) => {
    try {
      await login(email, password);
      alert('Logged in successfully!');
    } catch (error) {
      alert('Login failed');
    }
  };

  const handleLogout = () => {
    logout();
    alert('Logged out successfully!');
  };

  const renderHeader = () => (
    <View style={styles.mobileHeader}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setCurrentScreen('home')}
      >
        <Text style={styles.backButtonText}>← Back to Home</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {currentScreen === 'search' && 'Search Cakes'}
        {currentScreen === 'cart' && 'Shopping Cart'}
        {currentScreen === 'checkout' && 'Checkout'}
        {currentScreen === 'recommendations' && 'Recommendations'}
        {currentScreen === 'wishlist' && 'My Wishlist'}
        {currentScreen === 'notifications' && 'Notifications'}
        {currentScreen === 'admin' && 'Admin Panel'}
      </Text>
      {cartState.items.length > 0 && currentScreen !== 'cart' && (
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => setCurrentScreen('cart')}
        >
          <Text style={styles.cartButtonText}>
            🛒 ({cartState.items.length})
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderScreenContent = () => {
    switch (currentScreen) {
      case 'search':
        return <SearchScreen />;
      case 'cart':
        return (
          <CartScreen
            onBack={() => setCurrentScreen('home')}
            onProceedToCheckout={() => setCurrentScreen('checkout')}
          />
        );
      case 'checkout':
        return (
          <CheckoutScreen
            onBack={() => setCurrentScreen('cart')}
            onPaymentSuccess={orderId => {
              setCurrentScreen('home');
              // In a real app, you might navigate to an order confirmation screen
            }}
          />
        );
      case 'recommendations':
        return <RecommendationsScreen navigation={{ navigate: setCurrentScreen }} />;
      case 'wishlist':
        return <WishlistScreen navigation={{ navigate: setCurrentScreen }} />;
      case 'notifications':
        return <NotificationHistoryScreen navigation={{ navigate: setCurrentScreen }} />;
      case 'admin':
        return <CommandCenterScreen navigation={{ navigate: setCurrentScreen }} />;
      default:
        return (
          <ScrollView style={styles.homeContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Kiki Delivery App</Text>
            <Text style={styles.subtitle}>PoC Version - Web</Text>

            {authState.isAuthenticated ? (
              <View style={styles.userInfo}>
                <Text style={styles.welcomeText}>
                  Welcome, {authState.user?.name}!
                </Text>
                <TouchableOpacity style={styles.button} onPress={handleLogout}>
                  <Text style={styles.buttonText}>Logout</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.authSection}>
                <Text style={styles.authText}>Not logged in</Text>
                {/* Regular customer login */}
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleLogin()}
                >
                  <Text style={styles.buttonText}>Login (Demo)</Text>
                </TouchableOpacity>

                {/* Admin demo login */}
                <TouchableOpacity
                  style={[styles.button, { marginTop: 10 }]}
                  onPress={() => handleLogin('admin@kiki.com', 'password')}
                >
                  <Text style={styles.buttonText}>Login as Admin (Demo)</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.navigationSection}>
              {/* Customer navigation buttons – hide if admin */}
              {!isAdmin && (
                <>
                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => setCurrentScreen('search')}
                  >
                    <Text style={styles.navButtonText}>🔍 Search Cakes</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => setCurrentScreen('recommendations')}
                  >
                    <Text style={styles.navButtonText}>✨ Recommendations</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => setCurrentScreen('wishlist')}
                  >
                    <Text style={styles.navButtonText}>💝 My Wishlist</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => setCurrentScreen('notifications')}
                  >
                    <Text style={styles.navButtonText}>🔔 Notifications</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Admin panel button (visible only when admin role detected) */}
              {isAdmin && (
                <TouchableOpacity
                  style={[styles.navButton, { backgroundColor: '#34C759' }]}
                  onPress={() => setCurrentScreen('admin')}
                >
                  <Text style={styles.navButtonText}>⚙️ Admin Panel</Text>
                </TouchableOpacity>
              )}

              {cartState.items.length > 0 && !isAdmin && (
                <TouchableOpacity
                  style={[styles.navButton, styles.cartNavButton]}
                  onPress={() => setCurrentScreen('cart')}
                >
                  <Text style={styles.navButtonText}>
                    🛒 Cart ({cartState.items.length})
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {authState.isLoading && (
              <Text style={styles.loadingText}>Loading...</Text>
            )}
            {authState.error && (
              <Text style={styles.errorText}>Error: {authState.error}</Text>
            )}
            {appState.isLoading && (
              <Text style={styles.loadingText}>App Loading...</Text>
            )}
            {appState.error && (
              <Text style={styles.errorText}>App Error: {appState.error}</Text>
            )}
          </ScrollView>
        );
    }
  };

  return (
    <View style={styles.webContainer}>
      {/* Decorative cake-themed background elements */}
      <View style={styles.backgroundDecoration}>
        <Text style={[styles.decorativeEmoji, styles.emoji1]}>🍰</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji2]}>🧁</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji3]}>🎂</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji4]}>🍰</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji5]}>🧁</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji6]}>🎂</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji7]}>🍰</Text>
        <Text style={[styles.decorativeEmoji, styles.emoji8]}>🧁</Text>
      </View>
      
      <View style={styles.mobileContainer}>
        {currentScreen !== 'home' && renderHeader()}
        {renderScreenContent()}
        <StatusBar style="auto" />
      </View>
    </View>
  );
}

export default function App() {
  return (
    <Providers>
      <SimpleApp />
    </Providers>
  );
}

const styles = StyleSheet.create({
  // Web container that centers the mobile container
  webContainer: {
    flex: 1,
    backgroundColor: '#fdf8f3',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 800,
    padding: 20,
    position: 'relative',
  },
  // Mobile-friendly container in the center
  mobileContainer: {
    width: '100%',
    maxWidth: 560,
    minHeight: 600,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
    flex: 1,
    maxHeight: 800,
  },
  // Header for non-home screens
  mobileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
    minHeight: 60,
  },
  backButton: {
    marginRight: 16,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  cartButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  cartButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  // Home screen content
  homeContent: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    color: '#333',
    textAlign: 'center',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 30,
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginHorizontal: 10,
  },
  welcomeText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 15,
    fontWeight: '500',
  },
  authSection: {
    alignItems: 'center',
    marginBottom: 30,
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginHorizontal: 10,
  },
  authText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  navigationSection: {
    marginTop: 20,
    paddingHorizontal: 10,
  },
  navButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    marginVertical: 6,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cartNavButton: {
    backgroundColor: '#FF6B35',
  },
  navButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 14,
    color: '#007AFF',
    marginTop: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    marginTop: 20,
    textAlign: 'center',
    backgroundColor: '#FFE5E5',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  // Background decoration styles
  backgroundDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  decorativeEmoji: {
    position: 'absolute',
    fontSize: 40,
    opacity: 0.1,
    zIndex: 0,
  },
  emoji1: {
    top: '10%',
    left: '5%',
    transform: [{ rotate: '-15deg' }],
  },
  emoji2: {
    top: '20%',
    right: '8%',
    transform: [{ rotate: '20deg' }],
  },
  emoji3: {
    top: '35%',
    left: '3%',
    transform: [{ rotate: '10deg' }],
  },
  emoji4: {
    top: '50%',
    right: '5%',
    transform: [{ rotate: '-10deg' }],
  },
  emoji5: {
    top: '65%',
    left: '7%',
    transform: [{ rotate: '25deg' }],
  },
  emoji6: {
    top: '75%',
    right: '10%',
    transform: [{ rotate: '-20deg' }],
  },
  emoji7: {
    top: '85%',
    left: '15%',
    transform: [{ rotate: '15deg' }],
  },
  emoji8: {
    top: '90%',
    right: '15%',
    transform: [{ rotate: '-25deg' }],
  },
});

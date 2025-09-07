import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { useWishlist, useNotifications } from '../contexts';
import { WishlistItem } from '../types';
import { NotificationPreferences } from '../components/common/NotificationPreferences';

interface WishlistItemCardProps {
  item: WishlistItem;
  onRemove: (itemId: string) => void;
}

function WishlistItemCard({ item, onRemove }: WishlistItemCardProps) {
  const handleRemove = () => {
    Alert.alert(
      'Remove from Wishlist',
      `Are you sure you want to remove "${item.cake.name}" from your wishlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => onRemove(item.id) },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.itemCard}>
      <Image source={{ uri: item.cake.images[0] }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.cake.name}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.cake.description}
        </Text>
        <Text style={styles.itemPrice}>₹{item.cake.price}</Text>
        <View style={styles.itemMeta}>
          <Text style={styles.bakeryName}>{item.cake.bakeryName}</Text>
          <Text style={styles.addedDate}>Added {formatDate(item.addedAt)}</Text>
        </View>
        <View style={styles.dietaryTags}>
          {item.cake.dietaryTags.slice(0, 2).map((tag, index) => (
            <View key={index} style={styles.dietaryTag}>
              <Text style={styles.dietaryTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.removeButton} onPress={handleRemove}>
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

interface EmptyWishlistProps {
  onBrowse: () => void;
}

function EmptyWishlist({ onBrowse }: EmptyWishlistProps) {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>💝</Text>
      <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
      <Text style={styles.emptyDescription}>
        Save your favorite cakes here to order them later
      </Text>
      <TouchableOpacity style={styles.browseButton} onPress={onBrowse}>
        <Text style={styles.browseButtonText}>Browse Cakes</Text>
      </TouchableOpacity>
    </View>
  );
}

interface WishlistScreenProps {
  navigation: any;
}

export function WishlistScreen({ navigation }: WishlistScreenProps) {
  const { state, loadWishlist, removeFromWishlist, clearWishlist, shareWishlist } = useWishlist();
  const { simulateAvailabilityNotification, loadNotifications } = useNotifications();
  const [showNotificationPrefs, setShowNotificationPrefs] = useState(false);

  useEffect(() => {
    loadWishlist();
    loadNotifications();
  }, []);

  const handleRefresh = () => {
    loadWishlist();
  };

  const handleClearWishlist = () => {
    if (state.items.length === 0) return;

    Alert.alert(
      'Clear Wishlist',
      'Are you sure you want to remove all items from your wishlist?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearWishlist },
      ]
    );
  };

  const handleShareWishlist = () => {
    if (state.items.length === 0) {
      Alert.alert('Empty Wishlist', 'Add some items to your wishlist before sharing');
      return;
    }
    shareWishlist();
  };

  const handleBrowseCakes = () => {
    navigation.navigate('Search');
  };

  const handleSimulateNotification = () => {
    if (state.items.length === 0) {
      Alert.alert('Empty Wishlist', 'Add some items to your wishlist to simulate notifications');
      return;
    }

    // Simulate availability notification for a random wishlist item
    const randomItem = state.items[Math.floor(Math.random() * state.items.length)];
    simulateAvailabilityNotification(randomItem.cakeId, randomItem.cake.name);
    
    Alert.alert(
      'Notification Simulated!',
      `You would receive a notification that "${randomItem.cake.name}" is now available.`,
      [{ text: 'OK' }]
    );
  };

  const renderWishlistItem = ({ item }: { item: WishlistItem }) => (
    <WishlistItemCard item={item} onRemove={removeFromWishlist} />
  );

  if (state.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading wishlist...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Wishlist</Text>
        {state.items.length > 0 && (
          <Text style={styles.itemCount}>
            {state.items.length} item{state.items.length !== 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        {state.items.length > 0 && (
          <>
            <TouchableOpacity style={styles.shareButton} onPress={handleShareWishlist}>
              <Text style={styles.shareButtonText}>Share Wishlist</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.clearButton} onPress={handleClearWishlist}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Notification Controls */}
      <View style={styles.notificationControls}>
        <TouchableOpacity 
          style={styles.notificationButton} 
          onPress={() => setShowNotificationPrefs(true)}
        >
          <Text style={styles.notificationButtonText}>🔔 Notification Settings</Text>
        </TouchableOpacity>
        {state.items.length > 0 && (
          <TouchableOpacity 
            style={styles.simulateButton} 
            onPress={handleSimulateNotification}
          >
            <Text style={styles.simulateButtonText}>Test Notification</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Error Message */}
      {state.error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{state.error}</Text>
        </View>
      )}

      {/* Wishlist Content */}
      {state.items.length === 0 ? (
        <EmptyWishlist onBrowse={handleBrowseCakes} />
      ) : (
        <FlatList
          data={state.items}
          renderItem={renderWishlistItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={state.isLoading} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Notification Preferences Modal */}
      <Modal
        visible={showNotificationPrefs}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <NotificationPreferences onClose={() => setShowNotificationPrefs(false)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  itemCount: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    gap: 12,
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF3B30',
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#FFE6E6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFB3B3',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 6,
  },
  itemMeta: {
    marginBottom: 8,
  },
  bakeryName: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  addedDate: {
    fontSize: 12,
    color: '#888',
  },
  dietaryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  dietaryTag: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  dietaryTagText: {
    fontSize: 10,
    color: '#2E7D32',
    fontWeight: '500',
  },
  itemActions: {
    justifyContent: 'center',
  },
  removeButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  browseButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  notificationControls: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    gap: 12,
  },
  notificationButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    alignItems: 'center',
  },
  notificationButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  simulateButton: {
    flex: 1,
    backgroundColor: '#28a745',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  simulateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
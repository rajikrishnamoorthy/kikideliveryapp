import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Cake } from '../../types';
import { useWishlist } from '../../contexts';
import { formatCurrency } from '../../utils/currency';

interface CakeCardProps {
  cake: Cake;
  onPress: () => void;
  showReasonCodes?: boolean;
}

export function CakeCard({
  cake,
  onPress,
  showReasonCodes = false,
}: CakeCardProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist, state } = useWishlist();
  const inWishlist = isInWishlist(cake.id);

  const handleWishlistToggle = async () => {
    if (inWishlist) {
      // Find the wishlist item to remove
      const wishlistItem = state.items.find(item => item.cakeId === cake.id);
      if (wishlistItem) {
        await removeFromWishlist(wishlistItem.id);
      }
    } else {
      await addToWishlist(cake);
    }
  };

  const formatPrice = (price: number) => {
    return formatCurrency(price);
  };

  const getDietaryBadgeColor = (tag: string) => {
    switch (tag.toLowerCase()) {
      case 'vegan':
        return '#4CAF50';
      case 'vegetarian':
        return '#8BC34A';
      case 'eggless':
        return '#FF9800';
      case 'gluten-free':
        return '#9C27B0';
      case 'sugar-free':
        return '#2196F3';
      case 'dairy-free':
        return '#00BCD4';
      default:
        return '#757575';
    }
  };

  const getCustomizableBadge = () => {
    if (cake.customizable) {
      return (
        <View style={[styles.badge, { backgroundColor: '#FF4081' }]}>
          <Text style={styles.badgeText}>Customizable</Text>
        </View>
      );
    }
    return null;
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';

    for (let i = 0; i < fullStars; i++) {
      stars += '⭐';
    }
    if (hasHalfStar) {
      stars += '⭐'; // Using full star for simplicity
    }

    return stars || '⭐';
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: cake.images[0] }} style={styles.image} />
        {cake.rating >= 4.5 && (
          <View style={styles.bestsellerBadge}>
            <Text style={styles.bestsellerText}>Bestseller</Text>
          </View>
        )}
        <TouchableOpacity 
          style={styles.wishlistButton} 
          onPress={handleWishlistToggle}
        >
          <Text style={styles.wishlistIcon}>
            {inWishlist ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={2}>
            {cake.name}
          </Text>
          <Text style={styles.price}>{formatPrice(cake.price)}</Text>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {cake.description}
        </Text>

        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>
            {getRatingStars(cake.rating)} {cake.rating}
          </Text>
          <Text style={styles.reviewCount}>({cake.reviewCount} reviews)</Text>
        </View>

        <View style={styles.badgeContainer}>
          {cake.dietaryTags.slice(0, 3).map((tag, index) => (
            <View
              key={index}
              style={[
                styles.badge,
                { backgroundColor: getDietaryBadgeColor(tag) },
              ]}
            >
              <Text style={styles.badgeText}>{tag}</Text>
            </View>
          ))}
          {getCustomizableBadge()}
        </View>

        <View style={styles.footer}>
          <Text style={styles.bakery}>🏪 {cake.bakeryName}</Text>
          <View style={styles.sizeInfo}>
            <Text style={styles.sizeText}>
              {cake.sizes.length} size{cake.sizes.length !== 1 ? 's' : ''}{' '}
              available
            </Text>
          </View>
        </View>

        {showReasonCodes && (
          <View style={styles.reasonContainer}>
            <Text style={styles.reasonTitle}>Why this cake?</Text>
            <Text style={styles.reasonText}>
              Matches your preferences • High rating • Popular choice
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  bestsellerBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FF4081',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bestsellerText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  wishlistButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  wishlistIcon: {
    fontSize: 18,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rating: {
    fontSize: 14,
    color: '#333',
    marginRight: 8,
  },
  reviewCount: {
    fontSize: 12,
    color: '#999',
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bakery: {
    fontSize: 12,
    color: '#666',
  },
  sizeInfo: {
    alignItems: 'flex-end',
  },
  sizeText: {
    fontSize: 12,
    color: '#007AFF',
  },
  reasonContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  reasonTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 11,
    color: '#666',
    lineHeight: 16,
  },
});

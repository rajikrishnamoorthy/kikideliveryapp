import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Cake, CakeSize, DeliverySlot } from '../types';
import { api } from '../services/api';
import { useCart } from '../contexts';
import { formatCurrency } from '../utils/currency';

interface ProductDetailScreenProps {
  cakeId: string;
  onBack: () => void;
  onCustomize?: (cake: Cake) => void;
}

export function ProductDetailScreen({
  cakeId,
  onBack,
  onCustomize,
}: ProductDetailScreenProps) {
  const { addItem } = useCart();
  const [cake, setCake] = useState<Cake | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<CakeSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedDeliveryDate, setSelectedDeliveryDate] = useState<string>('');
  const [deliverySlots, setDeliverySlots] = useState<DeliverySlot[]>([]);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    loadCakeDetails();
    loadDeliverySlots();
  }, [cakeId]);

  useEffect(() => {
    if (cake && cake.sizes.length > 0 && !selectedSize) {
      setSelectedSize(cake.sizes[0]);
    }
  }, [cake]);

  const loadCakeDetails = async () => {
    try {
      setLoading(true);
      const cakeData = await api.getCakeById(cakeId);
      if (cakeData) {
        setCake(cakeData);
      } else {
        setError('Cake not found');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load cake details'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadDeliverySlots = async () => {
    try {
      const slots = await api.getDeliverySlots();
      setDeliverySlots(slots);
      if (slots.length > 0) {
        setSelectedDeliveryDate(slots[0].date);
      }
    } catch (err) {
      console.error('Failed to load delivery slots:', err);
    }
  };

  const handleSizeSelect = (size: CakeSize) => {
    setSelectedSize(size);
  };

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const calculateTotalPrice = () => {
    if (!selectedSize) return 0;
    return selectedSize.price * quantity;
  };

  const handleAddToCart = async () => {
    if (!cake || !selectedSize || !selectedDeliveryDate) {
      Alert.alert('Error', 'Please select size and delivery date');
      return;
    }

    setAddingToCart(true);
    try {
      // Simulate adding to cart
      await new Promise(resolve => setTimeout(resolve, 500));

      const itemPrice = selectedSize.price;
      const totalPrice = itemPrice * quantity;

      addItem({
        cake,
        selectedSize,
        quantity,
        deliveryDate: selectedDeliveryDate,
        itemPrice,
        totalPrice,
      });

      Alert.alert(
        'Added to Cart',
        `${cake.name} (${selectedSize.name}) x${quantity} has been added to your cart!`,
        [{ text: 'OK' }]
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleCustomize = () => {
    if (cake && onCustomize) {
      onCustomize(cake);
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

  const getAvailableDates = () => {
    const today = new Date();
    const dates = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date.toISOString().split('T')[0],
        label:
          i === 1
            ? 'Tomorrow'
            : date.toLocaleDateString('en-IN', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              }),
      });
    }
    return dates;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading cake details...</Text>
      </View>
    );
  }

  if (error || !cake) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>❌ {error || 'Cake not found'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadCakeDetails}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cake Details</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageGallery}>
          <Image
            source={{ uri: cake.images[selectedImageIndex] }}
            style={styles.mainImage}
          />
          {cake.images.length > 1 && (
            <View style={styles.imageIndicators}>
              {cake.images.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.indicator,
                    selectedImageIndex === index && styles.activeIndicator,
                  ]}
                  onPress={() => setSelectedImageIndex(index)}
                />
              ))}
            </View>
          )}
          {cake.rating >= 4.5 && (
            <View style={styles.bestsellerBadge}>
              <Text style={styles.bestsellerText}>Bestseller</Text>
            </View>
          )}
        </View>

        {/* Basic Info */}
        <View style={styles.basicInfo}>
          <Text style={styles.cakeName}>{cake.name}</Text>
          <Text style={styles.cakeDescription}>{cake.description}</Text>

          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>⭐ {cake.rating}</Text>
            <Text style={styles.reviewCount}>({cake.reviewCount} reviews)</Text>
            <Text style={styles.bakery}>🏪 {cake.bakeryName}</Text>
          </View>

          {/* Dietary Badges */}
          <View style={styles.badgeContainer}>
            {cake.dietaryTags.map((tag, index) => (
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
            {cake.customizable && (
              <View style={[styles.badge, { backgroundColor: '#FF4081' }]}>
                <Text style={styles.badgeText}>Customizable</Text>
              </View>
            )}
          </View>

          {/* Allergen Information */}
          {cake.allergens.length > 0 && (
            <View style={styles.allergenSection}>
              <Text style={styles.allergenTitle}>⚠️ Contains:</Text>
              <Text style={styles.allergenText}>
                {cake.allergens.join(', ')}
              </Text>
            </View>
          )}
        </View>

        {/* Size Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Size</Text>
          {cake.sizes.map(size => (
            <TouchableOpacity
              key={size.id}
              style={[
                styles.sizeOption,
                selectedSize?.id === size.id && styles.selectedSizeOption,
              ]}
              onPress={() => handleSizeSelect(size)}
            >
              <View style={styles.sizeInfo}>
                <Text style={styles.sizeName}>{size.name}</Text>
                <Text style={styles.sizeDetails}>
                  {size.weight} • Serves {size.serves}
                </Text>
              </View>
              <Text style={styles.sizePrice}>{formatPrice(size.price)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Delivery Date Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.dateContainer}>
              {getAvailableDates().map(dateOption => (
                <TouchableOpacity
                  key={dateOption.date}
                  style={[
                    styles.dateOption,
                    selectedDeliveryDate === dateOption.date &&
                      styles.selectedDateOption,
                  ]}
                  onPress={() => setSelectedDeliveryDate(dateOption.date)}
                >
                  <Text
                    style={[
                      styles.dateText,
                      selectedDeliveryDate === dateOption.date &&
                        styles.selectedDateText,
                    ]}
                  >
                    {dateOption.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Quantity Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quantity</Text>
          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              <Text
                style={[
                  styles.quantityButtonText,
                  quantity <= 1 && styles.disabledText,
                ]}
              >
                −
              </Text>
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(1)}
              disabled={quantity >= 10}
            >
              <Text
                style={[
                  styles.quantityButtonText,
                  quantity >= 10 && styles.disabledText,
                ]}
              >
                +
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Price Summary */}
        <View style={styles.priceSection}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              {selectedSize?.name} x {quantity}
            </Text>
            <Text style={styles.priceValue}>
              {formatPrice(calculateTotalPrice())}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {formatPrice(calculateTotalPrice())}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        {cake.customizable && (
          <TouchableOpacity
            style={styles.customizeButton}
            onPress={handleCustomize}
          >
            <Text style={styles.customizeButtonText}>🎨 Customize</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.addToCartButton,
            !selectedSize && styles.disabledButton,
          ]}
          onPress={handleAddToCart}
          disabled={!selectedSize || addingToCart}
        >
          {addingToCart ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.addToCartButtonText}>
              Add to Cart • {formatPrice(calculateTotalPrice())}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f8f9fa',
  },
  backBtn: {
    marginRight: 16,
  },
  backBtnText: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
  imageGallery: {
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#f5f5f5',
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: '#fff',
  },
  bestsellerBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: '#FF4081',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  bestsellerText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  basicInfo: {
    padding: 16,
  },
  cakeName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  cakeDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  rating: {
    fontSize: 16,
    color: '#333',
    marginRight: 12,
  },
  reviewCount: {
    fontSize: 14,
    color: '#999',
    marginRight: 16,
  },
  bakery: {
    fontSize: 14,
    color: '#666',
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  allergenSection: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  allergenTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 4,
  },
  allergenText: {
    fontSize: 14,
    color: '#856404',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  sizeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  selectedSizeOption: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  sizeInfo: {
    flex: 1,
  },
  sizeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sizeDetails: {
    fontSize: 14,
    color: '#666',
  },
  sizePrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  dateContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  dateOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginRight: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  selectedDateOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dateText: {
    fontSize: 14,
    color: '#333',
  },
  selectedDateText: {
    color: '#fff',
    fontWeight: '600',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#007AFF',
  },
  disabledText: {
    color: '#ccc',
  },
  quantityText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 32,
  },
  priceSection: {
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 16,
    color: '#666',
  },
  priceValue: {
    fontSize: 16,
    color: '#333',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  customizeButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  customizeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  addToCartButton: {
    flex: 2,
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  addToCartButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useCart, CartItem } from '../contexts/CartContext';
import { DeliverySlot } from '../types';
import { DeliverySlotPicker } from '../components/common/DeliverySlotPicker';
import { formatCurrency } from '../utils/currency';

interface CartScreenProps {
  onBack: () => void;
  onProceedToCheckout: () => void;
}

export function CartScreen({ onBack, onProceedToCheckout }: CartScreenProps) {
  const {
    state,
    removeItem,
    updateQuantity,
    applyPromoCode,
    removePromoCode,
    setDeliverySlot,
  } = useCart();
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [showDeliverySlotPicker, setShowDeliverySlotPicker] = useState(false);

  const formatPrice = (price: number) => formatCurrency(price);

  const handleQuantityChange = (itemId: string, change: number) => {
    const item = state.items.find(i => i.id === itemId);
    if (item) {
      const newQuantity = item.quantity + change;
      if (newQuantity >= 1 && newQuantity <= 10) {
        updateQuantity(itemId, newQuantity);
      }
    }
  };

  const handleRemoveItem = (itemId: string, itemName: string) => {
    Alert.alert('Remove Item', `Remove ${itemName} from cart?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeItem(itemId),
      },
    ]);
  };

  const handleApplyPromoCode = async () => {
    if (promoCodeInput.trim()) {
      await applyPromoCode(promoCodeInput.trim());
      if (!state.error) {
        setPromoCodeInput('');
      }
    }
  };

  const handleRemovePromoCode = () => {
    removePromoCode();
  };

  const handleSlotSelect = (slot: DeliverySlot) => {
    setDeliverySlot(slot);
    setShowDeliverySlotPicker(false);
  };

  const renderCartItem = (item: CartItem) => (
    <View key={item.id} style={styles.cartItem}>
      <Image source={{ uri: item.cake.images[0] }} style={styles.itemImage} />

      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.cake.name}
        </Text>
        <Text style={styles.itemSize}>
          {item.selectedSize.name} • {item.selectedSize.weight}
        </Text>

        {item.customizations && (
          <View style={styles.customizations}>
            {item.customizations.message && (
              <Text style={styles.customizationText}>
                💬 "{item.customizations.message}"
              </Text>
            )}
            {item.customizations.selectedColors &&
              item.customizations.selectedColors.length > 0 && (
                <Text style={styles.customizationText}>
                  🎨 Colors: {item.customizations.selectedColors.join(', ')}
                </Text>
              )}
            {item.customizations.selectedFlavors &&
              item.customizations.selectedFlavors.length > 0 && (
                <Text style={styles.customizationText}>
                  🍰 Flavors: {item.customizations.selectedFlavors.join(', ')}
                </Text>
              )}
            {item.customizations.selectedToppings &&
              item.customizations.selectedToppings.length > 0 && (
                <Text style={styles.customizationText}>
                  ✨ Toppings: {item.customizations.selectedToppings.join(', ')}
                </Text>
              )}
          </View>
        )}

        <Text style={styles.deliveryDate}>
          📅 Delivery:{' '}
          {new Date(item.deliveryDate).toLocaleDateString('en-IN', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </View>

      <View style={styles.itemActions}>
        <Text style={styles.itemPrice}>{formatPrice(item.totalPrice)}</Text>

        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleQuantityChange(item.id, -1)}
            disabled={item.quantity <= 1}
          >
            <Text
              style={[
                styles.quantityButtonText,
                item.quantity <= 1 && styles.disabledText,
              ]}
            >
              −
            </Text>
          </TouchableOpacity>

          <Text style={styles.quantityText}>{item.quantity}</Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleQuantityChange(item.id, 1)}
            disabled={item.quantity >= 10}
          >
            <Text
              style={[
                styles.quantityButtonText,
                item.quantity >= 10 && styles.disabledText,
              ]}
            >
              +
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.id, item.cake.name)}
        >
          <Text style={styles.removeButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyCart = () => (
    <View style={styles.emptyCart}>
      <Text style={styles.emptyCartIcon}>🛒</Text>
      <Text style={styles.emptyCartTitle}>Your cart is empty</Text>
      <Text style={styles.emptyCartText}>
        Add some delicious cakes to get started!
      </Text>
      <TouchableOpacity style={styles.shopButton} onPress={onBack}>
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  if (state.items.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shopping Cart</Text>
        </View>
        {renderEmptyCart()}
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
        <Text style={styles.headerTitle}>
          Shopping Cart ({state.items.length} item
          {state.items.length !== 1 ? 's' : ''})
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cart Items */}
        <View style={styles.itemsSection}>
          {state.items.map(renderCartItem)}
        </View>

        {/* Delivery Slot Section */}
        <View style={styles.deliverySection}>
          <Text style={styles.sectionTitle}>Delivery Slot</Text>

          {state.deliverySlot ? (
            <View style={styles.selectedSlot}>
              <View style={styles.slotInfo}>
                <Text style={styles.slotDate}>
                  📅{' '}
                  {new Date(state.deliverySlot.date).toLocaleDateString(
                    'en-IN',
                    {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    }
                  )}
                </Text>
                <Text style={styles.slotTime}>
                  🕐 {state.deliverySlot.timeSlot}
                </Text>
                {state.deliverySlot.price > 0 && (
                  <Text style={styles.slotPrice}>
                    Premium slot: +{formatPrice(state.deliverySlot.price)}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                style={styles.changeSlotButton}
                onPress={() => setShowDeliverySlotPicker(true)}
              >
                <Text style={styles.changeSlotText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.selectSlotButton}
              onPress={() => setShowDeliverySlotPicker(true)}
            >
              <Text style={styles.selectSlotText}>📅 Select Delivery Slot</Text>
              <Text style={styles.selectSlotSubtext}>
                Choose your preferred delivery time
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Promo Code Section */}
        <View style={styles.promoSection}>
          <Text style={styles.sectionTitle}>Promo Code</Text>

          {state.promoCode ? (
            <View style={styles.appliedPromo}>
              <View style={styles.promoInfo}>
                <Text style={styles.promoCode}>✅ {state.promoCode}</Text>
                <Text style={styles.promoDiscount}>
                  -{formatPrice(state.promoDiscount)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.removePromoButton}
                onPress={handleRemovePromoCode}
              >
                <Text style={styles.removePromoText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.promoInput}>
              <TextInput
                style={styles.promoCodeInput}
                placeholder="Enter promo code"
                value={promoCodeInput}
                onChangeText={setPromoCodeInput}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={[
                  styles.applyPromoButton,
                  (!promoCodeInput.trim() || state.isLoading) &&
                    styles.disabledButton,
                ]}
                onPress={handleApplyPromoCode}
                disabled={!promoCodeInput.trim() || state.isLoading}
              >
                {state.isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.applyPromoText}>Apply</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {state.error && <Text style={styles.errorText}>{state.error}</Text>}

          <View style={styles.promoHints}>
            <Text style={styles.promoHintTitle}>Try these codes:</Text>
            <Text style={styles.promoHint}>
              SAVE10 • WELCOME20 • FIRST50 • BIRTHDAY
            </Text>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              {formatPrice(state.subtotal)}
            </Text>
          </View>

          {state.deliveryFee > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>
                {formatPrice(state.deliveryFee)}
              </Text>
            </View>
          )}

          {state.promoDiscount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Promo Discount</Text>
              <Text style={styles.discountValue}>
                -{formatPrice(state.promoDiscount)}
              </Text>
            </View>
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(state.total)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={onProceedToCheckout}
        >
          <Text style={styles.checkoutButtonText}>
            Proceed to Checkout • {formatPrice(state.total)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Delivery Slot Picker Modal */}
      <Modal
        visible={showDeliverySlotPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDeliverySlotPicker(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowDeliverySlotPicker(false)}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
          </View>
          <DeliverySlotPicker
            selectedSlot={state.deliverySlot}
            onSlotSelect={handleSlotSelect}
            onClose={() => setShowDeliverySlotPicker(false)}
          />
        </View>
      </Modal>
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
    flex: 1,
  },
  content: {
    flex: 1,
  },
  itemsSection: {
    paddingVertical: 8,
  },
  cartItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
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
  itemSize: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  customizations: {
    marginBottom: 8,
  },
  customizationText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  deliveryDate: {
    fontSize: 12,
    color: '#007AFF',
  },
  itemActions: {
    alignItems: 'flex-end',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  disabledText: {
    color: '#ccc',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 16,
  },
  promoSection: {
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
  appliedPromo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  promoInfo: {
    flex: 1,
  },
  promoCode: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 2,
  },
  promoDiscount: {
    fontSize: 14,
    color: '#2e7d32',
  },
  removePromoButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2e7d32',
  },
  removePromoText: {
    fontSize: 14,
    color: '#2e7d32',
  },
  promoInput: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  promoCodeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    marginRight: 8,
  },
  applyPromoButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  applyPromoText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    marginBottom: 8,
  },
  promoHints: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
  },
  promoHintTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  promoHint: {
    fontSize: 12,
    color: '#666',
  },
  summarySection: {
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
  },
  discountValue: {
    fontSize: 16,
    color: '#2e7d32',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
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
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  checkoutButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  checkoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyCartIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyCartTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyCartText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  shopButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  deliverySection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 8,
  },
  slotInfo: {
    flex: 1,
  },
  slotDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 4,
  },
  slotTime: {
    fontSize: 14,
    color: '#2e7d32',
    marginBottom: 2,
  },
  slotPrice: {
    fontSize: 12,
    color: '#666',
  },
  changeSlotButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2e7d32',
  },
  changeSlotText: {
    fontSize: 14,
    color: '#2e7d32',
  },
  selectSlotButton: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  selectSlotText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  selectSlotSubtext: {
    fontSize: 14,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalCloseButton: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: '600',
  },
});

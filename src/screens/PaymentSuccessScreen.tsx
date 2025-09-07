import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { PaymentReceipt } from '../services/paymentService';
import { formatCurrency } from '../utils/currency';

interface PaymentSuccessScreenProps {
  receipt: PaymentReceipt;
  onContinueShopping: () => void;
  onViewOrders: () => void;
}

export function PaymentSuccessScreen({
  receipt,
  onContinueShopping,
  onViewOrders,
}: PaymentSuccessScreenProps) {
  const formatPrice = (price: number) => formatCurrency(price);

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  const getEstimatedDelivery = () => {
    const deliveryDate = new Date(receipt.deliverySlot.date);
    return deliveryDate.toLocaleDateString('en-IN', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  };

  const { date, time } = formatDateTime(receipt.timestamp);

  return (
    <View style={styles.container}>
      {/* Success Header */}
      <View style={styles.successHeader}>
        <Text style={styles.successIcon}>🎉</Text>
        <Text style={styles.successTitle}>Payment Successful!</Text>
        <Text style={styles.successSubtitle}>
          Your order has been placed successfully
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order ID</Text>
            <Text style={styles.detailValue}>{receipt.orderId}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Transaction ID</Text>
            <Text style={styles.detailValue}>{receipt.transactionId}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method</Text>
            <Text style={styles.detailValue}>{receipt.paymentMethod}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order Date</Text>
            <Text style={styles.detailValue}>{date}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order Time</Text>
            <Text style={styles.detailValue}>{time}</Text>
          </View>
        </View>

        {/* Items Ordered */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items Ordered</Text>

          {receipt.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.cake.name}</Text>
                <Text style={styles.itemDetails}>
                  {item.selectedSize.name} • Qty: {item.quantity}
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
                          🎨 {item.customizations.selectedColors.join(', ')}
                        </Text>
                      )}
                    {item.customizations.selectedFlavors &&
                      item.customizations.selectedFlavors.length > 0 && (
                        <Text style={styles.customizationText}>
                          🍰 {item.customizations.selectedFlavors.join(', ')}
                        </Text>
                      )}
                  </View>
                )}
              </View>
              <Text style={styles.itemPrice}>
                {formatPrice(item.totalPrice)}
              </Text>
            </View>
          ))}
        </View>

        {/* Delivery Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Information</Text>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryLabel}>📅 Delivery Date</Text>
            <Text style={styles.deliveryValue}>{getEstimatedDelivery()}</Text>
          </View>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryLabel}>🕐 Time Slot</Text>
            <Text style={styles.deliveryValue}>
              {receipt.deliverySlot.timeSlot}
            </Text>
          </View>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryLabel}>👤 Customer</Text>
            <Text style={styles.deliveryValue}>
              {receipt.customerInfo.name}
            </Text>
          </View>
        </View>

        {/* Payment Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              {formatPrice(receipt.amount + (receipt.promoDiscount || 0))}
            </Text>
          </View>

          {receipt.promoDiscount && receipt.promoDiscount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Promo Discount</Text>
              <Text style={styles.discountValue}>
                -{formatPrice(receipt.promoDiscount)}
              </Text>
            </View>
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>{formatPrice(receipt.amount)}</Text>
          </View>
        </View>

        {/* Next Steps */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What's Next?</Text>

          <View style={styles.nextStepItem}>
            <Text style={styles.nextStepIcon}>📧</Text>
            <Text style={styles.nextStepText}>
              Order confirmation sent to {receipt.customerInfo.email}
            </Text>
          </View>

          <View style={styles.nextStepItem}>
            <Text style={styles.nextStepIcon}>👨‍🍳</Text>
            <Text style={styles.nextStepText}>
              Your cake will be prepared fresh on the delivery date
            </Text>
          </View>

          <View style={styles.nextStepItem}>
            <Text style={styles.nextStepIcon}>🚚</Text>
            <Text style={styles.nextStepText}>
              You'll receive delivery updates via SMS and email
            </Text>
          </View>

          <View style={styles.nextStepItem}>
            <Text style={styles.nextStepIcon}>📞</Text>
            <Text style={styles.nextStepText}>
              Need help? Contact our support team anytime
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.secondaryButton} onPress={onViewOrders}>
          <Text style={styles.secondaryButtonText}>View My Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={onContinueShopping}
        >
          <Text style={styles.primaryButtonText}>Continue Shopping</Text>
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
  successHeader: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#f0f8ff',
  },
  successIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    flex: 1,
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
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  itemInfo: {
    flex: 1,
    marginRight: 16,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  customizations: {
    marginTop: 4,
  },
  customizationText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  deliveryInfo: {
    marginBottom: 12,
  },
  deliveryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  deliveryValue: {
    fontSize: 16,
    color: '#666',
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
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  nextStepIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  nextStepText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

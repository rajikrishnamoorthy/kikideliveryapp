import React from 'react';
import { View, Text, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { formatCurrency } from '../../utils/currency';

interface PaymentProcessingModalProps {
  visible: boolean;
  paymentMethod: string;
  amount: number;
}

export function PaymentProcessingModal({
  visible,
  paymentMethod,
  amount,
}: PaymentProcessingModalProps) {
  const formatPrice = (price: number) => formatCurrency(price);

  const getPaymentIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'upi':
        return '📱';
      case 'card':
        return '💳';
      case 'cod':
        return '💵';
      default:
        return '💳';
    }
  };

  const getProcessingMessage = (method: string) => {
    switch (method.toLowerCase()) {
      case 'upi':
        return 'Processing UPI payment...';
      case 'card':
        return 'Processing card payment...';
      case 'cod':
        return 'Confirming your order...';
      default:
        return 'Processing payment...';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.iconContainer}>
            <Text style={styles.paymentIcon}>
              {getPaymentIcon(paymentMethod)}
            </Text>
          </View>

          <ActivityIndicator
            size="large"
            color="#007AFF"
            style={styles.loader}
          />

          <Text style={styles.processingText}>
            {getProcessingMessage(paymentMethod)}
          </Text>

          <Text style={styles.amountText}>{formatPrice(amount)}</Text>

          <Text style={styles.waitText}>Please wait, do not close the app</Text>

          <View style={styles.securityNote}>
            <Text style={styles.securityIcon}>🔒</Text>
            <Text style={styles.securityText}>
              Your payment is secured with 256-bit encryption
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    minWidth: 280,
    maxWidth: 320,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  paymentIcon: {
    fontSize: 36,
  },
  loader: {
    marginBottom: 20,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  amountText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  waitText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  securityIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  securityText: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
});

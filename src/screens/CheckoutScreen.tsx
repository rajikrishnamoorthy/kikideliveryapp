import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { formatCurrency } from '../utils/currency';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts';
import {
  paymentService,
  PaymentRequest,
  PaymentReceipt,
} from '../services/paymentService';
import { PaymentProcessingModal } from '../components/common/PaymentProcessingModal';

interface PaymentMethod {
  id: string;
  type: 'upi' | 'card' | 'cod';
  name: string;
  icon: string;
  description: string;
  enabled: boolean;
}

interface CheckoutScreenProps {
  onBack: () => void;
  onPaymentSuccess: (orderId: string, receipt?: PaymentReceipt) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'upi',
    type: 'upi',
    name: 'UPI Payment',
    icon: '📱',
    description: 'Pay using UPI apps like GPay, PhonePe, Paytm',
    enabled: true,
  },
  {
    id: 'card',
    type: 'card',
    name: 'Credit/Debit Card',
    icon: '💳',
    description: 'Visa, Mastercard, RuPay cards accepted',
    enabled: true,
  },
  {
    id: 'cod',
    type: 'cod',
    name: 'Cash on Delivery',
    icon: '💵',
    description: 'Pay when your order is delivered',
    enabled: true,
  },
];

export function CheckoutScreen({
  onBack,
  onPaymentSuccess,
}: CheckoutScreenProps) {
  const { state: cartState, clearCart } = useCart();
  const { state: authState } = useAuth();
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethod | null>(null);
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [processing, setProcessing] = useState(false);

  const formatPrice = (price: number) => formatCurrency(price);

  const validatePaymentDetails = () => {
    if (!selectedPaymentMethod) {
      Alert.alert('Error', 'Please select a payment method');
      return false;
    }

    if (!cartState.deliverySlot) {
      Alert.alert('Error', 'Please select a delivery slot');
      return false;
    }

    if (selectedPaymentMethod.type === 'upi') {
      if (!upiId.trim()) {
        Alert.alert('Error', 'Please enter your UPI ID');
        return false;
      }
      if (!upiId.includes('@')) {
        Alert.alert('Error', 'Please enter a valid UPI ID');
        return false;
      }
    }

    if (selectedPaymentMethod.type === 'card') {
      if (!cardNumber.trim() || cardNumber.length < 16) {
        Alert.alert('Error', 'Please enter a valid card number');
        return false;
      }
      if (!expiryDate.trim() || !expiryDate.includes('/')) {
        Alert.alert('Error', 'Please enter a valid expiry date (MM/YY)');
        return false;
      }
      if (!cvv.trim() || cvv.length < 3) {
        Alert.alert('Error', 'Please enter a valid CVV');
        return false;
      }
      if (!cardholderName.trim()) {
        Alert.alert('Error', 'Please enter cardholder name');
        return false;
      }
    }

    return true;
  };

  const processPayment = async () => {
    if (
      !validatePaymentDetails() ||
      !selectedPaymentMethod ||
      !cartState.deliverySlot ||
      !authState.user
    ) {
      return;
    }

    setProcessing(true);

    try {
      // Prepare payment request
      const paymentDetails: any = {};

      if (selectedPaymentMethod.type === 'upi') {
        paymentDetails.upiId = upiId;
      } else if (selectedPaymentMethod.type === 'card') {
        paymentDetails.cardNumber = cardNumber.replace(/\s/g, '');
        paymentDetails.expiryDate = expiryDate;
        paymentDetails.cvv = cvv;
        paymentDetails.cardholderName = cardholderName;
      }

      const paymentRequest: PaymentRequest = {
        amount: cartState.total,
        paymentMethod: {
          type: selectedPaymentMethod.type,
          details: paymentDetails,
        },
        orderDetails: {
          items: cartState.items,
          deliverySlot: cartState.deliverySlot,
          promoCode: cartState.promoCode || undefined,
          promoDiscount: cartState.promoDiscount,
        },
        customerInfo: {
          userId: authState.user.id,
          email: authState.user.email,
          name: authState.user.name,
        },
      };

      // Process payment using payment service
      const paymentResponse =
        await paymentService.processPayment(paymentRequest);

      if (
        paymentResponse.success &&
        paymentResponse.orderId &&
        paymentResponse.transactionId
      ) {
        // Generate receipt
        const receipt = await paymentService.generateReceipt(
          paymentResponse.orderId,
          paymentResponse.transactionId,
          paymentRequest
        );

        // Clear cart
        clearCart();

        // Show success and navigate with receipt
        Alert.alert(
          'Payment Successful! 🎉',
          `${paymentResponse.message}\nOrder ID: ${paymentResponse.orderId}`,
          [
            {
              text: 'View Receipt',
              onPress: () =>
                onPaymentSuccess(paymentResponse.orderId!, receipt),
            },
          ]
        );
      } else {
        // Handle payment failure
        const errorMessage =
          paymentResponse.message ||
          'Payment processing failed. Please try again.';

        Alert.alert('Payment Failed', errorMessage, [
          { text: 'Try Again', style: 'default' },
          {
            text: 'Change Method',
            onPress: () => {
              setSelectedPaymentMethod(null);
              // Clear form fields
              setUpiId('');
              setCardNumber('');
              setExpiryDate('');
              setCvv('');
              setCardholderName('');
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      Alert.alert(
        'Error',
        'Something went wrong during payment processing. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (text: string) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    // Add spaces every 4 digits
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    return formatted.slice(0, 19); // Limit to 16 digits + 3 spaces
  };

  const formatExpiryDate = (text: string) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    // Add slash after 2 digits
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const renderPaymentMethodSelection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Select Payment Method</Text>

      {PAYMENT_METHODS.map(method => (
        <TouchableOpacity
          key={method.id}
          style={[
            styles.paymentMethod,
            selectedPaymentMethod?.id === method.id &&
              styles.selectedPaymentMethod,
            !method.enabled && styles.disabledPaymentMethod,
          ]}
          onPress={() => method.enabled && setSelectedPaymentMethod(method)}
          disabled={!method.enabled}
        >
          <Text style={styles.paymentIcon}>{method.icon}</Text>
          <View style={styles.paymentInfo}>
            <Text
              style={[
                styles.paymentName,
                !method.enabled && styles.disabledText,
              ]}
            >
              {method.name}
            </Text>
            <Text
              style={[
                styles.paymentDescription,
                !method.enabled && styles.disabledText,
              ]}
            >
              {method.description}
            </Text>
          </View>
          {selectedPaymentMethod?.id === method.id && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPaymentDetails = () => {
    if (!selectedPaymentMethod) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Details</Text>

        {selectedPaymentMethod.type === 'upi' && (
          <View style={styles.paymentForm}>
            <Text style={styles.inputLabel}>UPI ID</Text>
            <TextInput
              style={styles.textInput}
              placeholder="yourname@upi"
              value={upiId}
              onChangeText={setUpiId}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        )}

        {selectedPaymentMethod.type === 'card' && (
          <View style={styles.paymentForm}>
            <Text style={styles.inputLabel}>Card Number</Text>
            <TextInput
              style={styles.textInput}
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChangeText={text => setCardNumber(formatCardNumber(text))}
              keyboardType="numeric"
              maxLength={19}
            />

            <View style={styles.cardRow}>
              <View style={styles.cardColumn}>
                <Text style={styles.inputLabel}>Expiry Date</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChangeText={text => setExpiryDate(formatExpiryDate(text))}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>

              <View style={styles.cardColumn}>
                <Text style={styles.inputLabel}>CVV</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="123"
                  value={cvv}
                  onChangeText={setCvv}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>Cardholder Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="John Doe"
              value={cardholderName}
              onChangeText={setCardholderName}
              autoCapitalize="words"
            />
          </View>
        )}

        {selectedPaymentMethod.type === 'cod' && (
          <View style={styles.codInfo}>
            <Text style={styles.codText}>
              💵 You will pay {formatPrice(cartState.total)} when your order is
              delivered.
            </Text>
            <Text style={styles.codSubtext}>
              Please keep exact change ready for a smooth delivery experience.
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderOrderSummary = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Order Summary</Text>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>
          Items ({cartState.items.length})
        </Text>
        <Text style={styles.summaryValue}>
          {formatPrice(cartState.subtotal)}
        </Text>
      </View>

      {cartState.deliveryFee > 0 && (
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Delivery Fee</Text>
          <Text style={styles.summaryValue}>
            {formatPrice(cartState.deliveryFee)}
          </Text>
        </View>
      )}

      {cartState.promoDiscount > 0 && (
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Promo Discount</Text>
          <Text style={styles.discountValue}>
            -{formatPrice(cartState.promoDiscount)}
          </Text>
        </View>
      )}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalValue}>{formatPrice(cartState.total)}</Text>
      </View>

      {cartState.deliverySlot && (
        <View style={styles.deliveryInfo}>
          <Text style={styles.deliveryLabel}>Delivery:</Text>
          <Text style={styles.deliveryText}>
            {new Date(cartState.deliverySlot.date).toLocaleDateString('en-IN', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}{' '}
            • {cartState.deliverySlot.timeSlot}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderOrderSummary()}
        {renderPaymentMethodSelection()}
        {renderPaymentDetails()}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={[
            styles.payButton,
            (!selectedPaymentMethod || processing) && styles.disabledButton,
          ]}
          onPress={processPayment}
          disabled={!selectedPaymentMethod || processing}
        >
          {processing ? (
            <View style={styles.processingContainer}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.processingText}>Processing Payment...</Text>
            </View>
          ) : (
            <Text style={styles.payButtonText}>
              {selectedPaymentMethod?.type === 'cod' ? 'Place Order' : 'Pay'} •{' '}
              {formatPrice(cartState.total)}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Payment Processing Modal */}
      <PaymentProcessingModal
        visible={processing}
        paymentMethod={selectedPaymentMethod?.name || ''}
        amount={cartState.total}
      />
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
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  selectedPaymentMethod: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  disabledPaymentMethod: {
    opacity: 0.5,
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  paymentDescription: {
    fontSize: 14,
    color: '#666',
  },
  disabledText: {
    color: '#999',
  },
  checkmark: {
    fontSize: 20,
    color: '#007AFF',
    fontWeight: '600',
  },
  paymentForm: {
    marginTop: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardColumn: {
    flex: 1,
    marginRight: 8,
  },
  codInfo: {
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  codText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  codSubtext: {
    fontSize: 14,
    color: '#856404',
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
    marginBottom: 16,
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
  deliveryInfo: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
  },
  deliveryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  deliveryText: {
    fontSize: 14,
    color: '#666',
  },
  bottomActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  payButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  payButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  processingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
});

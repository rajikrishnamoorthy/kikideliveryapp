import { DeliverySlot } from '../types';
import { CartItem } from '../contexts/CartContext';

export interface PaymentRequest {
  amount: number;
  paymentMethod: {
    type: 'upi' | 'card' | 'cod';
    details: any;
  };
  orderDetails: {
    items: CartItem[];
    deliverySlot: DeliverySlot;
    promoCode?: string;
    promoDiscount?: number;
  };
  customerInfo: {
    userId: string;
    email: string;
    name: string;
  };
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  orderId?: string;
  message: string;
  errorCode?: string;
}

export interface PaymentReceipt {
  orderId: string;
  transactionId: string;
  amount: number;
  paymentMethod: string;
  timestamp: string;
  items: CartItem[];
  deliverySlot: DeliverySlot;
  customerInfo: {
    name: string;
    email: string;
  };
  promoDiscount?: number;
}

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock payment service
export const paymentService = {
  // Process payment
  processPayment: async (request: PaymentRequest): Promise<PaymentResponse> => {
    // Simulate processing time
    await delay(2000 + Math.random() * 2000);

    // Simulate different payment scenarios
    const scenario = Math.random();

    // 85% success rate
    if (scenario < 0.85) {
      const transactionId =
        'TXN' +
        Date.now().toString() +
        Math.random().toString(36).substring(2, 6);
      const orderId = 'ORD' + Date.now().toString().slice(-8);

      return {
        success: true,
        transactionId,
        orderId,
        message: 'Payment processed successfully',
      };
    }

    // 10% payment method specific failures
    else if (scenario < 0.95) {
      const errors = {
        upi: {
          message:
            'UPI payment failed. Please check your UPI ID and try again.',
          errorCode: 'UPI_FAILED',
        },
        card: {
          message:
            'Card payment declined. Please check your card details or try a different card.',
          errorCode: 'CARD_DECLINED',
        },
        cod: {
          message: 'Cash on Delivery is not available for your location.',
          errorCode: 'COD_UNAVAILABLE',
        },
      };

      const error = errors[request.paymentMethod.type];
      return {
        success: false,
        message: error.message,
        errorCode: error.errorCode,
      };
    }

    // 5% network/system failures
    else {
      return {
        success: false,
        message:
          'Payment processing failed due to technical issues. Please try again.',
        errorCode: 'SYSTEM_ERROR',
      };
    }
  },

  // Generate payment receipt
  generateReceipt: async (
    orderId: string,
    transactionId: string,
    request: PaymentRequest
  ): Promise<PaymentReceipt> => {
    await delay(500);

    return {
      orderId,
      transactionId,
      amount: request.amount,
      paymentMethod: request.paymentMethod.type.toUpperCase(),
      timestamp: new Date().toISOString(),
      items: request.orderDetails.items,
      deliverySlot: request.orderDetails.deliverySlot,
      customerInfo: {
        name: request.customerInfo.name,
        email: request.customerInfo.email,
      },
      promoDiscount: request.orderDetails.promoDiscount,
    };
  },

  // Validate payment details
  validatePaymentDetails: (
    paymentMethod: any
  ): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (paymentMethod.type === 'upi') {
      if (!paymentMethod.upiId || !paymentMethod.upiId.includes('@')) {
        errors.push('Please enter a valid UPI ID');
      }
    }

    if (paymentMethod.type === 'card') {
      if (
        !paymentMethod.cardNumber ||
        paymentMethod.cardNumber.replace(/\s/g, '').length < 16
      ) {
        errors.push('Please enter a valid card number');
      }
      if (
        !paymentMethod.expiryDate ||
        !paymentMethod.expiryDate.includes('/')
      ) {
        errors.push('Please enter a valid expiry date');
      }
      if (!paymentMethod.cvv || paymentMethod.cvv.length < 3) {
        errors.push('Please enter a valid CVV');
      }
      if (
        !paymentMethod.cardholderName ||
        paymentMethod.cardholderName.trim().length < 2
      ) {
        errors.push('Please enter cardholder name');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  // Get payment method display info
  getPaymentMethodInfo: (type: 'upi' | 'card' | 'cod') => {
    const info = {
      upi: {
        name: 'UPI Payment',
        icon: '📱',
        description: 'Pay using UPI apps like GPay, PhonePe, Paytm',
        processingTime: '2-3 seconds',
      },
      card: {
        name: 'Credit/Debit Card',
        icon: '💳',
        description: 'Visa, Mastercard, RuPay cards accepted',
        processingTime: '3-5 seconds',
      },
      cod: {
        name: 'Cash on Delivery',
        icon: '💵',
        description: 'Pay when your order is delivered',
        processingTime: 'Instant',
      },
    };

    return info[type];
  },

  // Simulate refund processing
  processRefund: async (
    transactionId: string,
    amount: number
  ): Promise<PaymentResponse> => {
    await delay(1500);

    // 95% success rate for refunds
    if (Math.random() < 0.95) {
      return {
        success: true,
        transactionId: 'REF' + Date.now().toString(),
        message: `Refund of ₹${amount} processed successfully. It will reflect in your account within 3-5 business days.`,
      };
    } else {
      return {
        success: false,
        message: 'Refund processing failed. Please contact customer support.',
        errorCode: 'REFUND_FAILED',
      };
    }
  },
};

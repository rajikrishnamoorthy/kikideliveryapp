import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { DeliverySlot } from '../../types';
import { api } from '../../services/api';
import { formatPriceDelta } from '../../utils/currency';

interface DeliverySlotPickerProps {
  selectedSlot: DeliverySlot | null;
  onSlotSelect: (slot: DeliverySlot) => void;
  onClose?: () => void;
}

export function DeliverySlotPicker({
  selectedSlot,
  onSlotSelect,
  onClose,
}: DeliverySlotPickerProps) {
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    loadDeliverySlots();
  }, []);

  const loadDeliverySlots = async () => {
    try {
      setLoading(true);
      const deliverySlots = await api.getDeliverySlots();
      setSlots(deliverySlots);

      // Set default selected date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      setSelectedDate(tomorrowStr);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load delivery slots'
      );
    } finally {
      setLoading(false);
    }
  };

  const getAvailableDates = () => {
    const uniqueDates = [...new Set(slots.map(slot => slot.date))];
    return uniqueDates
      .map(date => {
        const dateObj = new Date(date);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        let label = dateObj.toLocaleDateString('en-IN', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });

        if (date === today.toISOString().split('T')[0]) {
          label = 'Today';
        } else if (date === tomorrow.toISOString().split('T')[0]) {
          label = 'Tomorrow';
        }

        return { date, label };
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const getSlotsForDate = (date: string) => {
    return slots.filter(slot => slot.date === date);
  };

  const handleSlotSelect = (slot: DeliverySlot) => {
    if (!slot.available) {
      Alert.alert(
        'Slot Unavailable',
        'This delivery slot is not available. Please choose another slot.'
      );
      return;
    }

    onSlotSelect(slot);
    if (onClose) {
      onClose();
    }
  };

  const formatPrice = (price: number) => formatPriceDelta(price);

  const getSlotStatus = (slot: DeliverySlot) => {
    if (!slot.available) {
      return { text: 'Unavailable', color: '#FF3B30' };
    }

    // Check if slot is selected
    if (selectedSlot && selectedSlot.id === slot.id) {
      return { text: 'Selected', color: '#007AFF' };
    }

    // Check if slot is premium (has extra cost)
    if (slot.price > 0) {
      return { text: 'Premium', color: '#FF9500' };
    }

    return { text: 'Available', color: '#34C759' };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading delivery slots...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>❌ {error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadDeliverySlots}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const availableDates = getAvailableDates();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Delivery Slot</Text>

      {/* Date Selection */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dateScrollView}
      >
        <View style={styles.dateContainer}>
          {availableDates.map(dateOption => (
            <TouchableOpacity
              key={dateOption.date}
              style={[
                styles.dateOption,
                selectedDate === dateOption.date && styles.selectedDateOption,
              ]}
              onPress={() => setSelectedDate(dateOption.date)}
            >
              <Text
                style={[
                  styles.dateText,
                  selectedDate === dateOption.date && styles.selectedDateText,
                ]}
              >
                {dateOption.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Time Slots for Selected Date */}
      <ScrollView
        style={styles.slotsContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.slotsTitle}>
          Available slots for{' '}
          {selectedDate === new Date().toISOString().split('T')[0]
            ? 'Today'
            : selectedDate ===
                new Date(Date.now() + 86400000).toISOString().split('T')[0]
              ? 'Tomorrow'
              : new Date(selectedDate).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
        </Text>

        {getSlotsForDate(selectedDate).map(slot => {
          const status = getSlotStatus(slot);

          return (
            <TouchableOpacity
              key={slot.id}
              style={[
                styles.slotOption,
                !slot.available && styles.unavailableSlot,
                selectedSlot?.id === slot.id && styles.selectedSlot,
              ]}
              onPress={() => handleSlotSelect(slot)}
              disabled={!slot.available}
            >
              <View style={styles.slotInfo}>
                <Text
                  style={[
                    styles.slotTime,
                    !slot.available && styles.unavailableText,
                    selectedSlot?.id === slot.id && styles.selectedText,
                  ]}
                >
                  {slot.timeSlot}
                </Text>

                <View style={styles.slotDetails}>
                  <Text
                    style={[
                      styles.slotPrice,
                      !slot.available && styles.unavailableText,
                      selectedSlot?.id === slot.id && styles.selectedText,
                    ]}
                  >
                    {formatPrice(slot.price)}
                  </Text>

                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: status.color },
                    ]}
                  >
                    <Text style={styles.statusText}>{status.text}</Text>
                  </View>
                </View>
              </View>

              {selectedSlot?.id === slot.id && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          );
        })}

        {getSlotsForDate(selectedDate).length === 0 && (
          <View style={styles.noSlotsContainer}>
            <Text style={styles.noSlotsText}>
              No delivery slots available for this date
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Delivery Info */}
      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>Delivery Information</Text>
        <Text style={styles.infoText}>
          • Free delivery for orders above ₹500
        </Text>
        <Text style={styles.infoText}>
          • Premium slots have additional charges
        </Text>
        <Text style={styles.infoText}>
          • Delivery time may vary by 15-30 minutes
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  dateScrollView: {
    maxHeight: 60,
  },
  dateContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginRight: 12,
    minWidth: 80,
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
  slotsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  slotsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginVertical: 16,
  },
  slotOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  selectedSlot: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  unavailableSlot: {
    backgroundColor: '#f5f5f5',
    opacity: 0.6,
  },
  slotInfo: {
    flex: 1,
  },
  slotTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  slotDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotPrice: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  unavailableText: {
    color: '#999',
  },
  selectedText: {
    color: '#007AFF',
  },
  checkmark: {
    fontSize: 20,
    color: '#007AFF',
    fontWeight: '600',
  },
  noSlotsContainer: {
    padding: 40,
    alignItems: 'center',
  },
  noSlotsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  infoSection: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});

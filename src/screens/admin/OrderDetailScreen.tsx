import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { adminService } from '../../services/adminService';
import { AdminOrderDetail } from '../../types';

export function OrderDetailScreen({ navigation, route }: any) {
  const { hasPermission } = useAdmin();
  const [orderDetail, setOrderDetail] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');

  const { orderId } = route.params;

  useEffect(() => {
    loadOrderDetail();
  }, [orderId]);

  const loadOrderDetail = async () => {
    try {
      setLoading(true);
      const detail = await adminService.getOrderDetail(orderId);
      setOrderDetail(detail);
    } catch (error) {
      Alert.alert('Error', 'Failed to load order detail');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (action: string) => {
    if (!hasPermission('write')) {
      Alert.alert('Permission Denied', 'You need write permission for this action');
      return;
    }

    switch (action) {
      case 'refund':
        Alert.alert('Refund/Voucher', 'Refund or voucher action initiated');
        break;
      case 'reassign':
        Alert.alert('Reassign', 'Order reassignment initiated');
        break;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Order Detail...</Text>
      </View>
    );
  }

  if (!orderDetail) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load order detail</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadOrderDetail}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Order {orderDetail.id}</Text>
        <Text style={styles.subtitle}>
          1kg Photo Cake • Eggless • ₹{orderDetail.totalAmount}
        </Text>
      </View>

      {/* Timeline */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Timeline</Text>
        {orderDetail.timeline.map((event, index) => (
          <View key={index} style={styles.timelineItem}>
            <Text style={styles.timelineTime}>{event.timestamp}</Text>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineEvent}>{event.event}</Text>
              <Text style={styles.timelineDetails}>{event.details}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Agent Trace */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Agent Trace</Text>
        {orderDetail.agentTrace.map((trace, index) => (
          <View key={index} style={styles.traceItem}>
            <View style={styles.traceHeader}>
              <Text style={styles.traceAgent}>{trace.agent}</Text>
              <Text style={styles.traceTime}>{trace.timestamp}</Text>
            </View>
            <Text style={styles.traceAction}>{trace.action}</Text>
            <Text style={styles.traceResult}>{trace.result}</Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAction('refund')}
          >
            <Text style={styles.actionButtonText}>Refund/Voucher</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAction('reassign')}
          >
            <Text style={styles.actionButtonText}>Reassign</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Notes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notes</Text>
        <TextInput
          style={styles.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder="Add notes about this order..."
          multiline
          numberOfLines={4}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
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
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 10,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  timelineTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    width: 50,
    marginRight: 15,
  },
  timelineContent: {
    flex: 1,
  },
  timelineEvent: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  timelineDetails: {
    fontSize: 14,
    color: '#666',
  },
  traceItem: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  traceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  traceAgent: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  traceTime: {
    fontSize: 14,
    color: '#666',
  },
  traceAction: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  traceResult: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
}); 
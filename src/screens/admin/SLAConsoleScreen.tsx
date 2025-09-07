import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { adminService } from '../../services/adminService';
import { SLAOrder, SLAOption } from '../../types';

export function SLAConsoleScreen({ navigation }: any) {
  const { state, setFilters, clearFilters, hasPermission } = useAdmin();
  const [slaOrders, setSlaOrders] = useState<SLAOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<SLAOrder | null>(null);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  useEffect(() => {
    loadSLAOrders();
  }, [state.selectedFilters]);

  const loadSLAOrders = async () => {
    try {
      setLoading(true);
      const orders = await adminService.getSLAOrders(state.selectedFilters);
      setSlaOrders(orders);
    } catch (error) {
      Alert.alert('Error', 'Failed to load SLA orders');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType: string, value: string) => {
    if (value === 'all') {
      const newFilters = { ...state.selectedFilters };
      delete newFilters[filterType];
      setFilters(newFilters);
    } else {
      setFilters({ [filterType]: value });
    }
  };

  const handleOrderAction = (order: SLAOrder, action: string) => {
    if (!hasPermission('resolve_sla')) {
      Alert.alert('Permission Denied', 'You need SLA resolution permission for this action');
      return;
    }

    switch (action) {
      case 'resolve':
        setSelectedOrder(order);
        setShowOptionsModal(true);
        break;
      case 'trace':
        navigation.navigate('OrderDetail', { orderId: order.orderId });
        break;
    }
  };

  const handleResolveOrder = async (option: SLAOption) => {
    if (!selectedOrder) return;

    try {
      await adminService.resolveSLAOrder(selectedOrder.orderId, option);
      Alert.alert('Success', 'Order resolved successfully');
      setShowOptionsModal(false);
      setSelectedOrder(null);
      loadSLAOrders(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Failed to resolve order');
    }
  };

  const handleBulkAction = async (action: string) => {
    if (!hasPermission('resolve_sla')) {
      Alert.alert('Permission Denied', 'You need SLA resolution permission for this action');
      return;
    }

    if (selectedOptions.length === 0) {
      Alert.alert('No Selection', 'Please select orders for bulk action');
      return;
    }

    try {
      if (action === 'auto-resolve') {
        await adminService.bulkResolveSLAOrders(selectedOptions, 8);
        Alert.alert('Success', `${selectedOptions.length} orders auto-resolved`);
      } else if (action === 'batch-notify') {
        Alert.alert('Batch Notify', 'Batch notifications sent');
      }
      setSelectedOptions([]);
      loadSLAOrders();
    } catch (error) {
      Alert.alert('Error', 'Failed to perform bulk action');
    }
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOptions(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const getRiskColor = (riskType: string) => {
    switch (riskType) {
      case 'ETA_SLIP':
        return '#FF9500';
      case 'PREP_CONFLICT':
        return '#FF3B30';
      case 'CAPACITY_OVERFLOW':
        return '#FF2D92';
      default:
        return '#666';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading SLA Console...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>SLA Console (At-Risk)</Text>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => handleFilterChange('area', 'all')}
          >
            <Text style={styles.filterButtonText}>Area ▾</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => handleFilterChange('risk', 'all')}
          >
            <Text style={styles.filterButtonText}>Risk ▾</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => handleFilterChange('slot', 'all')}
          >
            <Text style={styles.filterButtonText}>Slot ▾</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Orders List */}
      <ScrollView style={styles.ordersList}>
        {slaOrders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderId}>{order.orderId}</Text>
              <Text style={[styles.riskType, { color: getRiskColor(order.riskType) }]}>
                {order.riskType.replace('_', ' ')} +{order.riskLevel}m
              </Text>
            </View>
            
            <Text style={styles.currentETA}>Current: {order.currentETA}</Text>
            
            <View style={styles.optionsContainer}>
              <Text style={styles.optionsLabel}>Options:</Text>
              {order.options.map((option, index) => (
                <View key={index} style={styles.optionItem}>
                  <Text style={styles.optionText}>
                    ○ {option.eta} ({option.fee === 0 ? '¥0 fee' : `¥${option.fee} voucher`})
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.orderActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleOrderAction(order, 'resolve')}
              >
                <Text style={styles.actionButtonText}>Apply & Notify</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleOrderAction(order, 'trace')}
              >
                <Text style={styles.actionButtonText}>View Trace</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => toggleOrderSelection(order.id)}
              >
                <Text style={styles.selectButtonText}>
                  {selectedOptions.includes(order.id) ? '✓' : '○'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bulk Actions */}
      {selectedOptions.length > 0 && (
        <View style={styles.bulkActionsContainer}>
          <Text style={styles.bulkActionsTitle}>Bulk Actions</Text>
          <View style={styles.bulkActionsRow}>
            <TouchableOpacity
              style={styles.bulkActionButton}
              onPress={() => handleBulkAction('auto-resolve')}
            >
              <Text style={styles.bulkActionButtonText}>Auto-resolve ≤ +8m</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bulkActionButton}
              onPress={() => handleBulkAction('batch-notify')}
            >
              <Text style={styles.bulkActionButtonText}>Batch Notify</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Options Modal */}
      <Modal
        visible={showOptionsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOptionsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Resolve {selectedOrder?.orderId}
            </Text>
            <Text style={styles.modalSubtitle}>Select an option:</Text>
            
            {selectedOrder?.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.modalOption}
                onPress={() => handleResolveOrder(option)}
              >
                <Text style={styles.modalOptionText}>
                  {option.eta} - {option.description}
                </Text>
              </TouchableOpacity>
            ))}
            
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setShowOptionsModal(false)}
            >
              <Text style={styles.modalCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  ordersList: {
    flex: 1,
  },
  orderCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  riskType: {
    fontSize: 14,
    fontWeight: '600',
  },
  currentETA: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  optionsContainer: {
    marginBottom: 15,
  },
  optionsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  optionItem: {
    marginBottom: 5,
  },
  optionText: {
    fontSize: 14,
    color: '#666',
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  selectButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bulkActionsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  bulkActionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  bulkActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bulkActionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  bulkActionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  modalOption: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  modalOptionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  modalCancelButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  modalCancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 
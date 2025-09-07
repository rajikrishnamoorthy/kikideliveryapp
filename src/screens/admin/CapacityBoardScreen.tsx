import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { adminService } from '../../services/adminService';
import { Capacity, KitchenCapacity, CourierCapacity } from '../../types';

export function CapacityBoardScreen({ navigation }: any) {
  const { hasPermission } = useAdmin();
  const [capacity, setCapacity] = useState<Capacity | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'kitchen' | 'courier'>('kitchen');

  useEffect(() => {
    loadCapacity();
  }, []);

  const loadCapacity = async () => {
    try {
      setLoading(true);
      const capacityData = await adminService.getCapacity();
      setCapacity(capacityData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load capacity data');
    } finally {
      setLoading(false);
    }
  };

  const handleRebalance = async () => {
    if (!hasPermission('write')) {
      Alert.alert('Permission Denied', 'You need write permission for this action');
      return;
    }

    try {
      await adminService.rebalanceCapacity();
      Alert.alert('Success', 'Capacity rebalanced successfully');
      loadCapacity(); // Refresh data
    } catch (error) {
      Alert.alert('Error', 'Failed to rebalance capacity');
    }
  };

  const handleOpenIncident = () => {
    if (!hasPermission('write')) {
      Alert.alert('Permission Denied', 'You need write permission for this action');
      return;
    }
    Alert.alert('Open Incident', 'Incident creation initiated');
  };

  const getCapacityColor = (capacity: number, status?: string) => {
    if (status === 'critical') return '#FF3B30';
    if (status === 'high' || capacity > 80) return '#FF9500';
    if (capacity > 60) return '#FFCC00';
    return '#34C759';
  };

  const renderCapacityBar = (capacity: number, status?: string) => {
    const filledBlocks = Math.floor(capacity / 10);
    const color = getCapacityColor(capacity, status);
    
    return (
      <View style={styles.capacityBar}>
        {Array.from({ length: 10 }, (_, i) => (
          <View
            key={i}
            style={[
              styles.capacityBlock,
              {
                backgroundColor: i < filledBlocks ? color : '#e0e0e0',
              },
            ]}
          />
        ))}
      </View>
    );
  };

  const renderKitchenCapacity = () => {
    if (!capacity?.kitchen) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kitchen</Text>
        {capacity.kitchen.map((vendor) => (
          <View key={vendor.vendorId} style={styles.vendorCard}>
            <View style={styles.vendorHeader}>
              <Text style={styles.vendorName}>{vendor.vendorName}</Text>
              <Text style={styles.capacityPercentage}>{vendor.capacity}%</Text>
            </View>
            {renderCapacityBar(vendor.capacity, vendor.status)}
            {vendor.issues && vendor.issues.length > 0 && (
              <View style={styles.issuesContainer}>
                {vendor.issues.map((issue, index) => (
                  <Text key={index} style={styles.issueText}>
                    • {issue}
                  </Text>
                ))}
              </View>
            )}
            <TouchableOpacity style={styles.scheduleButton}>
              <Text style={styles.scheduleButtonText}>Schedule</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  const renderCourierCapacity = () => {
    if (!capacity?.courier) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Courier</Text>
        {capacity.courier.map((area) => (
          <View key={area.areaId} style={styles.areaCard}>
            <View style={styles.areaHeader}>
              <Text style={styles.areaName}>{area.areaName}</Text>
              <Text style={styles.areaStats}>
                cap: {area.capacity} ETA: {area.eta}m
              </Text>
            </View>
            {area.conditions && (
              <Text style={styles.conditionsText}>({area.conditions})</Text>
            )}
          </View>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Capacity Board...</Text>
      </View>
    );
  }

  if (!capacity) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load capacity data</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadCapacity}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Capacity</Text>
      </View>

      {/* Tab Toggle */}
      <View style={styles.tabToggle}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'kitchen' && styles.activeTab]}
          onPress={() => setActiveTab('kitchen')}
        >
          <Text style={[styles.tabText, activeTab === 'kitchen' && styles.activeTabText]}>
            Kitchen
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'courier' && styles.activeTab]}
          onPress={() => setActiveTab('courier')}
        >
          <Text style={[styles.tabText, activeTab === 'courier' && styles.activeTabText]}>
            Courier
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'kitchen' ? renderKitchenCapacity() : renderCourierCapacity()}
      </ScrollView>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleRebalance}>
          <Text style={styles.actionButtonText}>Rebalance</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleOpenIncident}>
          <Text style={styles.actionButtonText}>Open Incident</Text>
        </TouchableOpacity>
      </View>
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
  },
  tabToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  vendorCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  vendorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  vendorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  capacityPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  capacityBar: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  capacityBlock: {
    flex: 1,
    height: 8,
    marginHorizontal: 1,
    borderRadius: 4,
  },
  issuesContainer: {
    marginBottom: 10,
  },
  issueText: {
    fontSize: 14,
    color: '#FF3B30',
    marginBottom: 2,
  },
  scheduleButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  scheduleButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  areaCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  areaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  areaName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  areaStats: {
    fontSize: 14,
    color: '#666',
  },
  conditionsText: {
    fontSize: 14,
    color: '#FF9500',
    marginTop: 5,
  },
  actionsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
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
}); 
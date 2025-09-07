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
  TextInput,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { adminService } from '../../services/adminService';
import { MenuItem } from '../../types';

export function MenuSubsScreen({ navigation }: any) {
  const { hasPermission } = useAdmin();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showSubstitutionModal, setShowSubstitutionModal] = useState(false);
  const [substitutionText, setSubstitutionText] = useState('');

  useEffect(() => {
    loadMenuItems();
  }, []);

  const loadMenuItems = async () => {
    try {
      setLoading(true);
      const items = await adminService.getMenuItems();
      setMenuItems(items);
    } catch (error) {
      Alert.alert('Error', 'Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleItem = async (item: MenuItem) => {
    if (!hasPermission('menu_management')) {
      Alert.alert('Permission Denied', 'You need menu management permission for this action');
      return;
    }

    const newStatus = item.status === 'show' ? 'hide' : 'show';
    
    try {
      await adminService.toggleMenuItem(item.id, newStatus);
      Alert.alert('Success', `Menu item ${newStatus}ed successfully`);
      loadMenuItems(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle menu item');
    }
  };

  const handleSubstitution = async (item: MenuItem) => {
    if (!hasPermission('menu_management')) {
      Alert.alert('Permission Denied', 'You need menu management permission for this action');
      return;
    }

    setSelectedItem(item);
    setSubstitutionText(item.substitution || '');
    setShowSubstitutionModal(true);
  };

  const handleApplySubstitution = async () => {
    if (!selectedItem || !substitutionText.trim()) {
      Alert.alert('Error', 'Please enter a substitution');
      return;
    }

    try {
      await adminService.applySubstitution(selectedItem.id, substitutionText.trim());
      Alert.alert('Success', 'Substitution applied successfully');
      setShowSubstitutionModal(false);
      setSelectedItem(null);
      setSubstitutionText('');
      loadMenuItems(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Failed to apply substitution');
    }
  };

  const handleApplyAllUnstarted = async () => {
    if (!hasPermission('menu_management')) {
      Alert.alert('Permission Denied', 'You need menu management permission for this action');
      return;
    }

    Alert.alert('Apply All Unstarted', 'This will apply substitutions to all unstarted orders');
  };

  const getStockColor = (stock: string) => {
    switch (stock) {
      case 'good':
        return '#34C759';
      case 'low':
        return '#FF9500';
      case 'out':
        return '#FF3B30';
      default:
        return '#666';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'show' ? '#34C759' : '#FF3B30';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Menu & Substitutions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Menu & Substitutions</Text>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterButtonText}>Tag ▾</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterButtonText}>Vendor ▾</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterButtonText}>Stock ▾</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Menu Items */}
      <ScrollView style={styles.menuList}>
        {menuItems.map((item) => (
          <View key={item.id} style={styles.menuCard}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuItemName}>{item.name}</Text>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  { backgroundColor: getStatusColor(item.status) }
                ]}
                onPress={() => handleToggleItem(item)}
              >
                <Text style={styles.statusButtonText}>
                  {item.status === 'show' ? 'Show' : 'Hide'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.menuDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Stock:</Text>
                <Text style={[styles.detailValue, { color: getStockColor(item.stock) }]}>
                  {item.stock}
                </Text>
              </View>

              {item.substitution && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Suggest:</Text>
                  <Text style={styles.detailValue}>{item.substitution} •ok</Text>
                </View>
              )}

              {item.tags.length > 0 && (
                <View style={styles.tagsContainer}>
                  {item.tags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.menuActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleSubstitution(item)}
              >
                <Text style={styles.actionButtonText}>Preview Swap</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleApplyAllUnstarted}
              >
                <Text style={styles.actionButtonText}>Apply All Unstarted</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Substitution Policy */}
      <View style={styles.policyContainer}>
        <Text style={styles.policyTitle}>Substitution Policy:</Text>
        <Text style={styles.policyText}>
          Taste-similarity{'>'}0.8  Eggless priority
        </Text>
        <TouchableOpacity style={styles.editRulesButton}>
          <Text style={styles.editRulesButtonText}>Edit Rules</Text>
        </TouchableOpacity>
      </View>

      {/* Substitution Modal */}
      <Modal
        visible={showSubstitutionModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSubstitutionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Substitution for {selectedItem?.name}
            </Text>
            
            <Text style={styles.modalLabel}>Substitution:</Text>
            <TextInput
              style={styles.modalInput}
              value={substitutionText}
              onChangeText={setSubstitutionText}
              placeholder="Enter substitution item"
              multiline
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleApplySubstitution}
              >
                <Text style={styles.modalButtonText}>Apply</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowSubstitutionModal(false);
                  setSelectedItem(null);
                  setSubstitutionText('');
                }}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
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
  menuList: {
    flex: 1,
  },
  menuCard: {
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
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  menuItemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  menuDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: '#666',
  },
  menuActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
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
  policyContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  policyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  policyText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  editRulesButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  editRulesButtonText: {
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
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalCancelButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 
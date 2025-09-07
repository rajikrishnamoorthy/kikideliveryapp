import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAuth, useAdmin } from '../../contexts';
import { AdminRole } from '../../types';

export function SettingsScreen({ navigation }: any) {
  const { state: authState, logout } = useAuth();
  const { hasPermission, getUserRole } = useAdmin();
  const [selectedRole, setSelectedRole] = useState<AdminRole | null>(getUserRole());

  const roles: { role: AdminRole; title: string; description: string; permissions: string[] }[] = [
    {
      role: 'ops_lead',
      title: 'Operations Lead',
      description: 'Full access to all admin functions',
      permissions: ['read', 'write', 'commit', 'admin'],
    },
    {
      role: 'dispatcher',
      title: 'Dispatcher',
      description: 'Can resolve SLA issues and manage orders',
      permissions: ['read', 'write', 'resolve_sla'],
    },
    {
      role: 'vendor_mgr',
      title: 'Vendor Manager',
      description: 'Can manage menu and vendor operations',
      permissions: ['read', 'write', 'menu_management'],
    },
    {
      role: 'viewer',
      title: 'Viewer',
      description: 'Read-only access to admin data',
      permissions: ['read'],
    },
  ];

  const handleRoleChange = (role: AdminRole) => {
    if (!hasPermission('admin')) {
      Alert.alert('Permission Denied', 'You need admin permission to change roles');
      return;
    }
    setSelectedRole(role);
    Alert.alert('Role Changed', `Role changed to ${role}`);
  };

  const handleLogout = () => {
    logout();
    navigation.navigate('Home');
  };

  const currentUser = authState.user as any;
  const currentRole = currentUser?.role || 'viewer';

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Settings & Roles</Text>
      </View>

      {/* Current User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current User</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{currentUser?.name || 'Unknown User'}</Text>
          <Text style={styles.userEmail}>{currentUser?.email || 'No email'}</Text>
          <Text style={styles.userRole}>Role: {currentRole}</Text>
        </View>
      </View>

      {/* Role Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Role Management</Text>
        {roles.map((roleInfo) => (
          <View key={roleInfo.role} style={styles.roleCard}>
            <View style={styles.roleHeader}>
              <Text style={styles.roleTitle}>{roleInfo.title}</Text>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  selectedRole === roleInfo.role && styles.selectedRoleButton
                ]}
                onPress={() => handleRoleChange(roleInfo.role)}
              >
                <Text style={[
                  styles.roleButtonText,
                  selectedRole === roleInfo.role && styles.selectedRoleButtonText
                ]}>
                  {selectedRole === roleInfo.role ? 'Current' : 'Select'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.roleDescription}>{roleInfo.description}</Text>
            <View style={styles.permissionsContainer}>
              <Text style={styles.permissionsLabel}>Permissions:</Text>
              <View style={styles.permissionsList}>
                {roleInfo.permissions.map((permission, index) => (
                  <View key={index} style={styles.permissionTag}>
                    <Text style={styles.permissionText}>{permission}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* System Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Settings</Text>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingTitle}>Notifications</Text>
          <Text style={styles.settingValue}>Enabled</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingTitle}>Auto-refresh</Text>
          <Text style={styles.settingValue}>30s</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingTitle}>Theme</Text>
          <Text style={styles.settingValue}>Light</Text>
        </TouchableOpacity>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <TouchableOpacity style={styles.actionButton} onPress={handleLogout}>
          <Text style={styles.actionButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  userInfo: {
    marginBottom: 10,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  userRole: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  roleCard: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  roleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  roleButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  selectedRoleButton: {
    backgroundColor: '#34C759',
  },
  roleButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedRoleButtonText: {
    color: '#fff',
  },
  roleDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  permissionsContainer: {
    marginTop: 10,
  },
  permissionsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  permissionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  permissionTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  permissionText: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
  },
  settingValue: {
    fontSize: 14,
    color: '#666',
  },
  actionButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 
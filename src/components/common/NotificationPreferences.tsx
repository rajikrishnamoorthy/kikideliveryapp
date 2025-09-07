import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNotifications } from '../../contexts';
import { NotificationPreferences as NotificationPrefsType } from '../../types';

interface NotificationPreferencesProps {
  onClose?: () => void;
}

export function NotificationPreferences({ onClose }: NotificationPreferencesProps) {
  const { state, loadPreferences, updatePreferences } = useNotifications();

  useEffect(() => {
    loadPreferences();
  }, []);

  const handlePreferenceChange = async (
    key: keyof NotificationPrefsType,
    value: boolean
  ) => {
    const updatedPreferences = {
      ...state.preferences,
      [key]: value,
    };
    await updatePreferences(updatedPreferences);
  };

  const handleTestNotification = () => {
    Alert.alert(
      'Test Notification',
      'This is how you would receive availability notifications!',
      [{ text: 'OK' }]
    );
  };

  if (state.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading preferences...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notification Preferences</Text>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Done</Text>
          </TouchableOpacity>
        )}
      </View>

      {state.error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{state.error}</Text>
        </View>
      )}

      <View style={styles.preferencesContainer}>
        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Availability Notifications</Text>
            <Text style={styles.preferenceDescription}>
              Get notified when wishlist items become available
            </Text>
          </View>
          <Switch
            value={state.preferences.availabilityNotifications}
            onValueChange={(value) =>
              handlePreferenceChange('availabilityNotifications', value)
            }
            trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Price Drop Alerts</Text>
            <Text style={styles.preferenceDescription}>
              Get notified when cake prices drop
            </Text>
          </View>
          <Switch
            value={state.preferences.priceDropNotifications}
            onValueChange={(value) =>
              handlePreferenceChange('priceDropNotifications', value)
            }
            trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>New Cake Alerts</Text>
            <Text style={styles.preferenceDescription}>
              Get notified about new cake arrivals
            </Text>
          </View>
          <Switch
            value={state.preferences.newCakeNotifications}
            onValueChange={(value) =>
              handlePreferenceChange('newCakeNotifications', value)
            }
            trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Text style={styles.preferenceTitle}>Order Updates</Text>
            <Text style={styles.preferenceDescription}>
              Get notified about order status changes
            </Text>
          </View>
          <Switch
            value={state.preferences.orderUpdates}
            onValueChange={(value) =>
              handlePreferenceChange('orderUpdates', value)
            }
            trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.testSection}>
        <TouchableOpacity style={styles.testButton} onPress={handleTestNotification}>
          <Text style={styles.testButtonText}>Test Notification</Text>
        </TouchableOpacity>
        <Text style={styles.testDescription}>
          See how notifications will appear on your device
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  closeButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#FFE6E6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFB3B3',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    textAlign: 'center',
  },
  preferencesContainer: {
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 8,
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  preferenceInfo: {
    flex: 1,
    marginRight: 16,
  },
  preferenceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  preferenceDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  testSection: {
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  testButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  testDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
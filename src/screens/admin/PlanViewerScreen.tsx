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
import { Plan } from '../../types';

export function PlanViewerScreen({ navigation, route }: any) {
  const { hasPermission } = useAdmin();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);

  const { planId } = route.params;

  useEffect(() => {
    loadPlan();
  }, [planId]);

  const loadPlan = async () => {
    try {
      setLoading(true);
      const planData = await adminService.getPlan(planId);
      setPlan(planData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load plan');
    } finally {
      setLoading(false);
    }
  };

  const handlePlanAction = async (action: string) => {
    if (!hasPermission('commit')) {
      Alert.alert('Permission Denied', 'You need commit permission for this action');
      return;
    }

    switch (action) {
      case 'commit':
        try {
          await adminService.commitPlan(planId);
          Alert.alert('Success', 'Plan committed successfully');
          loadPlan(); // Refresh data
        } catch (error) {
          Alert.alert('Error', 'Failed to commit plan');
        }
        break;
      case 'schedule':
        try {
          await adminService.scheduleReplan(planId, 15);
          Alert.alert('Success', 'Replan scheduled in 15 minutes');
        } catch (error) {
          Alert.alert('Error', 'Failed to schedule replan');
        }
        break;
      case 'export':
        Alert.alert('Export Changes', 'Plan changes exported successfully');
        break;
    }
  };

  const handleConflictAction = (conflictId: string, action: string) => {
    switch (action) {
      case 'resolve':
        Alert.alert('Resolve Conflict', 'Conflict resolution initiated');
        break;
      case 'open-sla':
        navigation.navigate('SLAConsole');
        break;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return '#FF9500';
      case 'committed':
        return '#34C759';
      case 'scheduled':
        return '#007AFF';
      default:
        return '#666';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return '#FF3B30';
      case 'medium':
        return '#FF9500';
      case 'low':
        return '#FFCC00';
      default:
        return '#666';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Plan...</Text>
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load plan</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadPlan}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Plan {plan.version} • {plan.status}
        </Text>
        <Text style={styles.subtitle}>
          Goals: {plan.goals.onTime} {plan.goals.substitutions} {plan.goals.margin}
        </Text>
      </View>

      {/* Agents Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Agents Summary</Text>
        {plan.agents.map((agent, index) => (
          <View key={index} style={styles.agentCard}>
            <View style={styles.agentHeader}>
              <Text style={styles.agentName}>{agent.name}</Text>
              <Text style={styles.agentStatus}>{agent.status}</Text>
            </View>
            <Text style={styles.agentDetails}>{agent.details}</Text>
          </View>
        ))}
      </View>

      {/* Conflicts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Conflicts</Text>
        {plan.conflicts.map((conflict) => (
          <View key={conflict.id} style={styles.conflictCard}>
            <View style={styles.conflictHeader}>
              <Text style={styles.conflictDescription}>• {conflict.description}</Text>
              <View style={[
                styles.severityBadge,
                { backgroundColor: getSeverityColor(conflict.severity) }
              ]}>
                <Text style={styles.severityText}>{conflict.severity}</Text>
              </View>
            </View>
            <View style={styles.conflictActions}>
              <TouchableOpacity
                style={styles.conflictButton}
                onPress={() => handleConflictAction(conflict.id, 'resolve')}
              >
                <Text style={styles.conflictButtonText}>Resolve</Text>
              </TouchableOpacity>
              {conflict.affectedArea && (
                <TouchableOpacity
                  style={styles.conflictButton}
                  onPress={() => handleConflictAction(conflict.id, 'open-sla')}
                >
                  <Text style={styles.conflictButtonText}>Open SLA</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handlePlanAction('commit')}
          >
            <Text style={styles.actionButtonText}>Commit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handlePlanAction('schedule')}
          >
            <Text style={styles.actionButtonText}>Schedule Replan (15m)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handlePlanAction('export')}
          >
            <Text style={styles.actionButtonText}>Export Changes</Text>
          </TouchableOpacity>
        </View>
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
  agentCard: {
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  agentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  agentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  agentStatus: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  agentDetails: {
    fontSize: 14,
    color: '#666',
  },
  conflictCard: {
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#fff5f5',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  conflictHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  conflictDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  conflictActions: {
    flexDirection: 'row',
  },
  conflictButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 10,
  },
  conflictButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    width: '48%',
    marginBottom: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
}); 
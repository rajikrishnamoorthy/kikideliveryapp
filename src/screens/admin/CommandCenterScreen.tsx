import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { adminService } from '../../services/adminService';
// Disabled Bedrock import to avoid AWS SDK bundling issues
// import { JijiBedrockAgent, AgentLoopMetrics } from '../../services/jijiBedrockAgent';
import { jijiStrandsAgent, JijiStrandsAgentMetrics } from '../../services/jijiStrandsAgent';
import { eventSequencer, EventTrailItem } from '../../services/eventSequencer';
// Using jijiStrandsAgent for AWS Strands SDK integration
// AWS config not needed since we're using Strands service
// import { getAWSConfig, validateAWSConfig } from '../../config/awsConfig';
import { Alert as AlertType, KPI, Event, Plan } from '../../types';

// Event trail data with proper structure for styling
const EVENT_TRAIL_DATA = [
  { timestamp: '15:10', text: 'Oven-B DOWN → Incident INC-2025-0726-OVB opened; wind alert active.', indent: 0 },
  { timestamp: '15:10', text: 'Capacity now 50%; goal ≥95 %.Draft plan v1.', indent: 0 },
  { timestamp: '', text: 'T1: Shift load to Oven-A; defer low-priority ≤ 30 min.', indent: 1 },
  { timestamp: '', text: 'T2: Open maintenance ticket; ETA ≤ 18:15.', indent: 1 },
  { timestamp: '', text: 'T3: Notify Ursula with new bake queue & rationale.', indent: 1 },
  { timestamp: '15:10', text: 'Voice Agent → book vendor HearthWright; target ETA 18:15.', indent: 0 },
  { timestamp: '15:11', text: 'Ticket HW-5571 created; vendor ETA 18:15 confirmed.', indent: 0 },
  { timestamp: '15:20', text: 'ingredient_low for strawberry and opens procurement. Express order STR-EXP-001 placed for 300 grams of strawberry in AEON online. ETA 16:00–16:30. Standard replenishment STR-STD-002 placed for 1000 grams of strawberry. ETA tomorrow 10:00.', indent: 0 },
  { timestamp: '16:10', text: 'Status:300 gms strawberry en route from Aeon online.', indent: 0 },
  { timestamp: '16:15', text: 'Status:Berry-Cake-1≈33% complete.', indent: 0 },
  { timestamp: '16:20', text: 'Status: 300 gms strawberry order arrived.', indent: 0 },
  { timestamp: '16:21', text: 'Verify:Code verified, collected package.', indent: 0 },
  { timestamp: '16:30', text: 'Status:Berry-Cake-1 complete; cooling started.', indent: 0 },
  { timestamp: '16:30', text: 'Status:Berry-Cake-2 loaded into Oven-A', indent: 0 },
  { timestamp: '16:55', text: 'Status:Berry-Cake-2 complete; cooling started.', indent: 0 },
  { timestamp: '17:00', text: 'Angel Sponge loaded into Oven-A.', indent: 0 },
  { timestamp: '17:05', text: 'Booked: Mr. Takahashi exepected on site for inspection at 18:15; (HW-5571).', indent: 0 },
];

interface CommandCenterData {
  alerts: AlertType[];
  kpi: KPI;
  events: Event[];
  plan: Plan;
}

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'jiji';
  timestamp: Date;
}

export function CommandCenterScreen({ navigation }: any) {
  const { state, setCurrentView, hasPermission } = useAdmin();
  const [data, setData] = useState<CommandCenterData | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Unique ID generator to prevent duplicate keys
  const generateUniqueId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      text: 'Hello! I\'m Jiji, powered by AWS Strands SDK".',
      sender: 'jiji',
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentMetrics, setAgentMetrics] = useState<JijiStrandsAgentMetrics | null>(null);
  // Bedrock agent disabled to avoid AWS SDK bundling issues
  // const [jijiAgent, setJijiAgent] = useState<JijiBedrockAgent | null>(null);
  // const [isBedrockConnected, setIsBedrockConnected] = useState(false);
  const [isStrandsConnected, setIsStrandsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string>('Initializing...');
  // All calls use real AWS Strands SDK - no agent selection needed
  const chatScrollRef = useRef<ScrollView>(null);
  
  // Event sequencer state
  const [liveEvents, setLiveEvents] = useState<EventTrailItem[]>([]);
  const [sequenceProgress, setSequenceProgress] = useState({ current: 0, total: 0, percentage: 0 });

  useEffect(() => {
    loadCommandCenterData();
    // Skip Bedrock initialization to avoid AWS SDK bundling issues
    // initializeBedrockAgent();
    initializeStrandsAgent();
    initializeEventSequencer();
    // Only using AWS Strands SDK - no additional initialization needed
  }, []);

  // const initializeBedrockAgent = async () => {
  //   // Bedrock initialization disabled to avoid AWS SDK bundling issues
  //   setConnectionStatus('❌ Bedrock disabled - use Strands service or Jiji Real LLM');
  // };

  const initializeStrandsAgent = async () => {
    try {
      setConnectionStatus('Connecting to AWS Strands service...');
      
      // Set up event listener for Strands agent
      jijiStrandsAgent.onEvent((event: string) => {
        const jijiMessage: ChatMessage = {
          id: generateUniqueId(),
          text: event,
          sender: 'jiji',
          timestamp: new Date(),
        };
        setChatMessages(prev => [...prev, jijiMessage]);
        
        // Auto-scroll to bottom
        setTimeout(() => {
          chatScrollRef.current?.scrollToEnd({ animated: true });
        }, 100);
      });

      // Test Strands service connection
      const isHealthy = jijiStrandsAgent.isServiceHealthy();
      
      if (isHealthy) {
        setIsStrandsConnected(true);
        setConnectionStatus('✅ AWS Strands SDK (Amazon Nova Pro) ready');
        
      } else {
        setConnectionStatus('⚠️ Strands service unavailable (Python service not running)');
        console.warn('Strands service health check failed - falling back to Bedrock agent');
      }
      
    } catch (error) {
      setConnectionStatus('❌ Strands service connection failed');
      console.error('Failed to initialize Strands agent:', error);
    }
  };

  // Jiji Real LLM initialization removed - using only AWS Strands SDK

  const initializeEventSequencer = async () => {
    try {
      // Set up event listener for live updates
      eventSequencer.onEvent((event: EventTrailItem) => {
        setLiveEvents(prev => [...prev, event]);
      });

      // Update progress periodically
      const progressInterval = setInterval(() => {
        if (eventSequencer.isSequenceRunning()) {
          setSequenceProgress(eventSequencer.getProgress());
        }
      }, 1000);

      // Set up the events for sequencing (this will auto-start)
      eventSequencer.setEvents(EVENT_TRAIL_DATA);

      // Cleanup interval on unmount
      return () => clearInterval(progressInterval);
    } catch (error) {
      console.error('Failed to initialize event sequencer:', error);
    }
  };

  const loadCommandCenterData = async () => {
    try {
      setLoading(true);
      const commandData = await adminService.getCommandCenterData();
      setData(commandData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load command center data');
    } finally {
      setLoading(false);
    }
  };

  const handleViewToggle = (view: 'now' | 'next' | 'incidents') => {
    setCurrentView(view);
  };

  const handleQuickAction = async (action: string) => {
    switch (action) {
      case 'recompute':
        if (!hasPermission('write')) {
          Alert.alert('Permission Denied', 'You need write permission for this action');
          return;
        }
        Alert.alert('Recompute Plan', 'Plan recomputation initiated');
        break;
      case 'sla':
        navigation.navigate('SLAConsole');
        break;
      case 'menu':
        navigation.navigate('MenuSubs');
        break;
      case 'notify':
        if (!hasPermission('write')) {
          Alert.alert('Permission Denied', 'You need write permission for this action');
          return;
        }
        Alert.alert('Notify Vendors', 'Vendor notifications sent');
        break;
    }
  };

  const sendMessage = async () => {
    console.log('Send button clicked, inputText:', inputText, 'isProcessing:', isProcessing);

    if (!inputText.trim() || isProcessing) {
      console.log('Returning early - no text or processing');
      return;
    }

    console.log('Checking permissions...');
    // Temporarily bypass permission check for debugging
    // if (!hasPermission('write')) {
    //   console.log('No write permission');
    //   Alert.alert('Permission Denied', 'You need write permission to send instructions');
    //   return;
    // }
    console.log('Permission check passed (bypassed for debug)');

    const userMessage: ChatMessage = {
      id: generateUniqueId(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setChatMessages(prev => [...prev, userMessage]);
    const instruction = inputText.trim();
    setInputText('');
    setIsProcessing(true);

    try {
      let response: string;
      let metrics: JijiStrandsAgentMetrics;

      // Process with AWS Strands SDK (real LLM calls)
      if (!isStrandsConnected) {
        throw new Error('AWS Strands service not available. Please ensure the Python service is running.');
      }
      
      console.log('Processing instruction with AWS Strands SDK (Amazon Nova Pro):', instruction);
      const result = await jijiStrandsAgent.processWithAgentLoop(instruction);
      response = result.response;
      metrics = result.metrics;

      console.log('Got response:', response, 'Metrics:', metrics);

      // Add Jiji's final response
      const jijiResponse: ChatMessage = {
        id: generateUniqueId(),
        text: response,
        sender: 'jiji',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, jijiResponse]);

      // Update metrics
      setAgentMetrics(metrics);

      // Show metrics summary
      setTimeout(() => {
        const metricsMessage: ChatMessage = {
          id: generateUniqueId(),
          text: `📊 Agent Loop Summary:\n• Iterations: ${metrics.iterations}\n• Tools used: ${metrics.toolsUsed.join(', ') || 'none'}\n• Execution time: ${(metrics.totalExecutionTime / 1000).toFixed(1)}s`,
          sender: 'jiji',
          timestamp: new Date(),
        };
        setChatMessages(prev => [...prev, metricsMessage]);
      }, 1000);

    } catch (error) {
      console.error('Error processing instruction:', error);
      const errorMessage: ChatMessage = {
        id: generateUniqueId(),
        text: `Sorry, I encountered an error: ${error}. Please try again.`,
        sender: 'jiji',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);

      // Auto-scroll to bottom
      setTimeout(() => {
        chatScrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const toggleChat = () => {
    setIsChatExpanded(!isChatExpanded);
  };


  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Command Center...</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load data</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadCommandCenterData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>Kiki Command Center</Text>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => navigation.navigate('Settings')}
            >
              <Text style={styles.settingsButtonText}>⚙️</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'short',
              day: 'numeric',
              month: 'short'
            })} • {new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            })} (Koriko)
          </Text>
        </View>

        {/* View Toggle */}
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleButton, state.currentView === 'now' && styles.activeToggle]}
            onPress={() => handleViewToggle('now')}
          >
            <Text style={[styles.toggleText, state.currentView === 'now' && styles.activeToggleText]}>
              NOW
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, state.currentView === 'next' && styles.activeToggle]}
            onPress={() => handleViewToggle('next')}
          >
            <Text style={[styles.toggleText, state.currentView === 'next' && styles.activeToggleText]}>
              NEXT
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, state.currentView === 'incidents' && styles.activeToggle]}
            onPress={() => handleViewToggle('incidents')}
          >
            <Text style={[styles.toggleText, state.currentView === 'incidents' && styles.activeToggleText]}>
              INCIDENTS
            </Text>
          </TouchableOpacity>
        </View>

        {/* Active Alerts */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active Alerts</Text>
          {data.alerts.map((alert) => (
            <View key={alert.id} style={[
              styles.alertItem,
              alert.severity === 'low' && styles.alertLow,
              alert.severity === 'medium' && styles.alertMedium,
              alert.severity === 'high' && styles.alertHigh,
              alert.severity === 'critical' && styles.alertCritical,
              alert.status === 'resolved' && styles.alertResolved
            ]}>
              <Text style={[
                styles.alertTitle,
                alert.severity === 'low' && styles.alertLow,
                alert.severity === 'medium' && styles.alertMedium,
                alert.severity === 'high' && styles.alertHigh,
                alert.severity === 'critical' && styles.alertCritical
              ]}>
                • {alert.title}
              </Text>
              <Text style={[
                styles.alertMessage,
                alert.severity === 'low' && styles.alertLow,
                alert.severity === 'medium' && styles.alertMedium,
                alert.severity === 'high' && styles.alertHigh,
                alert.severity === 'critical' && styles.alertCritical
              ]}>
                {alert.message}
              </Text>
            </View>
          ))}
        </View>

        {/* KPIs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>KPIs ({data.kpi.timeWindow})</Text>
          <View style={styles.kpiRow}>
            <Text style={styles.kpiLabel}>On-time:</Text>
            <Text style={styles.kpiValueRed}>{data.kpi.onTimeDelivery}%</Text>
            <Text style={styles.kpiSubLabel}>({data.kpi.atRiskOrders} at risk)</Text>
          </View>
          <View style={styles.kpiRow}>
            <Text style={styles.kpiLabel}>Capacity:</Text>
            <Text style={styles.kpiValueRed}>{data.kpi.capacityPercent}%</Text>
          </View>
          <View style={styles.kpiRow}>
            <Text style={styles.kpiLabel}>Inventory:</Text>
            <Text style={styles.kpiValueRed}>{data.kpi.inventoryPercent}%</Text>
          </View>
          <View style={styles.kpiRow}>
            <Text style={styles.kpiLabel}>Orders today:</Text>
            <Text style={styles.kpiValue}>{data.kpi.ordersToday}</Text>
          </View>
        </View>

        {/* Jiji Orchestrator AI Agent pipeline */}
        <View style={styles.eventRailCard}>
          <Text style={styles.eventRailTitle}>Jiji Orchestrator AI Agent pipeline</Text>
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              Events: {sequenceProgress.current}/{sequenceProgress.total} ({sequenceProgress.percentage.toFixed(1)}%)
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${sequenceProgress.percentage}%` }
                ]} 
              />
            </View>
          </View>
          <View style={styles.eventRailContainer}>
            {liveEvents.map((event, index) => (
              <View key={index} style={[styles.eventRow, { paddingLeft: event.indent * 20 }]}>
                <Text style={styles.eventText}>
                  {event.timestamp && (
                    <Text style={styles.eventTimestamp}>• {event.timestamp} — </Text>
                  )}
                  <Text style={styles.eventContent}>{event.text}</Text>
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleQuickAction('recompute')}
            >
              <Text style={styles.actionButtonText}>Recompute Plan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleQuickAction('sla')}
            >
              <Text style={styles.actionButtonText}>Open SLA Console</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleQuickAction('menu')}
            >
              <Text style={styles.actionButtonText}>Toggle Menu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleQuickAction('notify')}
            >
              <Text style={styles.actionButtonText}>Notify Vendors</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Jiji Chat Interface */}
      <View style={styles.chatContainer}>
        <TouchableOpacity style={styles.chatHeader} onPress={toggleChat}>
          <Text style={styles.chatHeaderText}>💬 Chat with Jiji</Text>
          <View style={styles.headerRight}>
            <Text style={styles.connectionStatus}>{connectionStatus}</Text>
            <Text style={styles.chatToggleIcon}>{isChatExpanded ? '▼' : '▲'}</Text>
          </View>
        </TouchableOpacity>

        {isChatExpanded && (
          <View style={styles.chatContent}>
           
            {agentMetrics && (
              <View style={styles.taskStatus}>
                <Text style={styles.taskStatusTitle}>
                  Agent Loop Status
                </Text>
                <View style={styles.taskItem}>
                  <Text style={styles.taskText}>
                    🔄 Iterations: {agentMetrics.iterations}
                  </Text>
                </View>
                <View style={styles.taskItem}>
                  <Text style={styles.taskText}>
                    🛠️ Tools: {agentMetrics.toolsUsed.join(', ') || 'none'}
                  </Text>
                </View>
                <View style={styles.taskItem}>
                  <Text style={styles.taskText}>
                    ⏱️ Time: {(agentMetrics.totalExecutionTime / 1000).toFixed(1)}s
                  </Text>
                </View>
              </View>
            )}
            
            
            <ScrollView
              ref={chatScrollRef}
              style={styles.chatMessages}
              showsVerticalScrollIndicator={false}
            >
              {chatMessages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.messageContainer,
                    message.sender === 'user' ? styles.userMessage : styles.jijiMessage
                  ]}
                >
                  <Text style={[
                    styles.messageText,
                    message.sender === 'user' ? styles.userMessageText : styles.jijiMessageText
                  ]}>
                    {message.text}
                  </Text>
                  <Text style={styles.messageTime}>
                    {message.timestamp.toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.chatInputContainer}>
              <TextInput
                style={styles.chatInput}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Give instructions to Jiji..."
                placeholderTextColor="#999"
                multiline
                maxLength={500}
                onSubmitEditing={sendMessage}
                blurOnSubmit={false}
              />
              <TouchableOpacity
                style={styles.micButton}
                onPress={() => {
                  // TODO: Implement voice recording functionality
                  Alert.alert('Voice Input', 'Voice recording feature coming soon!');
                }}
              >
                <Text style={styles.micButtonText}>🎤</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!inputText.trim() || isProcessing) && styles.sendButtonDisabled
                ]}
                onPress={sendMessage}
                disabled={!inputText.trim() || isProcessing}
              >
                <Text style={styles.sendButtonText}>
                  {isProcessing ? '...' : 'Send'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flex: 1,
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  settingsButton: {
    padding: 8,
  },
  settingsButtonText: {
    fontSize: 24,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 8,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeToggle: {
    backgroundColor: '#007AFF',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeToggleText: {
    color: '#fff',
  },
  card: {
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
  eventRailCard: {
    backgroundColor: '#2C2C2C', // Dark gray background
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
  eventRailContainer: {
    paddingVertical: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  eventRailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  alertItem: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 6,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  alertMessage: {
    fontSize: 12,
    color: '#fff',
  },
  alertLow: { backgroundColor: '#FFC107' },
  alertMedium: { backgroundColor: '#FF9800' },
  alertHigh: { backgroundColor: '#FF5722' },
  alertCritical: { backgroundColor: '#F44336' },
  alertResolved: { backgroundColor: '#4CAF50' },
  kpiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  kpiLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    width: 110,
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  kpiValueRed: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  kpiSubLabel: {
    fontSize: 12,
    color: '#999',
    marginLeft: 8,
  },
  eventRow: {
    marginBottom: 12,
  },
  eventText: {
    fontSize: 15,
    fontFamily: 'monospace',
    lineHeight: 22,
  },
  eventTimestamp: {
    color: '#00FF41', // Radiant green
    fontWeight: 'bold',
  },
  eventContent: {
    color: '#00FF41', // Radiant green
  },
  actionGrid: {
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
  // Chat styles
  chatContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    maxHeight: '70%', // Overlay up to title section
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#007AFF',
  },
  chatHeaderText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectionStatus: {
    color: '#fff',
    fontSize: 12,
    marginRight: 8,
    opacity: 0.9,
  },
  chatToggleIcon: {
    color: '#fff',
    fontSize: 16,
  },
  agentSelector: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  agentSelectorTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 8,
  },
  agentButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  agentButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  agentButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  agentButtonDisabled: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
    opacity: 0.5,
  },
  agentButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#495057',
  },
  agentButtonTextActive: {
    color: '#fff',
  },
  chatContent: {
    maxHeight: '85%', // Allow more space for content
  },
  chatMessages: {
    flex: 1, // Take available space
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  jijiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f0f0',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#fff',
  },
  jijiMessageText: {
    color: '#333',
  },
  messageTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'flex-end',
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    maxHeight: 80,
    fontSize: 15,
    backgroundColor: '#f9f9f9',
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  micButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonText: {
    fontSize: 18,
  },
  // Task status styles
  taskStatus: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  taskStatusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  taskItem: {
    marginBottom: 4,
  },
  taskText: {
    fontSize: 13,
    color: '#666',
  },
  // Event Sequence Controls Styles
  eventSequenceControls: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  eventSequenceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e9ecef',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
});
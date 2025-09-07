// Jiji AWS Strands Agent Integration
import AsyncStorage from '@react-native-async-storage/async-storage';
import { strandsApiClient, StrandsApiClient, StrandsAgentRequest, StrandsAgentResponse } from './strandsApiClient';

export interface JijiStrandsAgentResponse {
  response: string;
  sessionId: string;
  conversationHistory: any[];
  metrics: {
    processingTime: number;
    conversationLength: number;
    modelUsed: string;
  };
  timestamp: string;
}

export interface JijiStrandsAgentMetrics {
  iterations: number;
  toolsUsed: string[];
  totalExecutionTime: number;
  tokensUsed: number;
  sessionId: string;
  modelUsed: string;
}

class JijiStrandsAgent {
  private currentSessionId: string | null = null;
  private eventCallbacks: ((event: string) => void)[] = [];
  private isServiceAvailable: boolean = false;

  constructor() {
    this.initializeSession();
    this.checkServiceHealth();
  }

  private async initializeSession(): Promise<void> {
    try {
      // Try to restore session from storage
      const savedSessionId = await AsyncStorage.getItem('strands_session_id');
      if (savedSessionId) {
        this.currentSessionId = savedSessionId;
        this.notifyEvent(`📱 Restored session: ${savedSessionId.slice(-8)}`);
      } else {
        // Create new session
        await this.createNewSession();
      }
    } catch (error) {
      console.warn('Failed to initialize session from storage:', error);
      await this.createNewSession();
    }
  }

  private async createNewSession(userId?: string): Promise<void> {
    this.currentSessionId = StrandsApiClient.generateSessionId(userId);
    
    try {
      await AsyncStorage.setItem('strands_session_id', this.currentSessionId);
      this.notifyEvent(`🆕 Created new session: ${this.currentSessionId.slice(-8)}`);
    } catch (error) {
      console.warn('Failed to save session to storage:', error);
    }
  }

  private async checkServiceHealth(): Promise<void> {
    try {
      this.notifyEvent('🔍 Checking Strands service health...');
      const isHealthy = await strandsApiClient.testConnection();
      this.isServiceAvailable = isHealthy;
      
      if (isHealthy) {
        this.notifyEvent('✅ Strands service is healthy and ready');
      } else {
        this.notifyEvent('⚠️ Strands service is not available - check Python service');
      }
    } catch (error) {
      this.isServiceAvailable = false;
      this.notifyEvent(`❌ Failed to connect to Strands service: ${error}`);
    }
  }

  async processWithAgentLoop(
    userInput: string, 
    userId?: string
  ): Promise<{ response: string; metrics: JijiStrandsAgentMetrics }> {
    const startTime = Date.now();

    if (!this.isServiceAvailable) {
      await this.checkServiceHealth();
      if (!this.isServiceAvailable) {
        throw new Error('Strands service is not available. Please ensure the Python service is running.');
      }
    }

    if (!this.currentSessionId) {
      await this.createNewSession(userId);
    }

    this.notifyEvent(`🧠 Processing with real AWS Strands Agent Loop: "${userInput}"`);
    this.notifyEvent(`📋 Session: ${this.currentSessionId?.slice(-8)}`);

    try {
      const request: StrandsAgentRequest = {
        user_input: userInput,
        session_id: this.currentSessionId!,
        user_id: userId,
      };

      this.notifyEvent('🚀 Sending request to Strands service...');
      const response: StrandsAgentResponse = await strandsApiClient.processAgentRequest(request);
      
      const totalExecutionTime = Date.now() - startTime;
      
      // Extract tools used from response (this would need to be enhanced based on actual response format)
      const toolsUsed = this.extractToolsFromResponse(response.response);
      
      const metrics: JijiStrandsAgentMetrics = {
        iterations: 1, // Strands handles iterations internally
        toolsUsed,
        totalExecutionTime,
        tokensUsed: 0, // Would need to be provided by Strands service
        sessionId: response.session_id,
        modelUsed: response.metrics.model_used,
      };

      this.notifyEvent(`✅ Received response from Strands Agent (${response.metrics.processing_time_seconds.toFixed(2)}s)`);
      this.notifyEvent(`📊 Conversation length: ${response.metrics.conversation_length} messages`);
        
        return {
        response: response.response,
        metrics,
      };

    } catch (error) {
      const totalExecutionTime = Date.now() - startTime;
      this.notifyEvent(`❌ Strands Agent Loop failed: ${error}`);
      
      // Return error response with metrics
      return {
        response: `I encountered an error while processing your request: ${error}. Please ensure the Strands Python service is running and properly configured.`,
        metrics: {
          iterations: 0,
          toolsUsed: [],
          totalExecutionTime,
          tokensUsed: 0,
          sessionId: this.currentSessionId || 'unknown',
          modelUsed: 'unknown',
        },
      };
    }
  }

  private extractToolsFromResponse(response: string): string[] {
    // This is a simple heuristic to extract tool usage from response text
    // In a real implementation, the Strands service should provide this information
    const tools = [];
    
    if (response.includes('inventory') || response.includes('stock')) {
      tools.push('check_inventory');
    }
    if (response.includes('order') || response.includes('purchase')) {
      tools.push('place_order');
    }
    if (response.includes('schedule') || response.includes('production')) {
      tools.push('schedule_production');
    }
    if (response.includes('oven') || response.includes('equipment')) {
      tools.push('check_equipment');
    }
    if (response.includes('notification') || response.includes('notify')) {
      tools.push('send_notification');
    }
    
    return tools;
  }

  async getConversationHistory(): Promise<any[]> {
    if (!this.currentSessionId) {
      return [];
    }

    try {
      this.notifyEvent('📜 Fetching conversation history from Strands service...');
      const history = await strandsApiClient.getSessionHistory(this.currentSessionId);
      this.notifyEvent(`📚 Retrieved ${history.message_count} messages from history`);
      return history.conversation_history;
    } catch (error) {
      this.notifyEvent(`❌ Failed to fetch conversation history: ${error}`);
      return [];
    }
  }

  async clearConversation(): Promise<void> {
    if (!this.currentSessionId) {
      return;
    }

    try {
      this.notifyEvent('🗑️ Clearing conversation history...');
      await strandsApiClient.clearSession(this.currentSessionId);
      
      // Create a new session
      await this.createNewSession();
      this.notifyEvent('✅ Conversation history cleared and new session created');
    } catch (error) {
      this.notifyEvent(`❌ Failed to clear conversation: ${error}`);
    }
  }

  getAvailableTools(): string[] {
    return [
      'check_inventory',
      'place_order', 
      'schedule_production',
      'check_equipment',
      'send_notification',
      'calculator',
      'current_time'
    ];
  }

  getCurrentSessionId(): string | null {
    return this.currentSessionId;
  }

  async refreshSession(userId?: string): Promise<void> {
    await this.createNewSession(userId);
    await this.checkServiceHealth();
  }

  isServiceHealthy(): boolean {
    return this.isServiceAvailable;
  }

  private notifyEvent(event: string): void {
    console.log(`[RealStrandsAgent] ${event}`);
    this.eventCallbacks.forEach(callback => callback(event));
  }

  public onEvent(callback: (event: string) => void): void {
    this.eventCallbacks.push(callback);
  }

  public removeEventListener(callback: (event: string) => void): void {
    const index = this.eventCallbacks.indexOf(callback);
    if (index > -1) {
      this.eventCallbacks.splice(index, 1);
    }
  }
}

export const jijiStrandsAgent = new JijiStrandsAgent();
export default JijiStrandsAgent;

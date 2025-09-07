// TypeScript API Client for AWS Strands Python Service
export interface StrandsAgentRequest {
  user_input: string;
  session_id: string;
  user_id?: string;
}

export interface StrandsAgentResponse {
  response: string;
  session_id: string;
  conversation_history: ConversationMessage[];
  metrics: AgentMetrics;
  timestamp: string;
}

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface AgentMetrics {
  processing_time_seconds: number;
  conversation_length: number;
  session_id: string;
  model_used: string;
}

export interface SessionHistory {
  session_id: string;
  conversation_history: ConversationMessage[];
  message_count: number;
  timestamp: string;
}

export interface HealthStatus {
  status: string;
  service: string;
  timestamp: string;
}

class StrandsApiClient {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string = 'http://localhost:8000', timeout: number = 120000) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.timeout = timeout; // 2 minutes timeout for complex agent processing
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: AbortSignal.timeout(this.timeout),
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}. ${errorText}`
        );
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError' || error.name === 'TimeoutError') {
          throw new Error(`Request timeout after ${this.timeout}ms`);
        }
        throw new Error(`API request failed: ${error.message}`);
      }
      throw new Error('Unknown API error occurred');
    }
  }

  /**
   * Check if the Strands service is healthy
   */
  async healthCheck(): Promise<HealthStatus> {
    return this.makeRequest<HealthStatus>('/health');
  }

  /**
   * Process user input through the AWS Strands Agent Loop
   */
  async processAgentRequest(request: StrandsAgentRequest): Promise<StrandsAgentResponse> {
    return this.makeRequest<StrandsAgentResponse>('/agent/process', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Get conversation history for a session
   */
  async getSessionHistory(sessionId: string): Promise<SessionHistory> {
    return this.makeRequest<SessionHistory>(`/agent/session/${sessionId}/history`);
  }

  /**
   * Clear a session's conversation history
   */
  async clearSession(sessionId: string): Promise<{ session_id: string; status: string; timestamp: string }> {
    return this.makeRequest(`/agent/session/${sessionId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Test connection to the Strands service
   */
  async testConnection(): Promise<boolean> {
    try {
      const health = await this.healthCheck();
      return health.status === 'healthy';
    } catch (error) {
      console.error('Strands service connection test failed:', error);
      return false;
    }
  }

  /**
   * Generate a unique session ID for a user
   */
  static generateSessionId(userId?: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const userPrefix = userId ? `user_${userId}_` : 'session_';
    return `${userPrefix}${timestamp}_${random}`;
  }
}

// Singleton instance
export const strandsApiClient = new StrandsApiClient();

// Helper function to create a new client with custom configuration
export const createStrandsApiClient = (
  baseUrl: string,
  timeout?: number
): StrandsApiClient => {
  return new StrandsApiClient(baseUrl, timeout);
};

// Export the class as named export
export { StrandsApiClient };

export default StrandsApiClient;

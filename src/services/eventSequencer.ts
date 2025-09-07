// Event Sequencer Service for Real-Time Bakery Crisis Simulation

export interface EventTrailItem {
  timestamp: string;
  text: string;
  indent: number;
}

export interface EventSequenceConfig {
  intervalMs: number;
  autoStart: boolean;
  loopSequence: boolean;
}

class EventSequencer {
  private eventIndex: number = 0;
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning: boolean = false;
  private eventCallbacks: ((event: EventTrailItem) => void)[] = [];
  private events: EventTrailItem[] = [];
  private config: EventSequenceConfig;

  constructor(config: EventSequenceConfig = { intervalMs: 5000, autoStart: true, loopSequence: true }) {
    this.config = config;
  }

  /**
   * Set the events to sequence through
   */
  setEvents(events: EventTrailItem[]): void {
    this.events = events;
    this.eventIndex = 0;
    
    // Auto-start if configured
    if (this.config.autoStart) {
      // Start after a short delay to ensure UI is ready
      setTimeout(() => {
        this.startSequence();
      }, 1000);
    }
  }

  /**
   * Start the event sequence
   */
  async startSequence(): Promise<void> {
    if (this.isRunning) {
      console.warn('Event sequence is already running');
      return;
    }

    if (this.events.length === 0) {
      console.warn('No events to sequence');
      return;
    }

    this.isRunning = true;
    this.notifyEventListeners('🔄 Event sequence started');

    this.intervalId = setInterval(async () => {
      if (this.eventIndex < this.events.length) {
        const currentEvent = this.events[this.eventIndex];
        await this.triggerEvent(currentEvent);
        this.eventIndex++;
      } else {
        if (this.config.loopSequence) {
          this.eventIndex = 0;
          this.notifyEventListeners('🔄 Event sequence looping...');
        } else {
          this.stopSequence();
        }
      }
    }, this.config.intervalMs);
  }

  /**
   * Stop the event sequence
   */
  stopSequence(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    this.notifyEventListeners('⏹️ Event sequence stopped');
  }

  /**
   * Reset the sequence to the beginning
   */
  resetSequence(): void {
    this.stopSequence();
    this.eventIndex = 0;
    this.notifyEventListeners('🔄 Event sequence reset');
  }

  /**
   * Check if sequence is currently running
   */
  isSequenceRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Get current progress
   */
  getProgress(): { current: number; total: number; percentage: number } {
    return {
      current: this.eventIndex,
      total: this.events.length,
      percentage: this.events.length > 0 ? (this.eventIndex / this.events.length) * 100 : 0
    };
  }

  /**
   * Display event in the pipeline
   */
  private async triggerEvent(event: EventTrailItem): Promise<void> {
    // Simply display the event in the pipeline
    this.notifyEventListeners(event.text);
  }


  /**
   * Add event listener
   */
  onEvent(callback: (event: EventTrailItem) => void): void {
    this.eventCallbacks.push(callback);
  }

  /**
   * Remove event listener
   */
  removeEventListener(callback: (event: EventTrailItem) => void): void {
    const index = this.eventCallbacks.indexOf(callback);
    if (index > -1) {
      this.eventCallbacks.splice(index, 1);
    }
  }

  /**
   * Notify all event listeners
   */
  private notifyEventListeners(message: string): void {
    const eventItem: EventTrailItem = {
      timestamp: new Date().toLocaleTimeString(),
      text: message,
      indent: 0
    };
    
    this.eventCallbacks.forEach(callback => callback(eventItem));
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<EventSequenceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Export singleton instance
export const eventSequencer = new EventSequencer();

// Export the class for custom instances
export { EventSequencer };

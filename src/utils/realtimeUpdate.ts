// Mock real-time websocket pub/sub simulation

export interface RealtimeUpdatePayload {
  id: number;
  stock: number;
  rating: number;
  timestamp: number;
}

type RealtimeListener = (payload: RealtimeUpdatePayload) => void;

class RealtimeServer {
  private listeners: Set<RealtimeListener> = new Set();
  private intervalId: any = null;

  constructor() {
    this.startSimulation();
  }

  public subscribe(listener: RealtimeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private startSimulation() {
    if (typeof window === 'undefined') return;

    // Every 12 seconds, simulate a WebSocket event modifying a product's state
    this.intervalId = setInterval(() => {
      if (this.listeners.size === 0) return;

      const randomId = Math.floor(Math.random() * 100) + 1; // 1 to 100
      const newStock = Math.floor(Math.random() * 120); // 0 to 119
      const newRating = parseFloat((3.0 + Math.random() * 2.0).toFixed(2)); // 3.00 to 5.00

      const payload: RealtimeUpdatePayload = {
        id: randomId,
        stock: newStock,
        rating: newRating,
        timestamp: Date.now()
      };

      this.listeners.forEach(listener => listener(payload));

      // Dispatch custom window event as well for global syncing
      window.dispatchEvent(new CustomEvent('vertex_realtime_update', { detail: payload }));
    }, 12000);
  }

  public stopSimulation() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}

export const realtimeSocket = new RealtimeServer();

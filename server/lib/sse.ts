import type { Response } from 'express';

export interface SseEvent {
  type: string;
  timestamp: string;
  data: unknown;
}

class SseBroker {
  private clients = new Set<Response>();

  addClient(res: Response): void {
    this.clients.add(res);
    res.on('close', () => {
      this.clients.delete(res);
    });
  }

  broadcast(type: string, data: unknown): void {
    const event: SseEvent = {
      type,
      timestamp: new Date().toISOString(),
      data,
    };
    const payload = `event: ${type}\ndata: ${JSON.stringify(event)}\n\n`;
    for (const client of this.clients) {
      try {
        client.write(payload);
      } catch {
        this.clients.delete(client);
      }
    }
  }

  clientCount(): number {
    return this.clients.size;
  }
}

export const sseBroker = new SseBroker();

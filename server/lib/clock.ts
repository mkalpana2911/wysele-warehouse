export interface Clock {
  now(): Date;
  nowMs(): number;
  nowIso(): string;
}

export class InjectableClock implements Clock {
  private offsetMs = 0;

  now(): Date {
    return new Date(Date.now() + this.offsetMs);
  }

  nowMs(): number {
    return Date.now() + this.offsetMs;
  }

  nowIso(): string {
    return this.now().toISOString();
  }

  advanceMs(ms: number): void {
    this.offsetMs += ms;
  }

  setOffsetMs(ms: number): void {
    this.offsetMs = ms;
  }

  reset(): void {
    this.offsetMs = 0;
  }

  getOffsetMs(): number {
    return this.offsetMs;
  }
}

export const appClock = new InjectableClock();

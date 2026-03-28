import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWebSocket } from './useWebSocket';

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  readyState = 0;

  constructor(public url: string) {
    MockWebSocket.instances.push(this);
  }

  close = vi.fn();
  send = vi.fn();

  simulateOpen() {
    this.readyState = 1;
    this.onopen?.();
  }

  simulateMessage(data: unknown) {
    this.onmessage?.({ data: JSON.stringify(data) });
  }

  simulateClose() {
    this.readyState = 3;
    this.onclose?.();
  }
}

describe('useWebSocket', () => {
  beforeEach(() => {
    MockWebSocket.instances = [];
    vi.stubGlobal('WebSocket', MockWebSocket);
  });

  it('starts with connecting status', () => {
    const { result } = renderHook(() => useWebSocket('ws://localhost/ws'));
    expect(result.current.wsStatus).toBe('connecting');
  });

  it('changes to connected on open', () => {
    const { result } = renderHook(() => useWebSocket('ws://localhost/ws'));
    act(() => {
      MockWebSocket.instances[0].simulateOpen();
    });
    expect(result.current.wsStatus).toBe('connected');
  });

  it('changes to disconnected on close', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useWebSocket('ws://localhost/ws'));
    act(() => {
      MockWebSocket.instances[0].simulateOpen();
    });
    act(() => {
      MockWebSocket.instances[0].simulateClose();
    });
    expect(result.current.wsStatus).toBe('disconnected');
    vi.useRealTimers();
  });

  it('calls onMessage callback when logs received', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useWebSocket('ws://localhost/ws'));

    act(() => {
      result.current.onMessage(callback);
    });

    act(() => {
      MockWebSocket.instances[0].simulateOpen();
      MockWebSocket.instances[0].simulateMessage({ type: 'logs', data: [{ id: 1 }] });
    });

    expect(callback).toHaveBeenCalledWith([{ id: 1 }]);
  });
});

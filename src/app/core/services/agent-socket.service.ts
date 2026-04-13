import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import type { Socket } from 'socket.io-client';
import { AgentEvent } from '../models/agent-event.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AgentSocketService implements OnDestroy {
  private socket: Socket | null = null;
  private connectingPromise: Promise<void> | null = null;
  private readonly events$ = new Subject<AgentEvent>();

  connect(): Promise<void> {
    if (this.socket?.connected) {
      return Promise.resolve();
    }

    if (this.connectingPromise) {
      return this.connectingPromise;
    }

    this.connectingPromise = import('socket.io-client')
      .then(({ io }) => {
        this.socket = io(`${environment.wsUrl}/agent`, {
          transports: ['websocket', 'polling'],
          autoConnect: true,
        });

        this.socket.on('agentEvent', (event: AgentEvent) => {
          this.events$.next(event);
        });

        this.socket.on('connect', () => {
          console.log('[Socket] Connected to AgentEngine');
        });

        this.socket.on('disconnect', () => {
          console.log('[Socket] Disconnected from AgentEngine');
        });

        this.socket.on('connect_error', (err) => {
          console.error('[Socket] Connection error:', err);
        });
      })
      .finally(() => {
        this.connectingPromise = null;
      });

    return this.connectingPromise;
  }

  joinSession(sessionId: string): void {
    this.connect()
      .then(() => {
        this.socket?.emit('joinSession', { sessionId });
      })
      .catch((err) => {
        console.error('[Socket] Failed to join session:', err);
      });
  }

  leaveSession(sessionId: string): void {
    this.socket?.emit('leaveSession', { sessionId });
  }

  getEvents(): Observable<AgentEvent> {
    return this.events$.asObservable();
  }

  getEventsForSession(sessionId: string): Observable<AgentEvent> {
    return new Observable<AgentEvent>((observer) => {
      const sub = this.events$.subscribe((event) => {
        if (event.sessionId === sessionId) {
          observer.next(event);
        }
      });
      return () => sub.unsubscribe();
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
    this.events$.complete();
  }
}

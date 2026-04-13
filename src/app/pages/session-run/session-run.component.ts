import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { SessionService } from '../../core/services/session.service';
import { AgentSocketService } from '../../core/services/agent-socket.service';
import { PromptSession } from '../../core/models/session.model';
import { AgentEvent } from '../../core/models/agent-event.model';
import { INSIGHT_CATEGORY_LABELS, INSIGHT_CATEGORY_ICONS, INSIGHT_CATEGORY_COLORS } from '../../core/models/insight.model';
import { MESSAGE_TYPE_ICONS } from '../../core/models/message.model';

interface LiveMessage {
  personaName: string;
  personaColor: string;
  content: string;
  type: string;
  iterationNumber: number;
  timestamp: Date;
  isNew?: boolean;
}

interface LiveInsight {
  content: string;
  category: string;
  score: number;
  iterationNumber: number;
}

@Component({
  selector: 'app-session-run',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  templateUrl: './session-run.component.html',
  styleUrls: ['./session-run.component.scss'],
})
export class SessionRunComponent implements OnInit, OnDestroy {
  session: PromptSession | null = null;
  loading = true;
  messages: LiveMessage[] = [];
  insights: LiveInsight[] = [];
  promptVersions: Array<{ iteration: number; prompt: string }> = [];
  currentActivity = '';
  activePersona = '';
  private subscription = new Subscription();

  categoryLabels = INSIGHT_CATEGORY_LABELS;
  categoryIcons = INSIGHT_CATEGORY_ICONS;
  categoryColors = INSIGHT_CATEGORY_COLORS;

  get progressPercent(): number {
    if (!this.session) return 0;
    if (this.session.status === 'completed') return 100;
    return (this.session.currentIteration / this.session.maxIterations) * 100;
  }

  get iterationNumbers(): number[] {
    const nums = new Set(this.messages.map((m) => m.iterationNumber));
    return Array.from(nums).sort((a, b) => a - b);
  }

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly sessionService: SessionService,
    private readonly socketService: AgentSocketService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.loadSession(id);
    this.setupSocket(id);
  }

  private loadSession(id: string): void {
    this.sessionService.getFullSession(id).subscribe({
      next: (session) => {
        this.session = session;
        this.loading = false;
        this.loadExistingData(session);

        if (session.status === 'completed') {
          this.currentActivity = 'Session completed!';
        }
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  private loadExistingData(session: PromptSession): void {
    this.promptVersions = session.promptVersions || [];

    if (session.iterations) {
      for (const iter of session.iterations) {
        const color = '#6366f1';
        if (iter.messages) {
          for (const msg of iter.messages) {
            this.messages.push({
              personaName: msg.persona?.name || 'Unknown',
              personaColor: msg.persona?.avatarColor || color,
              content: msg.content,
              type: msg.messageType,
              iterationNumber: iter.iterationNumber,
              timestamp: new Date(msg.createdAt),
            });
          }
        }
        if (iter.insights) {
          for (const insight of iter.insights) {
            this.insights.push({
              content: insight.content,
              category: insight.category,
              score: insight.relevanceScore,
              iterationNumber: iter.iterationNumber,
            });
          }
        }
      }
    }
  }

  private setupSocket(sessionId: string): void {
    this.socketService.connect();
    this.socketService.joinSession(sessionId);

    const sub = this.socketService
      .getEventsForSession(sessionId)
      .subscribe((event: AgentEvent) => this.handleEvent(event));

    this.subscription.add(sub);
  }

  private handleEvent(event: AgentEvent): void {
    switch (event.type) {
      case 'iteration_start':
        this.currentActivity = event.content || `Starting iteration ${event.iterationNumber}`;
        break;

      case 'persona_thinking':
        this.activePersona = event.personaName || '';
        this.currentActivity = `${event.personaName} is thinking...`;
        break;

      case 'persona_response':
        this.activePersona = '';
        if (event.personaName && event.content) {
          const persona = this.session?.personas.find((p) => p.name === event.personaName);
          const msg: LiveMessage = {
            personaName: event.personaName,
            personaColor: persona?.avatarColor || '#6366f1',
            content: event.content,
            type: event.data?.messageType || 'response',
            iterationNumber: event.iterationNumber || 1,
            timestamp: new Date(),
            isNew: true,
          };
          this.messages.push(msg);
          setTimeout(() => { msg.isNew = false; this.cdr.detectChanges(); }, 500);
          this.currentActivity = `${event.personaName} responded`;
        }
        break;

      case 'insight_extracted':
        if (event.content) {
          this.insights.unshift({
            content: event.content,
            category: event.data?.category || 'idea',
            score: event.data?.score || 0.5,
            iterationNumber: event.iterationNumber || 1,
          });
        }
        break;

      case 'iteration_complete':
        if (event.data?.refinedPrompt) {
          this.promptVersions.push({
            iteration: event.iterationNumber || 1,
            prompt: event.data.refinedPrompt,
          });
        }
        if (this.session) {
          this.session.currentIteration = event.iterationNumber || this.session.currentIteration;
        }
        this.currentActivity = `Iteration ${event.iterationNumber} completed`;
        break;

      case 'session_complete':
        if (this.session) {
          this.session.status = 'completed';
          this.session.finalPrompt = event.content || null;
        }
        this.currentActivity = 'Session completed!';
        this.activePersona = '';
        break;

      case 'error':
        if (this.session) {
          this.session.status = 'failed';
        }
        this.currentActivity = `Error: ${event.content}`;
        break;
    }

    this.cdr.detectChanges();
  }

  getMessagesForIteration(iterNum: number): LiveMessage[] {
    return this.messages.filter((m) => m.iterationNumber === iterNum);
  }

  getTypeIcon(type: string): string {
    return MESSAGE_TYPE_ICONS[type as any] || 'chat';
  }

  getCategoryLabel(cat: string): string {
    return INSIGHT_CATEGORY_LABELS[cat as any] || cat;
  }

  getCategoryIcon(cat: string): string {
    return INSIGHT_CATEGORY_ICONS[cat as any] || 'lightbulb';
  }

  getCategoryColor(cat: string): string {
    return INSIGHT_CATEGORY_COLORS[cat as any] || '#6366f1';
  }

  ngOnDestroy(): void {
    if (this.session) {
      this.socketService.leaveSession(this.session.id);
    }
    this.subscription.unsubscribe();
  }
}

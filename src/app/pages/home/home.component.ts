import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { SessionService } from '../../core/services/session.service';
import { PromptSession, SESSION_STATUS_LABELS } from '../../core/models/session.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  sessions: PromptSession[] = [];
  loading = true;
  rerunningSessionIds = new Set<string>();
  statusLabels = SESSION_STATUS_LABELS;

  get completedCount(): number {
    return this.sessions.filter((s) => s.status === 'completed').length;
  }

  get runningCount(): number {
    return this.sessions.filter((s) => s.status === 'running').length;
  }

  constructor(
    private readonly sessionService: SessionService,
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.loadSessions();
  }

  loadSessions(): void {
    this.sessionService.findAll().subscribe({
      next: (sessions) => {
        this.sessions = sessions;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  canRerun(session: PromptSession): boolean {
    return session.status !== 'running';
  }

  rerunSession(event: Event, session: PromptSession): void {
    event.preventDefault();
    event.stopPropagation();

    if (!this.canRerun(session) || this.rerunningSessionIds.has(session.id)) {
      return;
    }

    this.rerunningSessionIds.add(session.id);
    this.sessionService.start(session.id)
      .pipe(finalize(() => this.rerunningSessionIds.delete(session.id)))
      .subscribe({
        next: () => {
          session.status = 'running';
          session.currentIteration = 0;
          this.router.navigate(['/sessions', session.id, 'run']);
        },
        error: (error) => {
          const message = error?.error?.message || 'Unable to rerun session';
          this.snackBar.open(message, 'OK', { duration: 3000 });
        },
      });
  }
}

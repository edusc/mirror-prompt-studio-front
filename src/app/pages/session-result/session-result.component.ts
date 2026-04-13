import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { SessionService } from '../../core/services/session.service';
import { PromptSession } from '../../core/models/session.model';
import { Insight, INSIGHT_CATEGORY_LABELS, INSIGHT_CATEGORY_ICONS, INSIGHT_CATEGORY_COLORS } from '../../core/models/insight.model';

@Component({
  selector: 'app-session-result',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './session-result.component.html',
  styleUrls: ['./session-result.component.scss'],
})
export class SessionResultComponent implements OnInit {
  session: PromptSession | null = null;
  insights: Insight[] = [];
  loading = true;
  activeFilter = 'all';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly sessionService: SessionService,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.loadData(id);
  }

  private loadData(id: string): void {
    this.sessionService.getFullSession(id).subscribe({
      next: (session) => {
        this.session = session;
        this.loading = false;

        // Flatten insights from all iterations
        if (session.iterations) {
          for (const iter of session.iterations) {
            if (iter.insights) {
              this.insights.push(...iter.insights);
            }
          }
          // Sort by relevance
          this.insights.sort((a, b) => b.relevanceScore - a.relevanceScore);
        }
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  get uniqueCategories(): string[] {
    const cats = new Set(this.insights.map((i) => i.category));
    return Array.from(cats);
  }

  get filteredInsights(): Insight[] {
    if (this.activeFilter === 'all') return this.insights;
    return this.insights.filter((i) => i.category === this.activeFilter);
  }

  setFilter(cat: string): void {
    this.activeFilter = cat;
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

  getScoreColor(score: number): string {
    if (score >= 0.8) return '#10b981';
    if (score >= 0.6) return '#f59e0b';
    return '#6366f1';
  }

  copyPrompt(): void {
    if (this.session?.finalPrompt) {
      navigator.clipboard.writeText(this.session.finalPrompt).then(() => {
        this.snackBar.open('Prompt copied to clipboard!', 'OK', { duration: 2000 });
      });
    }
  }

  exportJson(): void {
    if (!this.session) return;
    this.sessionService.export(this.session.id).subscribe({
      next: (data) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mirror-prompt-${this.session!.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.snackBar.open('Exported successfully!', 'OK', { duration: 2000 });
      },
    });
  }

  exportText(): void {
    if (!this.session) return;
    const lines: string[] = [
      `# MirrorPrompt Studio Export`,
      `Session: ${this.session.title}`,
      `Date: ${new Date().toLocaleDateString()}`,
      ``,
      `## Initial Prompt`,
      this.session.initialPrompt,
      ``,
      `## Final Refined Prompt`,
      this.session.finalPrompt || '',
      ``,
      `## Key Insights (${this.insights.length})`,
      ...this.insights.slice(0, 20).map(
        (i) => `- [${INSIGHT_CATEGORY_LABELS[i.category as any]}] ${i.content}`,
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mirror-prompt-${this.session.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    this.snackBar.open('Exported as text!', 'OK', { duration: 2000 });
  }
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { PromptSession, CreateSessionDto } from '../models/session.model';
import { PromptIteration } from '../models/iteration.model';
import { Insight } from '../models/insight.model';

@Injectable({ providedIn: 'root' })
export class SessionService {
  constructor(private readonly api: ApiService) {}

  create(dto: CreateSessionDto): Observable<PromptSession> {
    return this.api.post<PromptSession>('/sessions', dto);
  }

  findAll(): Observable<PromptSession[]> {
    return this.api.get<PromptSession[]>('/sessions');
  }

  findOne(id: string): Observable<PromptSession> {
    return this.api.get<PromptSession>(`/sessions/${id}`);
  }

  getFullSession(id: string): Observable<PromptSession> {
    return this.api.get<PromptSession>(`/sessions/${id}/full`);
  }

  start(id: string): Observable<{ message: string }> {
    return this.api.post<{ message: string }>(`/sessions/${id}/start`, {});
  }

  export(id: string): Observable<any> {
    return this.api.get<any>(`/sessions/${id}/export`);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`/sessions/${id}`);
  }

  getIterations(sessionId: string): Observable<PromptIteration[]> {
    return this.api.get<PromptIteration[]>(`/sessions/${sessionId}/iterations`);
  }

  getInsights(sessionId: string): Observable<Insight[]> {
    return this.api.get<Insight[]>(`/sessions/${sessionId}/insights`);
  }

  getTopInsights(sessionId: string, limit = 10): Observable<Insight[]> {
    return this.api.get<Insight[]>(`/sessions/${sessionId}/insights/top`, {
      limit: limit.toString(),
    });
  }
}

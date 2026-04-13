import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Persona, CreatePersonaDto } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class PersonaService {
  constructor(private readonly api: ApiService) {}

  create(dto: CreatePersonaDto): Observable<Persona> {
    return this.api.post<Persona>('/personas', dto);
  }

  findAll(templatesOnly = false): Observable<Persona[]> {
    return this.api.get<Persona[]>('/personas', {
      templates: templatesOnly ? 'true' : 'false',
    });
  }

  findOne(id: string): Observable<Persona> {
    return this.api.get<Persona>(`/personas/${id}`);
  }

  update(id: string, dto: Partial<CreatePersonaDto>): Observable<Persona> {
    return this.api.put<Persona>(`/personas/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`/personas/${id}`);
  }

  seedDefaults(): Observable<Persona[]> {
    return this.api.get<Persona[]>('/personas/seed');
  }
}

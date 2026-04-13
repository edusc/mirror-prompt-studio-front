import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { SessionService } from '../../core/services/session.service';
import { PersonaService } from '../../core/services/persona.service';
import { Persona, PERSONA_ROLE_LABELS, FOCUS_AREA_LABELS } from '../../core/models/persona.model';

@Component({
  selector: 'app-session-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './session-create.component.html',
  styleUrls: ['./session-create.component.scss'],
})
export class SessionCreateComponent implements OnInit {
  form: FormGroup;
  personas: Persona[] = [];
  selectedPersonas: string[] = [];
  loadingPersonas = true;
  submitting = false;

  roleLabels = PERSONA_ROLE_LABELS;
  focusLabels = FOCUS_AREA_LABELS;

  constructor(
    private readonly fb: FormBuilder,
    private readonly sessionService: SessionService,
    private readonly personaService: PersonaService,
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      initialPrompt: ['', [Validators.required, Validators.minLength(10)]],
      mode: ['standard'],
      focusArea: ['technical'],
      criticalityLevel: ['medium'],
      maxIterations: [3],
    });
  }

  ngOnInit(): void {
    this.loadPersonas();
  }

  loadPersonas(): void {
    this.personaService.findAll().subscribe({
      next: (personas) => {
        this.personas = personas;
        this.loadingPersonas = false;
      },
      error: () => {
        this.loadingPersonas = false;
      },
    });
  }

  seedPersonas(): void {
    this.loadingPersonas = true;
    this.personaService.seedDefaults().subscribe({
      next: (personas) => {
        this.personas = personas;
        this.loadingPersonas = false;
        this.snackBar.open('Default personas loaded!', 'OK', { duration: 3000 });
      },
      error: () => {
        this.loadingPersonas = false;
      },
    });
  }

  isSelected(id: string): boolean {
    return this.selectedPersonas.includes(id);
  }

  togglePersona(persona: Persona): void {
    const idx = this.selectedPersonas.indexOf(persona.id);
    if (idx >= 0) {
      this.selectedPersonas.splice(idx, 1);
    } else if (this.selectedPersonas.length < 6) {
      this.selectedPersonas.push(persona.id);
    } else {
      this.snackBar.open('Maximum 6 personas per session', 'OK', { duration: 2000 });
    }
  }

  onSubmit(): void {
    if (this.form.invalid || this.selectedPersonas.length === 0) return;

    this.submitting = true;
    const dto = {
      ...this.form.value,
      personaIds: this.selectedPersonas,
    };

    this.sessionService.create(dto).subscribe({
      next: (session) => {
        this.sessionService.start(session.id).subscribe({
          next: () => {
            this.router.navigate(['/sessions', session.id, 'run']);
          },
          error: () => {
            this.router.navigate(['/sessions', session.id, 'run']);
          },
        });
      },
      error: (err) => {
        this.submitting = false;
        this.snackBar.open(
          err?.error?.message || 'Failed to create session',
          'OK',
          { duration: 4000 },
        );
      },
    });
  }
}

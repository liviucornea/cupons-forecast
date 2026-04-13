import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ApiService, ScriptRequest } from '../../services/api';

@Component({
  selector: 'app-run-script-page',
  standalone: true,
  imports: [
    CommonModule,
    JsonPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './run-script-page.html',
  styleUrl: './run-script-page.scss',
})
export class RunScriptPage {
  submittedValue: unknown = null;
  apiError: string | null = null;
  private fb: FormBuilder = inject(FormBuilder);
  private api: ApiService = inject(ApiService);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);

  form = this.fb.group({
    parameter1: [''],
    parameter2: [''],
    parameter3: [''],
    parameter4: [''],
    parameter5: [''],
    parameter6: [''],
    parameter7: [''],
    parameter8: [''],
    parameter9: ['']
  });

  constructor() {}

onSubmit(): void {
  const {
    parameter1,
    parameter2,
    parameter3,
    parameter4,
    parameter5,
    parameter6,
    parameter7,
    parameter8,
    parameter9
  } = this.form.value;
  const payload: ScriptRequest = {
    parameter1: parameter1 ?? undefined,
    parameter2: parameter2 ?? undefined,
    parameter3: parameter3 ?? undefined,
    parameter4: parameter4 ?? undefined,
    parameter5: parameter5 ?? undefined,
    parameter6: parameter6 ?? undefined,
    parameter7: parameter7 ?? undefined,
    parameter8: parameter8 ?? undefined,
    parameter9: parameter9 ?? undefined,
  };

  console.log('Sending payload:', payload);

  this.api.runScript(payload).subscribe({
    next: (res) => {
      console.log('Response:', res);
      this.submittedValue = res;
      this.apiError = null;
      this.cd.markForCheck();
    },
    error: (err) => {
      console.error('Error:', err);
      this.submittedValue = null;
      this.apiError = err?.error?.message ?? err?.message ?? 'An unexpected error occurred while running the script.';
      this.cd.markForCheck();
    }
  });
}
}
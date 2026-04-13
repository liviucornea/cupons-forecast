import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ApiService} from '../../services/api';
import { ScriptRequest } from '../../services/api.models';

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
  submittedPayload: ScriptRequest | null = null;
  apiError: string | null = null;
  private fb: FormBuilder = inject(FormBuilder);
  private api: ApiService = inject(ApiService);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);

  form = this.fb.group({
    new_coupon_code: [''],
    new_coupon_descr_placeholder: [''],
    new_coupon_start_date: [''],
    new_coupon_end_date: [''],
    new_coupon_threshold: [''],
    new_coupon_discount: [''],
    new_coupon_pref_only: [''],
    new_coupon_trend_factor: [''],
    new_coupon_trend_notes: [''],
    model_coupon_code: [''],
    model_start_date: [''],
    model_end_date: [''],
    model_threshold: [''],
    model_cap: [''],
    model_coupon_pref_only: [''],
    model_coupon_email_only: ['']
  });

  constructor() {}

onSubmit(): void {
  const payload: ScriptRequest = this.form.value as ScriptRequest;
  this.submittedPayload = payload;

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
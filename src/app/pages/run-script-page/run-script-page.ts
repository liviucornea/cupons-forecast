import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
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
    MatDatepickerModule,
    MatNativeDateModule,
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
    new_coupon_descr_placeholder: ['', Validators.required],
    new_coupon_start_date: ['', Validators.required],
    new_coupon_end_date: ['', Validators.required],
    new_coupon_threshold: ['', Validators.required],
    new_coupon_discount: ['', Validators.required],
    new_coupon_pref_only: ['', Validators.required],
    new_coupon_trend_factor: ['', Validators.required],
    new_coupon_trend_notes: ['', Validators.required],
    model_coupon_code: ['', Validators.required],
    model_start_date: ['', Validators.required],
    model_end_date: ['', Validators.required],
    model_threshold: ['', Validators.required],
    model_cap: ['', Validators.required],
    model_coupon_pref_only: ['', Validators.required],
    model_coupon_email_only: ['', Validators.required]
  });

  constructor() {}

  errorMessage(control: AbstractControl | null): string {
    if (!control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Required';
    }

    return '';
  }

  private toDateString(value: unknown): string | undefined {
    if (!value) {
      return undefined;
    }

    if (value instanceof Date && !isNaN(value.getTime())) {
      return value.toISOString().split('T')[0];
    }

    if (typeof value === 'string') {
      return value;
    }

    return undefined;
  }

onSubmit(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  const rawValue = this.form.value;
  const payload: ScriptRequest = {
    ...rawValue,
    new_coupon_start_date: this.toDateString(rawValue.new_coupon_start_date),
    new_coupon_end_date: this.toDateString(rawValue.new_coupon_end_date),
    model_start_date: this.toDateString(rawValue.model_start_date),
    model_end_date: this.toDateString(rawValue.model_end_date)
  } as ScriptRequest;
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
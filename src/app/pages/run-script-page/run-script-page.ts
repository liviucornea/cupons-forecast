import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { finalize } from 'rxjs/operators';
import { ApiService } from '../../services/api';
import { ScriptRequest } from '../../services/api.models';
import { SpinnerService } from '../../components/spinner/spinner.service';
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
    MatSlideToggleModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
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
  private spinner: SpinnerService = inject(SpinnerService);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);

  form = this.fb.group(
    {
      new_coupon_code: [''],
      new_coupon_descr_placeholder: ['', Validators.required],
      new_coupon_start_date: ['', Validators.required],
      new_coupon_end_date: ['', Validators.required],
      new_coupon_threshold: ['', Validators.required],
      new_coupon_discount: ['', Validators.required],
      new_coupon_pref_only: [false],
      new_coupon_trend_factor: ['', Validators.required],
      new_coupon_trend_notes: ['', Validators.required],
      model_coupon_code: ['', Validators.required],
      model_start_date: ['', Validators.required],
      model_end_date: ['', Validators.required],
      model_threshold: ['', Validators.required],
      model_cap: ['', Validators.required],
      model_coupon_pref_only: [false],
      model_coupon_email_only: [false],
    },
    {
      validators: this.dateRangeValidator.bind(this),
    },
  );

  constructor() {}

  errorMessage(control: AbstractControl | null): string {
    if (!control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Required';
    }

    if (control.hasError('dateRange')) {
      return control.getError('dateRange') as string;
    }

    return '';
  }

  private parseDate(value: unknown): Date | undefined {
    if (!value) {
      return undefined;
    }

    const date = value instanceof Date ? value : new Date(value as string);
    return isNaN(date.getTime()) ? undefined : date;
  }

  private setRangeError(
    control: AbstractControl | null,
    errorKey: string,
    message: string | null,
  ): void {
    if (!control) {
      return;
    }

    const errors = control.errors || {};

    if (message) {
      if (errors[errorKey] !== message) {
        control.setErrors({ ...errors, [errorKey]: message });
      }
      return;
    }

    if (!errors[errorKey]) {
      return;
    }

    const { [errorKey]: removed, ...remaining } = errors;
    control.setErrors(Object.keys(remaining).length ? remaining : null);
  }

  private dateRangeValidator(group: AbstractControl): { [key: string]: string } | null {
    const newStart = group.get('new_coupon_start_date');
    const newEnd = group.get('new_coupon_end_date');
    const modelStart = group.get('model_start_date');
    const modelEnd = group.get('model_end_date');

    const newStartDate = this.parseDate(newStart?.value);
    const newEndDate = this.parseDate(newEnd?.value);
    const modelStartDate = this.parseDate(modelStart?.value);
    const modelEndDate = this.parseDate(modelEnd?.value);

    const errors: { [key: string]: string } = {};

    if (newStartDate && newEndDate && newStartDate.getTime() > newEndDate.getTime()) {
      this.setRangeError(
        newStart,
        'dateRange',
        'New coupon start date must be on or before end date.',
      );
      this.setRangeError(
        newEnd,
        'dateRange',
        'New coupon end date must be on or after start date.',
      );
      errors['newCouponRange'] =
        'New coupon dates must satisfy new_coupon_start_date <= new_coupon_end_date.';
    } else {
      this.setRangeError(newStart, 'dateRange', null);
      this.setRangeError(newEnd, 'dateRange', null);
    }

    if (modelStartDate && modelEndDate && modelStartDate.getTime() > modelEndDate.getTime()) {
      this.setRangeError(
        modelStart,
        'dateRange',
        'Model start date must be on or before end date.',
      );
      this.setRangeError(modelEnd, 'dateRange', 'Model end date must be on or after start date.');
      errors['modelRange'] = 'Model dates must satisfy model_start_date <= model_end_date.';
    } else {
      this.setRangeError(modelStart, 'dateRange', null);
      this.setRangeError(modelEnd, 'dateRange', null);
    }

    return Object.keys(errors).length ? errors : null;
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

  formErrorMessage(): string {
    if (this.form.hasError('newCouponRange')) {
      return this.form.getError('newCouponRange');
    }

    if (this.form.hasError('modelRange')) {
      return this.form.getError('modelRange');
    }

    return '';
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
      model_end_date: this.toDateString(rawValue.model_end_date),
    } as ScriptRequest;
    this.submittedPayload = payload;

    const spinnerReason = 'Running script';
    this.spinner.dispatch({ type: 'START', reason: spinnerReason });

    console.log('Sending payload:', payload);

    this.api
      .runScript(payload)
      .pipe(finalize(() => this.spinner.dispatch({ type: 'STOP', reason: spinnerReason })))
      .subscribe({
        next: (res) => {
          console.log('Response:', res);
          this.submittedValue = res;
          this.apiError = null;
          this.cd.markForCheck();
        },
        error: (err) => {
          console.error('Error:', err);
          this.submittedValue = null;
          this.apiError =
            'Api Error: ' +
            (err?.error?.message ??
              err?.message ??
              'An unexpected error occurred while running the script.');
          this.cd.markForCheck();
        },
      });
  }
}

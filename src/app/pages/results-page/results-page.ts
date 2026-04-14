import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { Subscription } from 'rxjs';
import { ApiService } from '../../services/api';
import { TABLE_COLUMNS } from './forecast-models';
import { SpinnerService } from '../../components/spinner/spinner.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-results-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatCheckboxModule,
    MatTableModule,
  ],
  templateUrl: './results-page.html',
  styleUrl: './results-page.scss',
})
export class ResultsPage implements OnInit, OnDestroy {
  readonly displayedColumns = TABLE_COLUMNS;
  dataSource: Array<Record<string, any>> = [];
  searchExecuted = false;
  apiError: string | null = null;
  updateError: string | null = null;
  updateSuccess: string | null = null;
  saveInProgress = false;
  private fb: FormBuilder = inject(FormBuilder);
  private api: ApiService = inject(ApiService);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);
  private spinner = inject(SpinnerService);
  private subscriptions = new Subscription();

  form = this.fb.group({
    cuponDate: ['', Validators.required],
  });

  constructor() {}

  ngOnInit(): void {
    const cuponDateControl = this.form.get('cuponDate');
    if (cuponDateControl) {
      this.subscriptions.add(
        cuponDateControl.valueChanges.subscribe(() => {
          if (this.dataSource.length > 0 || this.searchExecuted) {
            this.dataSource = [];
            this.searchExecuted = false;
            this.apiError = null;
            this.updateError = null;
            this.updateSuccess = null;
            this.cd.markForCheck();
          }
        }),
      );
    }
  }

  errorMessage(control: AbstractControl | null): string {
    if (!control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Required';
    }

    if (control.hasError('invalidDate')) {
      return control.getError('invalidDate') as string;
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

  private toDateString(value: unknown): string | undefined {
    const date = this.parseDate(value);
    return date ? date.toISOString().split('T')[0] : undefined;
  }

  private toBoolean(value: unknown): boolean {
    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      return value.trim().toLowerCase() === 'true';
    }

    if (typeof value === 'number') {
      return value === 1;
    }

    return false;
  }

  private prepareEditableRows(rows: Array<Record<string, any>>): Array<Record<string, any>> {
    return rows.map((row) => ({
      ...row,
      new_coupon_approved: this.toBoolean(row['new_coupon_approved']),
    }));
  }

  isApproved(row: Record<string, any>): boolean {
    return this.toBoolean(row['new_coupon_approved']);
  }

  setApproved(row: Record<string, any>, approved: boolean): void {
    row['new_coupon_approved'] = approved;
  }

  onSaveSelections(): void {
    this.updateError = null;
    this.updateSuccess = null;
    this.saveInProgress = true;

    const updates = this.dataSource.map((row) => ({
      new_coupon_code: String(row['new_coupon_code'] ?? ''),
      fcst_version: String(row['fcst_version'] ?? ''),
      new_coupon_approved: this.toBoolean(row['new_coupon_approved']),
    }));

    if (updates.length === 0) {
      this.saveInProgress = false;
      this.updateError = 'No rows available to save.';
      return;
    }

    const spinnerReason = 'Save selection';
    this.spinner.dispatch({ type: 'START', reason: spinnerReason });

    this.api
      .updateCupon(updates)
      .pipe(
        finalize(() => {
          this.saveInProgress = false;
          this.spinner.dispatch({ type: 'STOP', reason: spinnerReason });
        }),
      )
      .subscribe({
        next: (res) => {
          const responseObj = res as Record<string, unknown>;

          if (responseObj && 'success' in responseObj) {
            const isSuccess = responseObj['success'] as boolean;
            const message =
              typeof responseObj['message'] === 'string' ? responseObj['message'] : '';
            if (!isSuccess) {
              this.updateError = message || 'Unable to save coupon selections.';
            } else {
              this.updateSuccess = message || 'Coupon selections saved successfully.';
            }
            this.cd.markForCheck();
            this.scrollToTop();
            return;
          }

          this.updateSuccess = 'Coupon selections saved successfully.';
          this.cd.markForCheck();
        },
        error: (err) => {
          this.updateError =
            err?.error?.message ??
            err?.message ??
            'An unexpected error occurred while saving coupon selections.';
          this.cd.markForCheck();
          this.scrollToTop();
        },
      });
  }

  formatHeader(column: string): string {
    return column
      .split('_')
      .filter((segment) => segment.length > 0)
      .map((segment) => {
        const normalized = segment.toLowerCase();
        return normalized.charAt(0).toUpperCase() + normalized.slice(1);
      })
      .join(' ');
  }

  formatCell(row: Record<string, any>, column: string): string {
    if (column === 'run_time' && row[column]) {
      const value = String(row[column]);
      const match = value.match(/^(.+?)(?:\.\d+)?\s*UTC$/);
      if (match) {
        return `${match[1]} UTC`;
      }
      return value.replace(/\.\d+(?=\s*UTC$)/, '');
    }
    return row[column] ?? '';
  }

  private normalizeResponse(value: unknown): Array<Record<string, any>> {
    if (!Array.isArray(value)) {
      return [];
    }

    if (value.length === 0) {
      return [];
    }

    if (value.every((item) => Array.isArray(item))) {
      return value.map((row) => {
        const record: Record<string, any> = {};
        (row as Array<unknown>).forEach((cell, index) => {
          record[TABLE_COLUMNS[index]] = cell;
        });
        return record;
      });
    }

    if (value.every((item) => item && typeof item === 'object' && !Array.isArray(item))) {
      return value as Array<Record<string, any>>;
    }

    return [];
  }

  private extractFetchData(response: unknown): unknown {
    if (!response || typeof response !== 'object' || Array.isArray(response)) {
      return response;
    }

    const responseObj = response as Record<string, unknown>;
    if ('data' in responseObj) {
      return responseObj['data'];
    }

    return response;
  }

  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onSearch(): void {
    this.apiError = null;
    this.updateError = null;
    this.updateSuccess = null;
    this.dataSource = [];
    this.searchExecuted = false;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dateValue = this.form.get('cuponDate')?.value;
    const cuponDate = this.toDateString(dateValue);

    if (!cuponDate) {
      this.form.get('cuponDate')?.setErrors({ invalidDate: 'Enter a valid date' });
      return;
    }
    const spinnerReason = 'Fetching coupon info';
    this.spinner.dispatch({ type: 'START', reason: spinnerReason });
    this.api
      .getCuponInfo(cuponDate)
      .pipe(finalize(() => this.spinner.dispatch({ type: 'STOP', reason: spinnerReason })))
      .subscribe({
        next: (res) => {
          this.searchExecuted = true;
          const responseObj = res as Record<string, unknown>;

          if (responseObj && 'success' in responseObj && 'data' in responseObj) {
            const isSuccess = responseObj['success'] as boolean;
            const message =
              typeof responseObj['message'] === 'string' ? responseObj['message'] : '';

            if (!isSuccess) {
              this.dataSource = [];
              this.apiError = message || 'Unable to retrieve coupon info.';
              this.cd.markForCheck();
              return;
            }

            this.dataSource = this.prepareEditableRows(this.normalizeResponse(responseObj['data']));
            this.apiError = null;
            this.updateError = null;
            this.updateSuccess = null;
            this.cd.markForCheck();
            return;
          }
          // revise this code path after confirming the actual response structure from the backend
          this.dataSource = this.prepareEditableRows(this.normalizeResponse(res));
          this.apiError = null;
          this.updateError = null;
          this.updateSuccess = null;
          this.cd.markForCheck();
        },
        error: (err) => {
          this.searchExecuted = true;
          this.dataSource = [];
          this.apiError =
            err?.error?.message ??
            err?.message ??
            'An unexpected error occurred while searching coupon info.';
          this.cd.markForCheck();
          this.scrollToTop();
        },
      });
  }
}

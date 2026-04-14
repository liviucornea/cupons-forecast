import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../services/api';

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
    MatButtonModule
  ],
  templateUrl: './results-page.html',
  styleUrl: './results-page.scss',
})
export class ResultsPage {
 
  searchResult: unknown = null;
  apiError: string | null = null;
  private fb: FormBuilder = inject(FormBuilder);
  private api: ApiService = inject(ApiService);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);

  form = this.fb.group({
    cuponDate: ['', Validators.required]
  });


  constructor() {}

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

  onSearch(): void {
    this.apiError = null;
    this.searchResult = null;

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

    this.api.getCuponInfo(cuponDate).subscribe({
      next: (res) => {
        this.searchResult = res;
        this.apiError = null;
        this.cd.markForCheck();
      },
      error: (err) => {
        this.searchResult = null;
        this.apiError = err?.error?.message ?? err?.message ?? 'An unexpected error occurred while searching coupon info.';
        this.cd.markForCheck();
      }
    });
  }
}

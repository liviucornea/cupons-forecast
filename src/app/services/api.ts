import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ScriptRequest } from './api.models';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(private http: HttpClient) {}

  runScript(payload: ScriptRequest): Observable<any> {
    return this.http.post('/api/reports/coupons-forecast', payload);
  }

  getCuponInfo(cuponDate: string): Observable<any> {
    return this.http.get('/api/reports/cupon-info', {
      params: {
        cuponDate,
      },
    });
  }

  updateCupon(
    updates: Array<{ new_coupon_code: string; fcst_version: string; new_coupon_approved: boolean }>,
  ): Observable<any> {
    return this.http.post('/api/reports/update-cupon', updates);
  }
}

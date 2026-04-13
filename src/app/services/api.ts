import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ScriptRequest {
  parameter1?: string;
  parameter2?: string;
  parameter3?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  runScript(payload: ScriptRequest): Observable<any> {
    return this.http.post('/api/reports/coupons-forecast', payload);
  }
}
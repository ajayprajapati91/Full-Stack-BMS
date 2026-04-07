import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BloodRequestRow {
  bloodRequestId: number;
  bloodGroup: string;
  quantity: number;
  status: string;
  requestDate: string;
  hospitalId: number;
}

export interface BloodStockPayload {
  bloodGroup: string;
  units: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly baseUrl = 'http://localhost:8080/admin';

  constructor(private readonly http: HttpClient) {}

  approveDonor(donorId: number): Observable<string> {
    return this.http.get(`${this.baseUrl}/donor/approve/${donorId}`, {
      responseType: 'text',
    });
  }

  addBloodStock(dto: BloodStockPayload): Observable<string> {
    return this.http.post(`${this.baseUrl}/blood-stock/add`, dto, {
      headers: { 'Content-Type': 'application/json' },
      responseType: 'text',
    });
  }

  getBloodRequests(): Observable<BloodRequestRow[]> {
    return this.http.get<BloodRequestRow[]>(`${this.baseUrl}/getBloodRequests`);
  }

  approveBloodRequest(requestId: number): Observable<string> {
    return this.http.get(`${this.baseUrl}/approve-bloodRequest/${requestId}`, {
      responseType: 'text',
    });
  }
}

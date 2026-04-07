import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export const DONOR_BLOOD_GROUPS = [
  'A_POSITIVE',
  'A_NEGATIVE',
  'B_POSITIVE',
  'B_NEGATIVE',
  'AB_POSITIVE',
  'AB_NEGATIVE',
  'O_POSITIVE',
  'O_NEGATIVE',
] as const;

export type DonorBloodGroup = (typeof DONOR_BLOOD_GROUPS)[number];

export interface DonorRegisterPayload {
  bloodGroup: DonorBloodGroup | string;
  name: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  city: string;
  userId: number;
}

export interface DonorProfileDto {
  donorId: number;
  name: string;
  bloodGroup: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  city: string;
  lastDonationDate: string | null;
  userId: number;
  donationId?: number[] | null;
  status?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class DonorApiService {
  private readonly baseUrl = 'http://localhost:8080/donor';

  constructor(private readonly http: HttpClient) {}

  register(dto: DonorRegisterPayload): Observable<string> {
    return this.http.post(`${this.baseUrl}/register`, dto, {
      headers: { 'Content-Type': 'application/json' },
      responseType: 'text',
    });
  }

   
  getMyProfile(donorId: number): Observable<DonorProfileDto> {
    return this.http.get<DonorProfileDto>(`${this.baseUrl}/profile/${donorId}`);
  }

  // getProfileByDonorId(donorId: number): Observable<DonorProfileDto> {
  //   return this.http.get<DonorProfileDto>(`${this.baseUrl}/profile/${donorId}`);
  // }
}

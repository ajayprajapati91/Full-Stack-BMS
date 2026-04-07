import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NavigationEnd, Router } from '@angular/router';
import { filter, merge, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DonorApiService, DonorProfileDto } from '../../services/donor-api.service';

@Component({
  selector: 'app-donor-profile',
  standalone: false,
  templateUrl: './donor-profile.html',
  styleUrls: ['./donor.css'],
})
export class DonorProfileComponent {
  private readonly donorApi = inject(DonorApiService);
  private readonly router = inject(Router);

  profile: DonorProfileDto | null = null;
  loadError = '';
  loading = true;

  constructor() {
    // merge(
    //   of(null),
    //   this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
    // )
    //   .pipe(
    //     filter(() => this.router.url.endsWith('/donor/profile')),
    //     takeUntilDestroyed()
    //   )
    //   .subscribe(() => this.load());
  }


  // load(): void {
  //   this.loading = true;
  //   this.loadError = '';
  //   this.profile = null;
  //   const donorId = Number(this.myLocalStorage.getItem('donorId')); // ✅ get id

  // if (!donorId) {
  //   this.loadError = 'Donor ID not found. Please login again.';
  //   this.loading = false;
  //   return;
  // }
  //   this.donorApi.getMyProfile().subscribe({
  //     next: (p) => {
  //       if (!p || typeof p !== 'object' || p.donorId == null) {
  //         this.loading = false;
  //         this.loadError =
  //           'Unexpected response from server. Check that GET /donor/me exists on the backend and restart Spring.';
  //         return;
  //       }
  //       this.profile = p as DonorProfileDto;
  //       this.loading = false;
  //     },
  //     error: (err: unknown) => {
  //       this.loading = false;
  //       this.profile = null;
  //       if (err instanceof HttpErrorResponse) {
  //         if (err.status === 0) {
  //           this.loadError =
  //             'Cannot reach the API. Start the Spring backend (port 8080) and try again.';
  //           return;
  //         }
  //         if (err.status === 401 || err.status === 403) {
  //           this.loadError =
  //             'Not authorized. Log in as a donor — your session may have expired.';
  //           return;
  //         }
  //         if (typeof err.error === 'string' && err.error.length) {
  //           this.loadError = err.error;
  //           return;
  //         }
  //         if (err.error && typeof err.error === 'object' && 'message' in err.error) {
  //           this.loadError = String((err.error as { message: unknown }).message);
  //           return;
  //         }
  //         this.loadError =
  //           err.status === 404
  //             ? 'No donor profile yet. Complete donor registration first.'
  //             : `Could not load profile (HTTP ${err.status}).`;
  //       } else {
  //         this.loadError = 'Could not load profile.';
  //       }
  //     },
  //   });
  // }

  formatBloodGroup(g: string | null | undefined): string {
    if (g == null || g === '') return '—';
    return String(g).replace(/_/g, ' ');
  }

  formatLastDonation(v: unknown): string {
    if (v == null || v === '') return '—';
    if (typeof v === 'string') return v;
    if (Array.isArray(v) && v.length >= 3) {
      const [y, m, d] = v as number[];
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return String(v);
  }

  donationCount(p: DonorProfileDto): number {
    const d = p.donationId;
    return Array.isArray(d) ? d.length : 0;
  }
}

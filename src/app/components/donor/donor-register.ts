import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  DONOR_BLOOD_GROUPS,
  DonorApiService,
} from '../../services/donor-api.service';
import { StorageServices } from '../../services/storage.services';

@Component({
  selector: 'app-donor-register',
  standalone: false,
  templateUrl: './donor-register.html',
  styleUrls: ['./donor.css'],
})
export class DonorRegisterComponent implements OnInit {
  private readonly donorApi = inject(DonorApiService);
  private readonly storage = inject(StorageServices);
  private readonly router = inject(Router);

  readonly bloodGroups = [...DONOR_BLOOD_GROUPS];
  readonly cityOptions = [
    'Delhi',
    'Mumbai',
    'Bengaluru',
    'Pune',
    'Hyderabad',
    'Chennai',
    'Kolkata',
  ];

  errorMessage = '';
  submitting = false;
  userIdDisplay: number | null = null;

  form = new FormGroup({
    bloodGroup: new FormControl<string>(this.bloodGroups[0], {
      nonNullable: true,
      validators: [Validators.required],
    }),
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    age: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(18),
    ]),
    gender: new FormControl<'Male' | 'Female' | 'Other'>('Male', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    weight: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(40),
    ]),
    height: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    city: new FormControl(this.cityOptions[0], {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  ngOnInit(): void {
    this.userIdDisplay = this.storage.getUserId();
  }

  formatBloodGroup(g: string): string {
    return g.replace(/_/g, ' ');
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const userId = this.storage.getUserId();
    if (userId == null) {
      this.errorMessage =
        'Your user ID is missing. Please log out and log in again so we can link your donor profile.';
      return;
    }

    const v = this.form.getRawValue();
    this.submitting = true;
    this.donorApi
      .register({
        bloodGroup: v.bloodGroup,
        name: (v.name ?? '').trim(),
        age: v.age as number,
        gender: v.gender,
        weight: v.weight as number,
        height: v.height as number,
        city: v.city,
        userId,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          alert('Donor registration saved');
          this.router.navigate(['/donor/profile']);
        },
        error: (err: unknown) => {
          this.submitting = false;
          if (err instanceof HttpErrorResponse) {
            if (err.status === 403) {
              this.errorMessage =
                'Not authorized. Make sure you are logged in as a donor and try again.';
            } else {
              const body = err.error;
              if (typeof body === 'string' && body.length) {
                this.errorMessage = body;
              } else if (body && typeof body === 'object' && 'message' in body) {
                this.errorMessage = String((body as { message: unknown }).message);
              } else {
                this.errorMessage = err.message || 'Registration failed.';
              }
            }
          } else {
            this.errorMessage = 'Registration failed.';
          }
        },
      });
  }
}

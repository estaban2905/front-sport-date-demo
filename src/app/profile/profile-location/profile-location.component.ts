import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, take } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatSliderModule } from '@angular/material/slider';

import { ProfileActions, UserProfile } from '../store/profile.actions';
import { selectProfile, selectProfileSaving, selectProfileError } from '../store/profile.selectors';
import { GeolocationService } from '../../shared/geolocation.service';

@Component({
  selector: 'app-profile-location',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatSnackBarModule,
    MatSliderModule,
  ],
  templateUrl: './profile-location.component.html',
  styleUrl: './profile-location.component.scss',
})
export class ProfileLocationComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);
  private snack  = inject(MatSnackBar);
  private geo    = inject(GeolocationService);
  private cdr    = inject(ChangeDetectorRef);

  saving$: Observable<boolean>       = this.store.select(selectProfileSaving);
  error$:  Observable<string | null> = this.store.select(selectProfileError);

  private currentProfile: UserProfile | null = null;

  geoLoading = false;
  geoError: string | null = null;

  form: FormGroup = this.fb.group({
    city:         ['', [Validators.required, Validators.minLength(2)]],
    searchRadius: [10, [Validators.required, Validators.min(1), Validators.max(100)]],
    lat:          [null as number | null],
    lng:          [null as number | null],
  });

  ngOnInit(): void {
    this.store.select(selectProfile)
      .pipe(filter((p): p is UserProfile => !!p), take(1))
      .subscribe((p) => {
        this.currentProfile = p;
        this.form.patchValue({
          city: p.city ?? '',
          searchRadius: p.searchRadius ?? 10,
          lat: p.lat,
          lng: p.lng,
        });
        this.cdr.markForCheck();
      });

    this.error$.pipe(filter((e): e is string => !!e)).subscribe((msg) => {
      this.snack.open(msg, 'Cerrar', { duration: 4000, panelClass: 'snack-error' });
    });
  }

  detectLocation(): void {
    this.geoLoading = true;
    this.geoError = null;
    this.cdr.markForCheck();
    this.geo.getCurrentLocation().subscribe({
      next: ({ lat, lng, city }) => {
        this.form.patchValue({ lat, lng, city });
        this.geoLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: Error) => {
        this.geoError = err.message;
        this.geoLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid || !this.currentProfile) {
      this.form.markAllAsTouched();
      return;
    }
    const { city, searchRadius, lat, lng } = this.form.getRawValue();
    const p = this.currentProfile;
    this.store.dispatch(
      ProfileActions.updateProfile({
        data: {
          fullName: p.fullName,
          bio: p.bio ?? '',
          birthdate: p.birthdate?.slice(0, 10) ?? '',
          avatarUrl: p.avatarUrl,
          city,
          searchRadius,
          lat,
          lng,
        },
      }),
    );
    this.saving$.pipe(filter((s) => !s), take(1)).subscribe(() => {
      this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
        if (!err) {
          this.snack.open('Ubicación guardada', '', { duration: 2000 });
          this.router.navigate(['/profile']);
        }
      });
    });
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }

  formatRadius(value: number): string {
    return `${value} km`;
  }
}

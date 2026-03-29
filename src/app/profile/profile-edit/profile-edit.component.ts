import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AsyncPipe } from '@angular/common';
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

import { ProfileActions, UserProfile } from '../store/profile.actions';
import {
  selectProfile,
  selectProfileSaving,
  selectProfileError,
} from '../store/profile.selectors';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatSnackBarModule,
  ],
  templateUrl: './profile-edit.component.html',
  styleUrl: './profile-edit.component.scss',
})
export class ProfileEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  saving$: Observable<boolean> = this.store.select(selectProfileSaving);
  error$: Observable<string | null> = this.store.select(selectProfileError);

  private currentProfile: UserProfile | null = null;

  form: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    bio: ['', Validators.maxLength(300)],
    birthdate: ['', Validators.required],
    avatarUrl: [''],
  });

  ngOnInit(): void {
    this.store
      .select(selectProfile)
      .pipe(
        filter((p): p is UserProfile => !!p),
        take(1),
      )
      .subscribe((profile) => {
        this.currentProfile = profile;
        this.form.patchValue({
          fullName: profile.fullName,
          bio: profile.bio ?? '',
          birthdate: profile.birthdate?.slice(0, 10) ?? '',
          avatarUrl: profile.avatarUrl ?? '',
        });
      });

    this.error$.pipe(filter((e): e is string => !!e)).subscribe((msg) => {
      this.snackBar.open(msg, 'Cerrar', { duration: 4000, panelClass: 'snack-error' });
    });
  }

  onSubmit(): void {
    if (this.form.invalid || !this.currentProfile) {
      this.form.markAllAsTouched();
      return;
    }

    const { fullName, bio, birthdate, avatarUrl } = this.form.getRawValue();
    const p = this.currentProfile;

    this.store.dispatch(
      ProfileActions.updateProfile({
        data: {
          fullName,
          bio: bio ?? '',
          birthdate,
          avatarUrl: avatarUrl || null,
          city: p.city,
          searchRadius: p.searchRadius,
          lat: p.lat,
          lng: p.lng,
        },
      }),
    );

    this.saving$
      .pipe(filter((saving) => !saving), take(1))
      .subscribe(() => {
        this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
          if (!err) this.router.navigate(['/profile']);
        });
      });
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }

  clearAvatar(): void {
    this.form.patchValue({ avatarUrl: '' });
  }
}

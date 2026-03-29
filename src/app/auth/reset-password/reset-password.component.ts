import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthActions } from '../store/auth.actions';
import { selectAuthError, selectAuthLoading } from '../store/auth.selectors';
import { passwordMatchValidator } from '../validators/password-match.validator';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AsyncPipe,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
})
export class ResetPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  loading$: Observable<boolean> = this.store.select(selectAuthLoading);
  error$: Observable<string | null> = this.store.select(selectAuthError);

  hidePassword = true;
  hideConfirm = true;
  token = '';

  form = this.fb.group(
    {
      newPassword: ['', [Validators.required, Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator },
  );

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  get passwordCtrl() { return this.form.controls.newPassword; }
  get confirmCtrl()  { return this.form.controls.confirmPassword; }

  get passwordStrength(): number {
    const v = this.passwordCtrl.value ?? '';
    let score = 0;
    if (v.length >= 8)          score += 25;
    if (/[A-Z]/.test(v))        score += 25;
    if (/[0-9]/.test(v))        score += 25;
    if (/[^A-Za-z0-9]/.test(v)) score += 25;
    return score;
  }

  get strengthLabel(): string {
    const s = this.passwordStrength;
    if (s <= 25)  return 'Muy débil';
    if (s <= 50)  return 'Débil';
    if (s <= 75)  return 'Aceptable';
    return 'Segura';
  }

  get strengthColor(): string {
    const s = this.passwordStrength;
    if (s <= 25)  return 'warn';
    if (s <= 50)  return 'warn';
    if (s <= 75)  return 'accent';
    return 'primary';
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.token) return;
    const { newPassword } = this.form.getRawValue();
    this.store.dispatch(AuthActions.resetPassword({ token: this.token, newPassword: newPassword! }));
  }
}

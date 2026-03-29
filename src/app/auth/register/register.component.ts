import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { AuthActions } from '../store/auth.actions';
import { selectAuthError, selectAuthLoading } from '../store/auth.selectors';
import { passwordMatchValidator } from '../validators/password-match.validator';

@Component({
  selector: 'app-register',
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
    MatProgressBarModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private subs = new Subscription();

  loading$: Observable<boolean> = this.store.select(selectAuthLoading);
  error$: Observable<string | null> = this.store.select(selectAuthError);

  hidePassword = true;
  hideConfirm = true;
  passwordStrength = 0; // 0-100

  form = this.fb.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator },
  );

  get fullNameCtrl() { return this.form.controls.fullName; }
  get emailCtrl() { return this.form.controls.email; }
  get passwordCtrl() { return this.form.controls.password; }
  get confirmCtrl() { return this.form.controls.confirmPassword; }
  get passwordMismatch() {
    return this.form.hasError('passwordMismatch') && this.confirmCtrl.touched;
  }

  get hasUppercase(): boolean { return /[A-Z]/.test(this.passwordCtrl.value ?? ''); }
  get hasNumber(): boolean { return /[0-9]/.test(this.passwordCtrl.value ?? ''); }
  get hasSpecial(): boolean { return /[^A-Za-z0-9]/.test(this.passwordCtrl.value ?? ''); }

  ngOnInit() {
    // Feedback en tiempo real: calcular fortaleza de contraseña con valueChanges
    const pwSub = this.passwordCtrl.valueChanges
      .pipe(debounceTime(100), distinctUntilChanged())
      .subscribe((val) => {
        this.passwordStrength = this.calcStrength(val ?? '');
      });
    this.subs.add(pwSub);
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  get strengthLabel(): string {
    if (this.passwordStrength < 25) return 'Muy débil';
    if (this.passwordStrength < 50) return 'Débil';
    if (this.passwordStrength < 75) return 'Buena';
    return 'Fuerte';
  }

  get strengthColor(): string {
    if (this.passwordStrength < 25) return 'warn';
    if (this.passwordStrength < 75) return 'accent';
    return 'primary';
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { fullName, email, password } = this.form.getRawValue();
    this.store.dispatch(
      AuthActions.register({ fullName: fullName!, email: email!, password: password! }),
    );
  }

  private calcStrength(pw: string): number {
    let score = 0;
    if (pw.length >= 8) score += 25;
    if (/[A-Z]/.test(pw)) score += 25;
    if (/[0-9]/.test(pw)) score += 25;
    if (/[^A-Za-z0-9]/.test(pw)) score += 25;
    return score;
  }
}

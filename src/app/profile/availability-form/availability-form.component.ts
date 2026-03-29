import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { AvailabilitySlot, ProfileActions } from '../store/profile.actions';
import {
  selectAvailability,
  selectProfileSaving,
  selectProfileError,
} from '../store/profile.selectors';
import { DAYS_OF_WEEK } from '../../auth/onboarding/onboarding.component';

/** Valida que timeTo > timeFrom cuando el día está activo */
const timeRangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const active = group.get('active')?.value as boolean;
  if (!active) return null;
  const from = group.get('timeFrom')?.value as string;
  const to = group.get('timeTo')?.value as string;
  return from && to && to > from ? null : { invalidRange: true };
};

@Component({
  selector: 'app-availability-form',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTooltipModule,
    MatSnackBarModule,
  ],
  templateUrl: './availability-form.component.html',
  styleUrl: './availability-form.component.scss',
})
export class AvailabilityFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  saving$: Observable<boolean> = this.store.select(selectProfileSaving);
  error$: Observable<string | null> = this.store.select(selectProfileError);

  readonly days = DAYS_OF_WEEK;

  // FormArray con un grupo por cada día de la semana (7 fijos)
  form: FormGroup = this.fb.group({
    days: this.fb.array(
      DAYS_OF_WEEK.map((d) =>
        this.fb.group(
          {
            dayOfWeek: [d.value],
            dayLabel: [d.label],
            active: [false],
            timeFrom: [{ value: '08:00', disabled: true }, Validators.required],
            timeTo: [{ value: '22:00', disabled: true }, Validators.required],
          },
          { validators: timeRangeValidator },
        ),
      ),
    ),
  });

  get daysArray(): FormArray {
    return this.form.get('days') as FormArray;
  }

  dayGroup(i: number): FormGroup {
    return this.daysArray.at(i) as FormGroup;
  }

  ngOnInit(): void {
    // Patch desde el store: rellena los valores guardados
    this.store
      .select(selectAvailability)
      .pipe(take(1))
      .subscribe((slots) => {
        this.daysArray.controls.forEach((ctrl, i) => {
          const saved = slots.find((s) => s.dayOfWeek === i);
          if (saved?.active) {
            ctrl.patchValue({
              active: true,
              timeFrom: saved.timeFrom,
              timeTo: saved.timeTo,
            });
            ctrl.get('timeFrom')?.enable();
            ctrl.get('timeTo')?.enable();
          }
        });
      });

    // Snackbar en error
    this.error$.pipe(filter((e): e is string => !!e)).subscribe((msg) => {
      this.snackBar.open(msg, 'Cerrar', { duration: 4000, panelClass: 'snack-error' });
    });
  }

  /** Toggle activo/inactivo — habilita o deshabilita los time pickers */
  onToggleDay(index: number): void {
    const group = this.dayGroup(index);
    const active = group.get('active')?.value as boolean;

    if (active) {
      group.get('timeFrom')?.enable();
      group.get('timeTo')?.enable();
    } else {
      group.get('timeFrom')?.disable();
      group.get('timeTo')?.disable();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const slots: AvailabilitySlot[] = this.daysArray.controls
      .map((ctrl) => ctrl.getRawValue())
      .filter((v) => v.active)
      .map((v) => ({
        dayOfWeek: v.dayOfWeek as number,
        timeFrom: v.timeFrom as string,
        timeTo: v.timeTo as string,
        active: true,
      }));

    this.store.dispatch(ProfileActions.updateAvailability({ slots }));

    this.saving$
      .pipe(
        filter((saving) => !saving),
        take(1),
      )
      .subscribe(() => {
        this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
          if (!err) {
            this.snackBar.open('Disponibilidad guardada', '', { duration: 2500 });
            this.router.navigate(['/profile']);
          }
        });
      });
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }
}

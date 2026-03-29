import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { AuthActions } from '../store/auth.actions';
import { selectAuthError, selectAuthLoading } from '../store/auth.selectors';
import { SportsService, Sport } from '../../shared/sports.service';
import { GeolocationService } from '../../shared/geolocation.service';
import { OnboardingDraftService } from './onboarding-draft.service';

export const SKILL_LEVELS = [
  { value: 'BEGINNER', label: 'Principiante' },
  { value: 'INTERMEDIATE', label: 'Intermedio' },
  { value: 'ADVANCED', label: 'Avanzado' },
  { value: 'EXPERT', label: 'Experto' },
];

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Lunes' },
  { value: 1, label: 'Martes' },
  { value: 2, label: 'Miércoles' },
  { value: 3, label: 'Jueves' },
  { value: 4, label: 'Viernes' },
  { value: 5, label: 'Sábado' },
  { value: 6, label: 'Domingo' },
];

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    AsyncPipe,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatCardModule,
    MatDividerModule,
    MatSliderModule,
    MatTooltipModule,
    MatSlideToggleModule,
  ],
  templateUrl: './onboarding.component.html',
  styleUrl: './onboarding.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private sportsService = inject(SportsService);
  private geoService = inject(GeolocationService);
  private cdr = inject(ChangeDetectorRef);
  private draft = inject(OnboardingDraftService);

  loading$: Observable<boolean> = this.store.select(selectAuthLoading);
  error$: Observable<string | null> = this.store.select(selectAuthError);

  readonly skillLevels = SKILL_LEVELS;
  readonly days = DAYS_OF_WEEK;

  sports: Sport[] = [];
  sportsLoading = true;
  sportsLoadError = false;

  // ─── Paso 1: Deportes ─────────────────────────────────────────────────────
  sportsForm = this.fb.group({
    sports: this.fb.array<boolean>([], [this.atLeastOneSelected]),
  });

  // ─── Paso 2: Nivel por deporte (se construye dinámicamente) ───────────────
  skillForm = this.fb.group({
    skills: this.fb.array<FormGroup>([]),
  });

  // ─── Paso 3: Ubicación ────────────────────────────────────────────────────
  locationForm = this.fb.group({
    city: ['', [Validators.required, Validators.minLength(2)]],
    birthdate: ['', Validators.required],
    lat: [null as number | null],
    lng: [null as number | null],
    searchRadius: [10],
  });

  geoLoading = false;
  geoError: string | null = null;

  // ─── Paso 4: Disponibilidad ───────────────────────────────────────────────
  availabilityForm = this.fb.group({
    freeSchedule: [false],
    slots: this.fb.array<FormGroup>([], [this.atLeastOneSlot]),
  });

  ngOnInit() {
    this.availabilityForm.get('freeSchedule')!.valueChanges.subscribe((free) => {
      if (free) {
        this.slotsArray.clearValidators();
      } else {
        this.slotsArray.setValidators([this.atLeastOneSlot]);
      }
      this.slotsArray.updateValueAndValidity();
      this.cdr.markForCheck();
    });

    this.sportsService.getAll().subscribe({
      next: (sports) => {
        this.sports = sports;
        sports.forEach(() => this.sportsArray.push(this.fb.control(false)));
        this._restoreDraft();
        this.sportsLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.sportsLoadError = true;
        this.sportsLoading = false;
        this.cdr.markForCheck();
      },
    });

    // Guardar location y availability automáticamente al cambiar
    this.locationForm.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.draft.save({ location: this.locationForm.getRawValue() as any });
    });
    this.availabilityForm.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.draft.save({ availability: this.availabilityForm.getRawValue() as any });
    });
  }

  private _restoreDraft(): void {
    const saved = this.draft.load();
    if (!saved) return;

    if (saved.selectedSportIndices?.length) {
      saved.selectedSportIndices.forEach((i) => {
        if (i < this.sportsArray.length) this.sportsArray.at(i).setValue(true);
      });
    }
    if (saved.location) {
      this.locationForm.patchValue(saved.location);
    }
    if (saved.availability) {
      this.availabilityForm.patchValue({ freeSchedule: saved.availability.freeSchedule });
      saved.availability.slots?.forEach((slot) => {
        this.slotsArray.push(
          this.fb.group({
            dayOfWeek: [slot.dayOfWeek, Validators.required],
            timeFrom: [slot.timeFrom, Validators.required],
            timeTo: [slot.timeTo, Validators.required],
          }),
        );
      });
    }
  }

  // ─── Getters ──────────────────────────────────────────────────────────────

  get sportsArray(): FormArray {
    return this.sportsForm.get('sports') as FormArray;
  }

  get skillsArray(): FormArray {
    return this.skillForm.get('skills') as FormArray;
  }

  get slotsArray(): FormArray {
    return this.availabilityForm.get('slots') as FormArray;
  }

  get isFreeSchedule(): boolean {
    return this.availabilityForm.get('freeSchedule')?.value === true;
  }

  get selectedSports(): Sport[] {
    return this.sports.filter((_, i) => this.sportsArray.at(i).value === true);
  }

  // ─── Lógica de pasos ──────────────────────────────────────────────────────

  onStep1Next() {
    if (this.sportsForm.invalid) {
      this.sportsForm.markAllAsTouched();
      return;
    }
    const selectedIndices = this.sportsArray.controls
      .map((c, i) => (c.value === true ? i : -1))
      .filter((i) => i !== -1);
    this.draft.save({ selectedSportIndices: selectedIndices });
    this.buildSkillControls();
    this.cdr.markForCheck();
  }

  private buildSkillControls() {
    const skillsArr = this.skillsArray;
    while (skillsArr.length) skillsArr.removeAt(0);

    const savedSkills = this.draft.load()?.skills ?? [];
    this.selectedSports.forEach((sport) => {
      const savedLevel = savedSkills.find((s) => s.sportId === sport.id)?.level ?? 'INTERMEDIATE';
      skillsArr.push(
        this.fb.group({
          sportId: [sport.id],
          sportName: [sport.name],
          level: [savedLevel, Validators.required],
        }),
      );
    });

    // Guardar skills al cambiar nivel
    this.skillForm.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.draft.save({ skills: this.skillsArray.getRawValue() });
    });
  }

  detectCity() {
    this.geoLoading = true;
    this.geoError = null;
    this.cdr.markForCheck();

    this.geoService.getCurrentLocation().subscribe({
      next: ({ lat, lng, city }) => {
        this.locationForm.patchValue({ city, lat, lng });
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

  addAvailabilitySlot() {
    this.slotsArray.push(
      this.fb.group({
        dayOfWeek: [null, Validators.required],
        timeFrom: ['08:00', Validators.required],
        timeTo: ['10:00', Validators.required],
      }),
    );
    this.cdr.markForCheck();
  }

  removeSlot(index: number) {
    this.slotsArray.removeAt(index);
    this.cdr.markForCheck();
  }

  onSubmit() {
    if (
      this.sportsForm.invalid ||
      this.skillForm.invalid ||
      this.locationForm.invalid ||
      this.availabilityForm.invalid
    ) {
      this.sportsForm.markAllAsTouched();
      this.skillForm.markAllAsTouched();
      this.locationForm.markAllAsTouched();
      this.availabilityForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const sports = this.skillsArray.value.map((s: { sportId: number; sportName: string; level: string }) => ({
      sportId: s.sportId,
      skillLevel: s.level,
    }));

    const availabilitySlots = this.slotsArray.value.map(
      (slot: { dayOfWeek: number; timeFrom: string; timeTo: string }) => ({
        dayOfWeek: slot.dayOfWeek,
        timeFrom: slot.timeFrom,
        timeTo: slot.timeTo,
      }),
    );

    const { city, lat, lng, searchRadius } = this.locationForm.getRawValue();
    const { freeSchedule } = this.availabilityForm.getRawValue();

    this.draft.clear();
    this.store.dispatch(
      AuthActions.completeOnboarding({
        data: { sports, availabilitySlots, city, lat, lng, searchRadius, freeSchedule },
      }),
    );
  }

  // ─── Validadores custom ───────────────────────────────────────────────────

  private atLeastOneSelected(array: AbstractControl) {
    const fa = array as FormArray;
    const hasOne = fa.controls.some((c) => c.value === true);
    return hasOne ? null : { noneSelected: true };
  }

  private atLeastOneSlot(array: AbstractControl) {
    return (array as FormArray).length > 0 ? null : { noneSelected: true };
  }
}

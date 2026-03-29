import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { ProfileActions, UserProfile, UpdateSportsItem, AvailabilitySlot } from '../store/profile.actions';
import {
  selectProfile,
  selectProfileSaving,
  selectProfileError,
  selectSports,
  selectAvailability,
} from '../store/profile.selectors';
import { GeolocationService } from '../../shared/geolocation.service';
import { SportsService, Sport } from '../../shared/sports.service';
import { SKILL_LEVELS, DAYS_OF_WEEK } from '../../auth/onboarding/onboarding.component';

const timeRangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const active = group.get('active')?.value as boolean;
  if (!active) return null;
  const from = group.get('timeFrom')?.value as string;
  const to = group.get('timeTo')?.value as string;
  return from && to && to > from ? null : { invalidRange: true };
};

@Component({
  selector: 'app-profile-preferences',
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
    MatTooltipModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
  templateUrl: './profile-preferences.component.html',
  styleUrl: './profile-preferences.component.scss',
})
export class ProfilePreferencesComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private store  = inject(Store);
  private router = inject(Router);
  private snack  = inject(MatSnackBar);
  private geo    = inject(GeolocationService);
  private sportsSvc = inject(SportsService);
  private cdr    = inject(ChangeDetectorRef);

  saving$: Observable<boolean>       = this.store.select(selectProfileSaving);
  error$:  Observable<string | null> = this.store.select(selectProfileError);

  readonly skillLevels = SKILL_LEVELS;
  readonly days        = DAYS_OF_WEEK;

  private currentProfile: UserProfile | null = null;

  // ── Sección 1: Ubicación ────────────────────────────────────────────────────
  locationForm: FormGroup = this.fb.group({
    city:         ['', [Validators.required, Validators.minLength(2)]],
    searchRadius: [10],
    lat:          [null as number | null],
    lng:          [null as number | null],
  });

  geoLoading = false;
  geoError: string | null = null;

  // ── Sección 2: Deportes ─────────────────────────────────────────────────────
  allSports: Sport[] = [];
  sportsLoading    = true;
  sportsLoadError  = false;

  selectionForm: FormGroup = this.fb.group({ sports: this.fb.array<boolean>([]) });
  skillForm:     FormGroup = this.fb.group({ skills: this.fb.array<FormGroup>([]) });

  get selectionArray(): FormArray { return this.selectionForm.get('sports') as FormArray; }
  get skillsArray():    FormArray { return this.skillForm.get('skills')     as FormArray; }
  get selectedSports(): Sport[]   { return this.allSports.filter((_, i) => this.selectionArray.at(i).value === true); }
  get hasSelection():   boolean   { return this.selectedSports.length > 0; }

  // ── Sección 3: Disponibilidad ───────────────────────────────────────────────
  availForm: FormGroup = this.fb.group({
    days: this.fb.array(
      DAYS_OF_WEEK.map((d) =>
        this.fb.group(
          {
            dayOfWeek: [d.value],
            dayLabel:  [d.label],
            active:    [false],
            timeFrom:  [{ value: '08:00', disabled: true }, Validators.required],
            timeTo:    [{ value: '22:00', disabled: true }, Validators.required],
          },
          { validators: timeRangeValidator },
        ),
      ),
    ),
  });

  get daysArray(): FormArray { return this.availForm.get('days') as FormArray; }
  dayGroup(i: number): FormGroup { return this.daysArray.at(i) as FormGroup; }

  // ── Init ────────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    // Ubicación
    this.store.select(selectProfile).pipe(filter((p): p is UserProfile => !!p), take(1))
      .subscribe((p) => {
        this.currentProfile = p;
        this.locationForm.patchValue({ city: p.city, searchRadius: p.searchRadius ?? 10, lat: p.lat, lng: p.lng });
        this.cdr.markForCheck();
      });

    // Deportes
    this.store.select(selectSports).pipe(take(1)).subscribe((currentSports) => {
      this.sportsSvc.getAll().subscribe({
        next: (sports) => {
          this.allSports = sports;
          sports.forEach((s) => {
            const selected = currentSports.some((cs) => cs.sportId === String(s.id));
            this.selectionArray.push(this.fb.control(selected));
          });
          this._buildSkillControls(currentSports);
          this.sportsLoading = false;
          this.cdr.markForCheck();
        },
        error: () => { this.sportsLoadError = true; this.sportsLoading = false; this.cdr.markForCheck(); },
      });
    });

    // Disponibilidad
    this.store.select(selectAvailability).pipe(take(1)).subscribe((slots) => {
      this.daysArray.controls.forEach((ctrl, i) => {
        const saved = slots.find((s) => s.dayOfWeek === i);
        if (saved?.active) {
          ctrl.patchValue({ active: true, timeFrom: saved.timeFrom, timeTo: saved.timeTo });
          ctrl.get('timeFrom')?.enable();
          ctrl.get('timeTo')?.enable();
        }
      });
      this.cdr.markForCheck();
    });

    this.error$.pipe(filter((e): e is string => !!e)).subscribe((msg) => {
      this.snack.open(msg, 'Cerrar', { duration: 4000, panelClass: 'snack-error' });
    });
  }

  private _buildSkillControls(currentSports: { sportId: string; skillLevel: string }[] = []): void {
    const arr = this.skillsArray;
    while (arr.length) arr.removeAt(0);
    this.selectedSports.forEach((sport) => {
      const existing = currentSports.find((cs) => cs.sportId === String(sport.id));
      arr.push(this.fb.group({
        sportId:   [sport.id],
        sportName: [sport.name],
        icon:      [sport.icon ?? '🏅'],
        level:     [existing?.skillLevel ?? 'INTERMEDIATE', Validators.required],
      }));
    });
  }

  // ── Acciones ────────────────────────────────────────────────────────────────

  detectLocation(): void {
    this.geoLoading = true;
    this.geoError = null;
    this.cdr.markForCheck();
    this.geo.getCurrentLocation().subscribe({
      next: ({ lat, lng, city }) => { this.locationForm.patchValue({ city, lat, lng }); this.geoLoading = false; this.cdr.markForCheck(); },
      error: (err: Error) => { this.geoError = err.message; this.geoLoading = false; this.cdr.markForCheck(); },
    });
  }

  saveLocation(): void {
    if (this.locationForm.invalid || !this.currentProfile) { this.locationForm.markAllAsTouched(); return; }
    const { city, searchRadius, lat, lng } = this.locationForm.getRawValue();
    const p = this.currentProfile;
    this.store.dispatch(ProfileActions.updateProfile({
      data: { fullName: p.fullName, bio: p.bio ?? '', birthdate: p.birthdate, avatarUrl: p.avatarUrl, city, searchRadius, lat, lng },
    }));
    this.saving$.pipe(filter((s) => !s), take(1)).subscribe(() => {
      this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
        if (!err) this.snack.open('Ubicación guardada', '', { duration: 2000 });
      });
    });
  }

  onToggleSport(): void {
    this.store.select(selectSports).pipe(take(1)).subscribe((cs) => {
      this._buildSkillControls(cs);
      this.cdr.markForCheck();
    });
  }

  saveSports(): void {
    if (!this.hasSelection) return;
    const sports: UpdateSportsItem[] = this.skillsArray.getRawValue().map(
      (s: { sportId: number; level: string }) => ({ sportId: s.sportId, skillLevel: s.level as UpdateSportsItem['skillLevel'] }),
    );
    this.store.dispatch(ProfileActions.updateSports({ sports }));
    this.saving$.pipe(filter((s) => !s), take(1)).subscribe(() => {
      this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
        if (!err) this.snack.open('Deportes guardados', '', { duration: 2000 });
      });
    });
  }

  onToggleDay(index: number): void {
    const group = this.dayGroup(index);
    if (group.get('active')?.value) { group.get('timeFrom')?.enable(); group.get('timeTo')?.enable(); }
    else { group.get('timeFrom')?.disable(); group.get('timeTo')?.disable(); }
    this.cdr.markForCheck();
  }

  saveAvailability(): void {
    if (this.availForm.invalid) { this.availForm.markAllAsTouched(); return; }
    const slots: AvailabilitySlot[] = this.daysArray.controls
      .map((c) => c.getRawValue())
      .filter((v) => v.active)
      .map((v) => ({ dayOfWeek: v.dayOfWeek as number, timeFrom: v.timeFrom as string, timeTo: v.timeTo as string, active: true }));
    this.store.dispatch(ProfileActions.updateAvailability({ slots }));
    this.saving$.pipe(filter((s) => !s), take(1)).subscribe(() => {
      this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
        if (!err) this.snack.open('Disponibilidad guardada', '', { duration: 2000 });
      });
    });
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }

  formatRadius(value: number): string { return `${value} km`; }
}

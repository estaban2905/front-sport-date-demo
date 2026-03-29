import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, take } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ProfileActions, UpdateSportsItem } from '../store/profile.actions';
import { selectSports, selectProfileSaving, selectProfileError } from '../store/profile.selectors';
import { SportsService, Sport } from '../../shared/sports.service';
import { SKILL_LEVELS } from '../../auth/onboarding/onboarding.component';

@Component({
  selector: 'app-sports-edit',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatChipsModule,
    MatSnackBarModule,
  ],
  templateUrl: './sports-edit.component.html',
  styleUrl: './sports-edit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SportsEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);
  private sportsService = inject(SportsService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  saving$: Observable<boolean> = this.store.select(selectProfileSaving);
  error$: Observable<string | null> = this.store.select(selectProfileError);

  readonly skillLevels = SKILL_LEVELS;

  allSports: Sport[] = [];
  sportsLoading = true;
  sportsLoadError = false;

  // FormArray de booleans (uno por deporte)
  selectionForm: FormGroup = this.fb.group({ sports: this.fb.array<boolean>([]) });

  // FormArray de grupos {sportId, sportName, level}
  skillForm: FormGroup = this.fb.group({ skills: this.fb.array<FormGroup>([]) });

  get selectionArray(): FormArray { return this.selectionForm.get('sports') as FormArray; }
  get skillsArray(): FormArray { return this.skillForm.get('skills') as FormArray; }

  get selectedSports(): Sport[] {
    return this.allSports.filter((_, i) => this.selectionArray.at(i).value === true);
  }

  get hasSelection(): boolean { return this.selectedSports.length > 0; }

  ngOnInit(): void {
    this.store.select(selectSports).pipe(take(1)).subscribe((currentSports) => {
      this.sportsService.getAll().subscribe({
        next: (sports) => {
          this.allSports = sports;
          sports.forEach((s) => {
            const isSelected = currentSports.some((cs) => cs.sportId === String(s.id));
            this.selectionArray.push(this.fb.control(isSelected));
          });
          this._buildSkillControls(currentSports);
          this.sportsLoading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.sportsLoadError = true;
          this.sportsLoading = false;
          this.cdr.markForCheck();
        },
      });
    });

    this.error$.pipe(filter((e): e is string => !!e)).subscribe((msg) => {
      this.snackBar.open(msg, 'Cerrar', { duration: 4000, panelClass: 'snack-error' });
    });
  }

  private _buildSkillControls(currentSports: { sportId: string; skillLevel: string }[] = []): void {
    const arr = this.skillsArray;
    while (arr.length) arr.removeAt(0);

    this.selectedSports.forEach((sport) => {
      const existing = currentSports.find((cs) => cs.sportId === String(sport.id));
      arr.push(
        this.fb.group({
          sportId: [sport.id],
          sportName: [sport.name],
          icon: [sport.icon ?? '🏅'],
          level: [existing?.skillLevel ?? 'INTERMEDIATE', Validators.required],
        }),
      );
    });
  }

  onToggleSport(): void {
    this.store.select(selectSports).pipe(take(1)).subscribe((currentSports) => {
      this._buildSkillControls(currentSports);
      this.cdr.markForCheck();
    });
  }

  onSubmit(): void {
    if (!this.hasSelection) return;

    const sports: UpdateSportsItem[] = this.skillsArray.getRawValue().map(
      (s: { sportId: number; level: string }) => ({
        sportId: s.sportId,
        skillLevel: s.level as UpdateSportsItem['skillLevel'],
      }),
    );

    this.store.dispatch(ProfileActions.updateSports({ sports }));

    this.saving$
      .pipe(filter((saving) => !saving), take(1))
      .subscribe(() => {
        this.store.select(selectProfileError).pipe(take(1)).subscribe((err) => {
          if (!err) {
            this.snackBar.open('Deportes guardados', '', { duration: 2500 });
            this.router.navigate(['/profile']);
          }
        });
      });
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }
}

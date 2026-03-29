import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';

import { UserMenuComponent } from '../../shared/user-menu/user-menu.component';
import { UserProfile } from '../store/profile.actions';
import { SKILL_LEVELS } from '../../auth/onboarding/onboarding.component';

@Component({
  selector: 'app-profile-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatTooltipModule,
    MatButtonModule,
    MatDividerModule,
    UserMenuComponent,
  ],
  templateUrl: './profile-header.component.html',
  styleUrl: './profile-header.component.scss',
})
export class ProfileHeaderComponent {
  @Input({ required: true }) profile!: UserProfile;

  readonly skillLevels = SKILL_LEVELS;

  get initials(): string {
    return this.profile.fullName
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  }

  getSkillLabel(level: string): string {
    return this.skillLevels.find((s) => s.value === level)?.label ?? level;
  }
}

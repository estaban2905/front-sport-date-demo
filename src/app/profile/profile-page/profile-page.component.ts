import { Component, inject, OnInit } from '@angular/core';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { ProfileActions, UserProfile, UserStats, Badge, RankInfo, WeeklyActivity, RecentActivity, NotificationPreferences } from '../store/profile.actions';
import {
  selectProfile,
  selectProfileLoading,
  selectStats,
  selectBadges,
  selectRank,
  selectWeeklyActivity,
  selectRecentActivity,
  selectNotificationPreferences,
} from '../store/profile.selectors';
import { ProfileHeaderComponent } from '../profile-header/profile-header.component';
import { StatsCardComponent } from '../stats-card/stats-card.component';
import { BadgesGridComponent } from '../badges-grid/badges-grid.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    RouterModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    ProfileHeaderComponent,
    StatsCardComponent,
    BadgesGridComponent,
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
})
export class ProfilePageComponent implements OnInit {
  private store = inject(Store);

  profile$: Observable<UserProfile | null> = this.store.select(selectProfile);
  loading$: Observable<boolean> = this.store.select(selectProfileLoading);
  stats$: Observable<UserStats | null> = this.store.select(selectStats);
  badges$: Observable<Badge[]> = this.store.select(selectBadges);
  rank$: Observable<RankInfo | null> = this.store.select(selectRank);
  weeklyActivity$: Observable<WeeklyActivity[] | null> = this.store.select(selectWeeklyActivity);
  recentActivity$: Observable<RecentActivity[] | null> = this.store.select(selectRecentActivity);
  notificationPreferences$: Observable<NotificationPreferences | null> = this.store.select(selectNotificationPreferences);

  ngOnInit(): void {
    this.store.dispatch(ProfileActions.loadProfile());
    this.store.dispatch(ProfileActions.loadRank());
    this.store.dispatch(ProfileActions.loadWeeklyActivity());
    this.store.dispatch(ProfileActions.loadRecentActivity());
    this.store.dispatch(ProfileActions.loadNotificationPreferences());
  }
}

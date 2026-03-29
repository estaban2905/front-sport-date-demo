import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { UserStats } from '../store/profile.actions';

interface StatItem {
  label: string;
  value: string | number;
  icon: string;
  tooltip: string;
  color: string;
}

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatTooltipModule],
  templateUrl: './stats-card.component.html',
  styleUrl: './stats-card.component.scss',
})
export class StatsCardComponent {
  @Input({ required: true }) set stats(value: UserStats) {
    this._buildItems(value);
  }

  items: StatItem[] = [];

  private _buildItems(s: UserStats): void {
    this.items = [
      {
        label: 'Partidos jugados',
        value: s.gamesPlayed,
        icon: 'sports_soccer',
        tooltip: 'Total de partidos en los que has participado',
        color: '#1976d2',
      },
      {
        label: 'Victorias',
        value: s.gamesWon,
        icon: 'emoji_events',
        tooltip: 'Partidos ganados',
        color: '#fbc02d',
      },
      {
        label: 'Win rate',
        value: `${s.winRate.toFixed(0)} %`,
        icon: 'trending_up',
        tooltip: 'Porcentaje de victorias',
        color: '#388e3c',
      },
      {
        label: 'Partidos creados',
        value: s.matchesCreated,
        icon: 'add_circle',
        tooltip: 'Partidos que has organizado',
        color: '#7b1fa2',
      },
      {
        label: 'Deportividad',
        value: `${s.sportsmanshipScore.toFixed(1)} / 5`,
        icon: 'thumb_up',
        tooltip: 'Puntuación de deportividad valorada por otros jugadores',
        color: '#e64a19',
      },
    ];
  }
}

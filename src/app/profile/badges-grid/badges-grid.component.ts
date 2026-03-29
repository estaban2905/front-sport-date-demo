import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';

import { Badge } from '../store/profile.actions';

@Component({
  selector: 'app-badges-grid',
  standalone: true,
  imports: [CommonModule, DatePipe, MatCardModule, MatIconModule, MatTooltipModule, MatChipsModule],
  templateUrl: './badges-grid.component.html',
  styleUrl: './badges-grid.component.scss',
})
export class BadgesGridComponent {
  @Input({ required: true }) badges: Badge[] = [];
}

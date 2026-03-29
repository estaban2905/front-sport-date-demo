import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UserMenuComponent } from '../shared/user-menu/user-menu.component';

interface NavItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-home-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatTooltipModule, UserMenuComponent],
  templateUrl: './home-layout.component.html',
  styleUrl: './home-layout.component.scss',
})
export class HomeLayoutComponent {
  navItems: NavItem[] = [
    { icon: 'person', label: 'Perfil', route: '/home/profile' },
    { icon: 'sports_soccer', label: 'Partidos', route: '/home/matches' },
    { icon: 'event', label: 'Eventos', route: '/home/events' },
    { icon: 'leaderboard', label: 'Ranking', route: '/home/ranking' },
    { icon: 'tune', label: 'Ajustes', route: '/home/settings' },
  ];
}

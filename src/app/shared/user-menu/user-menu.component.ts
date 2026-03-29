import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

import { AuthActions } from '../../auth/store/auth.actions';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, MatMenuModule],
  templateUrl: './user-menu.component.html',
  styleUrl: './user-menu.component.scss',
})
export class UserMenuComponent {
  private store = inject(Store);

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}

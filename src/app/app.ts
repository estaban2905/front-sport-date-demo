import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthActions } from './auth/store/auth.actions';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App implements OnInit {
  private store = inject(Store);

  ngOnInit() {
    // Defer session restoration to prevent ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => this.store.dispatch(AuthActions.restoreSession()));
  }
}

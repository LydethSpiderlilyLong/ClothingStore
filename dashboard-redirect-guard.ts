
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const dashboardRedirectGuard: CanActivateFn = () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.currentUser();

  // User must be authenticated
  if (!authService.isAuthenticated() || !user) {
    return router.createUrlTree(['/login']);
  }

  // Redirect according to user role
  switch (user.role) {

    case 'Admin':
      return router.createUrlTree(['/admin']);

    case 'Staff':
      return router.createUrlTree(['/staff']);

    case 'Customer':
      return router.createUrlTree(['/customer']);

    default:
      return router.createUrlTree(['/login']);
  }
};

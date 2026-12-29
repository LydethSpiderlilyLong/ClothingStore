
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // Get the current user's role
  const user = authService.currentUser();

  // Get the roles allowed to access this route
  const allowedRoles = route.data['roles'] as string[];

  // Check whether the user's role is allowed
  if (user && allowedRoles?.includes(user.role)) {
    return true;
  }

  // Redirect users without the required role
  return router.createUrlTree(['/login'], {
    queryParams: {
      unauthorized: true
    }
  });
};

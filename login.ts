
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email = '';
  password = '';
  showPassword = false;

  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  onLogin(): void {

    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({

      next: (response) => {

        const returnUrl =
          this.route.snapshot.queryParamMap.get('returnUrl');

        // Return to the requested page if available
        if (
          returnUrl &&
          returnUrl.startsWith('/') &&
          !returnUrl.startsWith('//')
        ) {
          this.router.navigateByUrl(returnUrl);
          return;
        }

        // Redirect according to user role
        switch (response.user.role) {

          case 'Admin':
            this.router.navigate(['/admin']);
            break;

          case 'Staff':
            this.router.navigate(['/staff']);
            break;

          case 'Customer':
            this.router.navigate(['/customer']);
            break;

          default:
            this.router.navigate(['/login']);
        }

      },

      error: (error) => {

        this.errorMessage =
          error.error?.message || 'Login failed. Please try again.';

        this.isLoading = false;

      }

    });

  }

}

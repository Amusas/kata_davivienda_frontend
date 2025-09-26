import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormControl, FormGroup } from '@angular/forms';
import { AuthService } from './client/authService';
import { ToastService } from './service/toastService';
import { LoginRequest } from './model/Models';

interface FormField {
  name: string;
  label: string;
  type: string;
  placeholder: string;
  icon: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './templates/login.component.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private toast = inject(ToastService);

  form: FormGroup;
  
  formFields: FormField[] = [
    {
      name: 'email',
      label: 'Correo electrónico',
      type: 'email',
      placeholder: 'tu@ejemplo.com',
      icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
    },
    {
      name: 'password',
      label: 'Contraseña',
      type: 'password',
      placeholder: '••••••••',
      icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
    }
  ];

  loading = false;
  showPassword = false;
  error: string | null = null;

  constructor() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  getControl(fieldName: string): FormControl | null {
    return this.form.get(fieldName) as FormControl;
  }

  getFieldErrors(fieldName: string): string[] {
    const control = this.getControl(fieldName);
    const errors: string[] = [];
    
    if (control?.errors) {
      if (control.errors['required']) {
        errors.push(`${this.formFields.find(f => f.name === fieldName)?.label} es obligatorio.`);
      }
      if (control.errors['email']) {
        errors.push('Formato de email inválido.');
      }
      if (control.errors['minlength']) {
        errors.push(`Mínimo ${control.errors['minlength'].requiredLength} caracteres.`);
      }
      if (control.errors['maxlength']) {
        errors.push(`Máximo ${control.errors['maxlength'].requiredLength} caracteres.`);
      }
    }
    
    return errors;
  }

  toggleShowPassword() { 
    this.showPassword = !this.showPassword; 
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Por favor completa los campos requeridos');
      return;
    }

    const payload: LoginRequest = {
      email: this.form.value.email!,
      password: this.form.value.password!
    };

    this.loading = true;
    this.error = null;
    
    this.authService.login(payload).subscribe({
      next: (res) => {
        this.loading = false;
        // Guardar token (y opcionalmente expiresIn)
        localStorage.setItem('token', res.token);
        if (res.expiresIn) {
          const exp = Date.now() + res.expiresIn * 1000;
          localStorage.setItem('token_expires_at', String(exp));
        }
        this.toast.success('Inicio de sesión exitoso');
        // redirigir a dashboard si tienes router
        // this.router.navigate(['/dashboard']);
      },
      error: (err: Error) => {
        this.loading = false;
        this.error = err.message || 'Error de autenticación';
        this.toast.error(this.error);
      }
    });
  }
}
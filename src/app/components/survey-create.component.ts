import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormArray, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SurveyClientService } from '../client/suveryService';
import { CommonModule } from '@angular/common';
import { CreateSurveyRequest } from '../model/createSurveyRequest.model';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-survey-create',
  templateUrl: './templates/survey-create.component.html',
})
export class SurveyCreateComponent {
  surveyForm: FormGroup;
  isSubmitting = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private surveyService: SurveyClientService,
    private router: Router
  ) {
    this.surveyForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      active: [true],
      questions: this.fb.array([], Validators.required) // ← Aquí está el cambio importante
    });

    // Agregar una pregunta por defecto para que el botón no esté bloqueado
    this.addQuestion();
  }

  get questions(): FormArray {
    return this.surveyForm.get('questions') as FormArray;
  }

  addQuestion(): void {
    const newQuestion = this.fb.group({
      text: ['', [Validators.required, Validators.minLength(1)]],
      type: ['OPEN', Validators.required],
      options: this.fb.array([]),
    });

    this.questions.push(newQuestion);

    // Scroll suave a la nueva pregunta
    setTimeout(() => {
      const newQuestionIndex = this.questions.length - 1;
      const newQuestionElement = document.querySelector(`[formgroupname="${newQuestionIndex}"]`);
      if (newQuestionElement) {
        newQuestionElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }

  removeQuestion(index: number): void {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    } else {
      this.showError('Debe haber al menos una pregunta en la encuesta');
    }
  }

  getOptions(qIndex: number): FormArray {
    return this.questions.at(qIndex).get('options') as FormArray;
  }

  addOption(qIndex: number): void {
    const questionGroup = this.questions.at(qIndex) as FormGroup;
    const type = questionGroup.get('type')?.value;

    if (type === 'OPEN') {
      this.showError('No se pueden agregar opciones a una pregunta abierta');
      return;
    }

    this.getOptions(qIndex).push(
      this.fb.group({
        text: ['', [Validators.required, Validators.minLength(1)]],
      })
    );
  }

  removeOption(qIndex: number, oIndex: number): void {
    const optionsArray = this.getOptions(qIndex);
    if (optionsArray.length > 1) {
      optionsArray.removeAt(oIndex);
    } else {
      this.showError('Debe haber al menos una opción en la pregunta');
    }
  }

  // Método auxiliar para mostrar errores
  private showError(message: string): void {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = null, 3000);
  }

  // Verificar si el formulario es válido
  isFormValid(): boolean {
    // Verificar que el título sea válido
    if (this.surveyForm.get('title')?.invalid) {
      return false;
    }

    // Verificar que haya al menos una pregunta
    if (this.questions.length === 0) {
      return false;
    }

    // Verificar que todas las preguntas tengan texto válido
    for (let i = 0; i < this.questions.length; i++) {
      if (this.questions.at(i).get('text')?.invalid) {
        return false;
      }
    }

    return true;
  }

  onSubmit(): void {
    // Usar nuestro método personalizado de validación
    if (this.isFormValid()) {
      this.isSubmitting = true;
      this.successMessage = null;
      this.errorMessage = null;

      const request: CreateSurveyRequest = this.surveyForm.value;
      
      this.surveyService.createSurvey(request).subscribe({
        next: (res) => {
          console.log('Encuesta creada:', res);
          this.isSubmitting = false;
          this.successMessage = '¡Encuesta creada exitosamente! Redirigiendo al listado...';
          
          setTimeout(() => {
            this.router.navigate(['/surveys']);
          }, 2000);
        },
        error: (err) => {
          console.error('Error al crear encuesta:', err);
          this.isSubmitting = false;
          this.errorMessage = this.getErrorMessage(err);
        },
      });
    } else {
      this.showError('Por favor, completa todos los campos requeridos correctamente');
    }
  }

  private getErrorMessage(error: any): string {
    if (error.status === 400) {
      return 'Error en los datos enviados. Verifica la información.';
    } else if (error.status === 401) {
      return 'No autorizado. Por favor, inicia sesión nuevamente.';
    } else if (error.status === 500) {
      return 'Error interno del servidor. Intenta nuevamente más tarde.';
    } else {
      return 'Error desconocido al crear la encuesta. Intenta nuevamente.';
    }
  }

  goBack(): void {
    if (!this.isSubmitting) {
      this.router.navigate(['/surveys']);
    }
  }

  // Métodos para estilos dinámicos (actualizados para emojis)
  getQuestionCardClass(questionType: string): string {
    const baseClasses = 'border-l-4';
    switch(questionType) {
      case 'OPEN':
        return `${baseClasses} border-l-blue-500 bg-blue-50/30`;
      case 'SINGLE_CHOICE':
        return `${baseClasses} border-l-green-500 bg-green-50/30`;
      case 'MULTIPLE_CHOICE':
        return `${baseClasses} border-l-purple-500 bg-purple-50/30`;
      default:
        return `${baseClasses} border-l-gray-500 bg-gray-50/30`;
    }
  }

  getQuestionIconClass(questionType: string): string {
    switch(questionType) {
      case 'OPEN':
        return 'bg-blue-100 text-blue-600';
      case 'SINGLE_CHOICE':
        return 'bg-green-100 text-green-600';
      case 'MULTIPLE_CHOICE':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getQuestionIcon(questionType: string): string {
    switch(questionType) {
      case 'OPEN':
        return '💬'; // Emoji para pregunta abierta
      case 'SINGLE_CHOICE':
        return '🔘'; // Emoji para selección única
      case 'MULTIPLE_CHOICE':
        return '☑️'; // Emoji para selección múltiple
      default:
        return '❓'; // Emoji por defecto
    }
  }

  getQuestionTypeBadgeClass(questionType: string): string {
    switch(questionType) {
      case 'OPEN':
        return 'bg-blue-100 text-blue-800';
      case 'SINGLE_CHOICE':
        return 'bg-green-100 text-green-800';
      case 'MULTIPLE_CHOICE':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getQuestionTypeLabel(questionType: string): string {
    switch(questionType) {
      case 'OPEN':
        return 'Respuesta Abierta';
      case 'SINGLE_CHOICE':
        return 'Selección Única';
      case 'MULTIPLE_CHOICE':
        return 'Selección Múltiple';
      default:
        return 'Desconocido';
    }
  }
}
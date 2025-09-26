import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormArray, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SurveyClientService } from '../client/suveryService';
import { CommonModule } from '@angular/common';
import { CreateSurveyRequest } from '../model/createSurveyRequest.model';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-survey-edit',
  templateUrl: './templates/survey-edit.component.html',
})
export class SurveyEditComponent implements OnInit {
  surveyForm!: FormGroup;
  isSubmitting = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  surveyId!: number;
  isLoading = true;

  constructor(
    private fb: FormBuilder,
    private surveyService: SurveyClientService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.surveyId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.surveyId) {
      this.loadSurvey(this.surveyId);
    } else {
      this.errorMessage = 'ID de encuesta inválido';
      this.isLoading = false;
    }
  }

  get questions(): FormArray {
    return this.surveyForm.get('questions') as FormArray;
  }

  getOptions(qIndex: number): FormArray {
    return this.questions.at(qIndex).get('options') as FormArray;
  }

  loadSurvey(id: number): void {
    this.isLoading = true;
    this.surveyService.getSurveyById(id).subscribe({
      next: (survey) => {
        this.initializeForm(survey);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando encuesta:', err);
        this.errorMessage = 'No se pudo cargar la encuesta';
        this.isLoading = false;
      }
    });
  }

  initializeForm(survey: any): void {
    this.surveyForm = this.fb.group({
      title: [survey.title || '', [Validators.required, Validators.minLength(3)]],
      description: [survey.description || ''],
      active: [survey.active !== false],
      questions: this.fb.array([], Validators.required)
    });

    // Limpiar preguntas previas y agregar las existentes
    this.questions.clear();

    if (survey.questions && survey.questions.length > 0) {
      survey.questions.forEach((q: any) => {
        this.addExistingQuestion(q);
      });
    } else {
      // Si no hay preguntas, agregar una por defecto
      this.addQuestion();
    }
  }

  addExistingQuestion(question: any): void {
    const questionGroup = this.fb.group({
      text: [question.text || '', [Validators.required, Validators.minLength(1)]],
      type: [question.type || 'OPEN', Validators.required],
      options: this.fb.array([])
    });

    // Agregar opciones existentes si las hay
    if (question.options && question.options.length > 0) {
      question.options.forEach((opt: any) => {
        this.addExistingOption(this.questions.length, opt);
      });
    }

    this.questions.push(questionGroup);
  }

  addExistingOption(qIndex: number, option: any): void {
    const optionGroup = this.fb.group({
      text: [option.text || '', [Validators.required, Validators.minLength(1)]],
    });

    this.getOptions(qIndex).push(optionGroup);
  }

  addQuestion(): void {
    const newQuestion = this.fb.group({
      text: ['', [Validators.required, Validators.minLength(1)]],
      type: ['OPEN', Validators.required],
      options: this.fb.array([]),
    });

    this.questions.push(newQuestion);
  }

  removeQuestion(index: number): void {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    } else {
      this.showError('Debe haber al menos una pregunta en la encuesta');
    }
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

  private showError(message: string): void {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = null, 3000);
  }

  onSubmit(): void {
    if (this.surveyForm.valid) {
      this.isSubmitting = true;
      this.successMessage = null;
      this.errorMessage = null;

      const request: CreateSurveyRequest = this.surveyForm.value;

      this.surveyService.updateSurvey(this.surveyId, request).subscribe({
        next: (res) => {
          console.log('Encuesta actualizada:', res);
          this.isSubmitting = false;
          this.successMessage = '✅ Encuesta actualizada exitosamente';

          setTimeout(() => {
            this.router.navigate(['/surveys']);
          }, 2000);
        },
        error: (err) => {
          console.error('Error al actualizar encuesta:', err);
          this.isSubmitting = false;
          this.errorMessage = this.getErrorMessage(err);
        },
      });
    } else {
      this.showError('Por favor, completa todos los campos requeridos correctamente');
      this.surveyForm.markAllAsTouched();
    }
  }

  deleteSurvey(): void {
    if (confirm('⚠️ ¿Estás seguro de que deseas eliminar esta encuesta? Esta acción no se puede deshacer.')) {
      this.isSubmitting = true;
      this.surveyService.deleteSurvey(this.surveyId).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = '🗑️ Encuesta eliminada exitosamente';

          setTimeout(() => {
            this.router.navigate(['/surveys']);
          }, 1500);
        },
        error: (err) => {
          console.error('Error al eliminar encuesta:', err);
          this.isSubmitting = false;
          this.errorMessage = this.getErrorMessage(err);
        }
      });
    }
  }

  private getErrorMessage(error: any): string {
    if (error.status === 400) {
      return 'Error en los datos enviados. Verifica la información.';
    } else if (error.status === 401) {
      return 'No autorizado. Por favor, inicia sesión nuevamente.';
    } else if (error.status === 404) {
      return 'La encuesta no fue encontrada.';
    } else if (error.status === 500) {
      return 'Error interno del servidor. Intenta nuevamente más tarde.';
    } else {
      return 'Error desconocido. Intenta nuevamente.';
    }
  }

  goBack(): void {
    this.router.navigate(['/surveys']);
  }
}
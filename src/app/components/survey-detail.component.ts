import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SurveyClientService } from '../client/suveryService';
import { SurveyResponse } from '../model/suveryResponse.model';
import { SurveyResponseRequest } from '../model/suvery-anwser.model';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-survey-detail',
  templateUrl: './templates/survey-detail.component.html',

  imports: [CommonModule, ReactiveFormsModule],
})
export class SurveyDetailComponent implements OnInit {
  survey?: SurveyResponse;
  loading = true;
  error?: string;
  form?: FormGroup;
  isSubmitting = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private surveyService: SurveyClientService,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'ID de encuesta inválido';
      this.loading = false;
      return;
    }

    this.surveyService.getSurveyById(id).subscribe({
      next: (resp) => {
        this.survey = resp;
        this.buildForm();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar encuesta:', err);
        this.error = 'Error al cargar la encuesta';
        this.loading = false;
        this.showError('No se pudo cargar la encuesta. Intenta nuevamente.');
      },
    });
  }

  buildForm() {
    if (!this.survey) return;

    this.form = this.fb.group({
      answers: this.fb.array(
        this.survey.questions!.map((q) => {
          switch (q.type) {
            case 'OPEN':
              return this.fb.group({
                questionId: [q.id],
                textAnswer: ['', Validators.required],
                selectedOptionId: [null],
                selectedOptionIds: [[]],
                selectedOptionTexts: [[]], // 👈 nuevo
              });

            case 'SINGLE_CHOICE':
              return this.fb.group({
                questionId: [q.id],
                textAnswer: [null],
                selectedOptionId: [null, Validators.required],
                selectedOptionIds: [[]],
                selectedOptionTexts: [[]], // 👈 nuevo
              });

            case 'MULTIPLE_CHOICE':
              return this.fb.group({
                questionId: [q.id],
                textAnswer: [null],
                selectedOptionId: [null],
                selectedOptionIds: this.fb.control([], Validators.required),
                selectedOptionTexts: this.fb.control([], Validators.required), // 👈 nuevo
              });

            default:
              return this.fb.group({});
          }
        })
      ),
    });
  }


  get answersFormArray(): FormArray<FormGroup> {
    return this.form!.get('answers') as FormArray<FormGroup>;
  }

  onCheckboxChange(event: Event, qIndex: number, optionText: string) {
    const checkbox = event.target as HTMLInputElement;

    const selectedIds = this.answersFormArray.at(qIndex).get('selectedOptionIds')?.value || [];
    const selectedTexts = this.answersFormArray.at(qIndex).get('selectedOptionTexts')?.value || [];

    if (checkbox.checked) {
      selectedIds.push(Number(checkbox.value));
      selectedTexts.push(optionText);
    } else {
      const idxId = selectedIds.indexOf(Number(checkbox.value));
      if (idxId >= 0) selectedIds.splice(idxId, 1);

      const idxTxt = selectedTexts.indexOf(optionText);
      if (idxTxt >= 0) selectedTexts.splice(idxTxt, 1);
    }

    this.answersFormArray.at(qIndex).get('selectedOptionIds')?.setValue(selectedIds);
    this.answersFormArray.at(qIndex).get('selectedOptionTexts')?.setValue(selectedTexts);

    this.answersFormArray.at(qIndex).get('selectedOptionIds')?.markAsTouched();
    this.answersFormArray.at(qIndex).get('selectedOptionTexts')?.markAsTouched();
  }

  onRadioChange(qIndex: number, optionId: number, optionText: string) {
    this.answersFormArray.at(qIndex).get('selectedOptionId')?.setValue(optionId);
    this.answersFormArray.at(qIndex).get('selectedOptionTexts')?.setValue([optionText]);
  }


 submit() {
  if (!this.form || !this.survey) return;

  if (this.form.invalid) {
    this.form.markAllAsTouched();
    this.showError('Por favor, completa todas las preguntas requeridas.');
    return;
  }

  this.isSubmitting = true;
  this.successMessage = null;
  this.errorMessage = null;

  // Transformar respuestas
  const answers = this.form.value.answers.map((a: any) => {
    const question = this.survey!.questions!.find(q => q.id === a.questionId);

    let selectedOptionText: string | undefined = undefined;
    let selectedOptionTexts: string[] | undefined = undefined;

    if (question?.type === 'SINGLE_CHOICE' && a.selectedOptionId) {
      const opt = question.options?.find(o => o.id === a.selectedOptionId);
      selectedOptionText = opt?.text;
    }

    if (question?.type === 'MULTIPLE_CHOICE' && a.selectedOptionIds?.length > 0) {
      selectedOptionTexts = question.options
        ?.filter(o => a.selectedOptionIds.includes(o.id))
        .map(o => o.text) || [];
    }

    return {
      ...a,
      selectedOptionText,
      selectedOptionTexts
    };
  });

  const request: SurveyResponseRequest = {
    id: undefined, // lo puede generar el backend, o aquí si ya tienes un UUID
    surveyId: this.survey.id,
    answers
  };

  this.surveyService.createSurveyResponse(request).subscribe({
    next: () => {
      this.isSubmitting = false;
      this.showSuccess('¡Tus respuestas han sido enviadas con éxito!');
      
      setTimeout(() => {
        this.router.navigate(['/surveys']);
      }, 2000);
    },
    error: (err) => {
      console.error('Error al enviar respuestas:', err);
      this.isSubmitting = false;
      this.showError(this.getErrorMessage(err));
    },
  });
}


  private showSuccess(message: string) {
    this.successMessage = message;
    setTimeout(() => this.successMessage = null, 5000);
  }

  private showError(message: string) {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = null, 5000);
  }

  private getErrorMessage(error: any): string {
    if (error.status === 400) {
      return 'Error en los datos enviados. Verifica tus respuestas.';
    } else if (error.status === 401) {
      return 'No autorizado. Por favor, inicia sesión nuevamente.';
    } else if (error.status === 404) {
      return 'La encuesta no fue encontrada.';
    } else if (error.status === 500) {
      return 'Error interno del servidor. Intenta nuevamente más tarde.';
    } else {
      return 'Error desconocido al enviar las respuestas. Intenta nuevamente.';
    }
  }

  getQuestionTypeClass(questionType: string): string {
    switch (questionType) {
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
    switch (questionType) {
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

  editSurvey() {
    if (this.survey) {
      this.router.navigate(['/surveys', this.survey.id, 'edit']);
    }
  }

  viewResults() {
    if (this.survey) {
      this.router.navigate(['/surveys', this.survey.id, 'results']);
    }
  }

  goBack(): void {
    this.router.navigate(['/surveys']);
  }
}
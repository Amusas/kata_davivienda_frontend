import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SurveyClientService } from '../client/suveryService';
import { SurveyResponse } from '../model/suveryResponse.model';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-survey-list',
  standalone: true,
  imports: [CommonModule],
  styleUrl: './styles/survey-list.component.css',
  templateUrl: './templates/survey-list.component.html',
})
export class SurveyListComponent implements OnInit {
  surveys: SurveyResponse[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private surveyClient: SurveyClientService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSurveys();
  }

  loadSurveys() {
    this.loading = true;
    this.error = null;

    this.surveyClient.getSurveys()
      .pipe(
        catchError(err => {
          this.error = 'Error al cargar encuestas';
          console.error(err);
          return of([]);
        })
      )
      .subscribe(data => {
        this.surveys = data;
        this.loading = false;
      });
  }

  onSurveyClick(survey: SurveyResponse) {
    if (survey.published) {
      // Navegar a la vista pública de la encuesta
      this.router.navigate(['/surveys', survey.id]);
    }
  }

  onAddSurvey() {
    // Navegar al formulario de creación de encuesta
    this.router.navigate(['/surveys/new']);
  }

  onViewPublishedSurvey(survey: SurveyResponse, event: Event) {
    event.stopPropagation(); // Prevenir que se active el click de la tarjeta
    
    if (survey.published) {
      // Abrir en nueva pestaña la vista pública
      window.open(`/surveys/${survey.id}`, '_blank');
    }
  }

  

  reloadSurveys() {
    this.loadSurveys();
  }
}
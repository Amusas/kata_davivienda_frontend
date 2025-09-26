import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SurveyClientService } from '../client/suveryService';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  standalone: true,
  selector: 'app-survey-results',
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './templates/survey-results.component.html',
})
export class SurveyResultsComponent implements OnInit {
  surveyId!: number;
  loading = true;
  error?: string;
  responses: any[] = [];
  survey: any;

  charts: {
    question: string;
    labels: string[];
    data: number[];
    type: string;
  }[] = [];

  openAnswers: {
    question: string;
    answers: string[];
  }[] = [];

  // Opciones de gráficos
  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const data = context.dataset.data as number[];
            const total = data.reduce((a, b) => a + b, 0);
            const value = context.parsed.y;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${context.label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const data = context.dataset.data as number[];
            const total = data.reduce((a, b) => a + b, 0);
            const value = context.parsed;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${context.label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private surveyService: SurveyClientService
  ) {}

  ngOnInit(): void {
    this.surveyId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadSurveyAndResponses();
  }

  loadSurveyAndResponses() {
    this.surveyService.getSurveyById(this.surveyId).subscribe({
      next: (survey) => {
        this.survey = survey;
        this.loadResponses();
      },
      error: (err) => {
        console.error('Error cargando encuesta:', err);
        this.error = 'No se pudo cargar la encuesta';
        this.loading = false;
      },
    });
  }

  loadResponses() {
    this.surveyService.getSurveyResponsesBySurveyId(this.surveyId).subscribe({
      next: (resp) => {
        this.responses = resp;
        this.buildCharts(this.responses);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando resultados:', err);
        this.error = 'No se pudieron cargar los resultados';
        this.loading = false;
      },
    });
  }

  buildCharts(responses: any[]) {
    this.charts = [];
    this.openAnswers = [];

    if (!this.survey?.questions) return;

    this.survey.questions.forEach((question: any) => {
      const questionId = question.id;
      const questionText = question.text;
      const questionType = question.type;

      const questionResponses = responses.flatMap(response => 
        response.answers?.filter((ans: any) => ans.questionId === questionId) || []
      );

      if (questionType === 'OPEN') {
        const textAnswers = questionResponses
          .map((ans: any) => ans.textAnswer)
          .filter((text: string) => text && text.trim() !== '');

        if (textAnswers.length > 0) {
          this.openAnswers.push({
            question: questionText,
            answers: textAnswers
          });
        }
      } else {
        const options = question.options || [];
        const counts = new Array(options.length).fill(0);
        
        questionResponses.forEach((ans: any) => {
          if (questionType === 'SINGLE_CHOICE' && ans.selectedOptionId) {
            const optionIndex = options.findIndex((opt: any) => opt.id === ans.selectedOptionId);
            if (optionIndex !== -1) {
              counts[optionIndex]++;
            }
          } else if (questionType === 'MULTIPLE_CHOICE' && ans.selectedOptionIds) {
            ans.selectedOptionIds.forEach((optionId: number) => {
              const optionIndex = options.findIndex((opt: any) => opt.id === optionId);
              if (optionIndex !== -1) {
                counts[optionIndex]++;
              }
            });
          }
        });

        const labels = options.map((opt: any) => opt.text);
        const data = counts;

        this.charts.push({
          question: questionText,
          labels: labels,
          data: data,
          type: questionType
        });
      }
    });
  }

  getTotalResponses(): number {
    return this.responses.length;
  }

  getResponseRate(): number {
    return this.responses.length;
  }

  getTotalChartResponses(data: number[]): number {
    return data.reduce((sum, value) => sum + value, 0);
  }

  getPercentage(value: number, data: number[]): number {
    const total = this.getTotalChartResponses(data);
    return total > 0 ? (value / total) * 100 : 0;
  }

  goBack() {
    this.router.navigate(['/surveys', this.surveyId]);
  }
}
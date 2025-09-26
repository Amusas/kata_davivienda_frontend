import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SurveyResponse } from '../model/suveryResponse.model';
import { CreateSurveyRequest } from '../model/createSurveyRequest.model';
import { SurveyResponseRequest } from '../model/suvery-anwser.model';

@Injectable({
  providedIn: 'root',
})
export class SurveyClientService {
  private baseUrl = 'http://localhost:8080/api/v1/admin/surveys';

  constructor(private http: HttpClient) {}

  getSurveys(): Observable<SurveyResponse[]> {
    // includeQuestions = false
    return this.http.get<SurveyResponse[]>(`${this.baseUrl}?includeQuestions=false`);
  }

  createSurvey(request: CreateSurveyRequest): Observable<SurveyResponse> {
    return this.http.post<SurveyResponse>(this.baseUrl, request);
  }

  updateSurvey(id: number, request: CreateSurveyRequest) {
    return this.http.put<any>(`${this.baseUrl}/${id}`, request);
  }

  deleteSurvey(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // src/app/client/surveyService.ts
  getSurveyById(id: number): Observable<SurveyResponse> {
    return this.http.get<SurveyResponse>(`${this.baseUrl}/${id}?includeQuestions=true`);
  }

  createSurveyResponse(request: any): Observable<SurveyResponseRequest> {
    return this.http.post<SurveyResponseRequest>(`http://localhost:8080/api/v1/admin/survey-responses`, request);
  }

  // 🔹 Listar respuestas de una encuesta (para resultados)
  getSurveyResponsesBySurveyId(surveyId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `http://localhost:8080/api/v1/admin/survey-responses/survey/${surveyId}`
    );
  }


}

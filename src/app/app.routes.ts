import { Routes } from '@angular/router';
import { LoginComponent } from './LoginComponent';
import { SurveyListComponent } from './components/survey-list.component';
import { SurveyCreateComponent } from './components/survey-create.component';
import { SurveyDetailComponent } from './components/survey-detail.component';
import { SurveyResultsComponent } from './components/survey-results.component';
import { SurveyEditComponent } from './components/survey-edit.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' }, // ✅ pathMatch necesario
  { path: 'login', component: LoginComponent },          // Login debe ser standalone
  { path: 'surveys', component: SurveyListComponent },
  { path: 'surveys/new', component: SurveyCreateComponent}, // SurveyListComponent debe ser standalone
  { path: 'surveys/:id', component: SurveyDetailComponent },
  { path: 'surveys/:id/results', component: SurveyResultsComponent },
  { path: 'surveys/:id/edit', component: SurveyEditComponent },

];

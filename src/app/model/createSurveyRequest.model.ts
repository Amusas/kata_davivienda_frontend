export interface OptionDto {
  id?: number;
  text: string;
}

export interface QuestionDto {
  id?: number;
  text: string;
  type: string; // "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "OPEN"
  options: OptionDto[];
}

export interface CreateSurveyRequest {
  title: string;
  description?: string;
  active: boolean;
  questions: QuestionDto[];
}


export interface SurveyResponse {
  id: number;
  title: string;
  description: string;
  published: boolean;
  created_at: string;
  questions_count: number;
  can_be_answered: boolean;
  questions?: QuestionDto[] | null; // ← puede ser nulo u omitido
}

// question.model.ts
export interface QuestionDto {
  id: number;
  text: string;
  type: string; // "OPEN" | "SINGLE_CHOICE" | "MULTIPLE_CHOICE"
  options?: OptionDto[] | null;
}

export interface OptionDto {
  id: number;
  text: string;
}




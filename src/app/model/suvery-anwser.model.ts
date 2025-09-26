export interface SurveyResponseRequest {
  id?: number;                  // ✅ id de la submission
  surveyId: number;
  answers: AnswerRequestDto[];
}

export interface AnswerRequestDto {
  questionId: number;
  textAnswer?: string;
  selectedOptionId?: number;
  selectedOptionText?: string;   // ✅ nuevo campo
  selectedOptionIds?: number[];
  selectedOptionTexts?: string[]; // ✅ nuevo campo
}

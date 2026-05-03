/** Client-safe types + pagination defaults for admin survey responses (no server imports). */

export const ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE = 10;
export const ADMIN_SURVEY_RESPONSES_MAX_PAGE_SIZE = 50;

export type AdminSurveyQAPair = {
  questionTitle: string;
  answerDisplay: string;
};

export type AdminSurveySubmissionDto = {
  id: string | null;
  createdAt: string | null;
  submittedAt: string;
  source: string;
  qa: AdminSurveyQAPair[];
};

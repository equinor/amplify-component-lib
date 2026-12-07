import { QuestionType, QuestionVm } from '@equinor/subsurface-app-management';

// TODO: drop the isOptional intersection once subsurface-app-management exposes it on QuestionVm
type QuestionBase = Pick<QuestionVm, 'questionId' | 'questionText'> & {
  isOptional?: boolean;
};

export type FreeTextQuestion = QuestionBase & {
  type: QuestionType.TEXT;
};

export type ChoiceQuestion = QuestionBase & {
  type: QuestionType.CHOICE;
  multipleChoiceVm: NonNullable<QuestionVm['multipleChoiceVm']>;
};

export type LinearScaleQuestion = QuestionBase & {
  type: QuestionType.LINEAR_SCALE;
  linearScaleVm: NonNullable<QuestionVm['linearScaleVm']>;
};

import { FC, useState } from 'react';

import { Typography } from '@equinor/eds-core-react';
import { QuestionType, SurveyType } from '@equinor/subsurface-app-management';

import { useSurvey } from '../hooks/useSurvey';
import { SurveyQuestion } from './SurveyQuestion/SurveyQuestion';
import { Content, QuestionHeader } from './SurveyDialog.styles';
import { SurveyProgress } from './SurveyProgress';
import { UmuxDialog } from './UmuxDialog';
import { colors } from 'src/atoms';
import { Dialog, type DialogProps } from 'src/molecules/Dialog/Dialog';

export const SurveyDialog: FC = () => {
  const {
    activeSurvey,
    activeQuestionIndex,
    setActiveQuestionIndex,
    cancelSurvey,
    hideSurvey,
    answerQuestion,
    skipQuestion,
    currentAnswer,
    setCurrentAnswer,
    isCancelled,
  } = useSurvey();
  const [isAnswering, setIsAnswering] = useState(false);

  if (!activeSurvey || activeQuestionIndex === undefined || isCancelled)
    return null;

  const currentQuestion = activeSurvey.questions[activeQuestionIndex];
  // The API can't clear a saved answer, so only unanswered optional questions can be skipped
  const canSkip = currentQuestion.isOptional && !currentQuestion.answer;

  const isAnswerEmpty = () => {
    if (!currentAnswer) return true;

    switch (currentQuestion.type) {
      case QuestionType.CHOICE:
        return (
          !currentAnswer.selectedOptionIds ||
          currentAnswer.selectedOptionIds.length === 0
        );
      case QuestionType.LINEAR_SCALE:
        return currentAnswer.numericAnswer === undefined;
      case QuestionType.TEXT:
        return (
          !currentAnswer.textAnswer || currentAnswer.textAnswer.trim() === ''
        );
    }
  };

  const isAnswerInvalid = () => {
    const selectedCount = currentAnswer?.selectedOptionIds?.length ?? 0;
    const exceedsMaxSelectable =
      currentQuestion.type === QuestionType.CHOICE &&
      /* v8 ignore next 2 */
      selectedCount >
        (currentQuestion.multipleChoiceVm?.maxSelectableOptions ?? 0);

    return isAnswerEmpty() || exceedsMaxSelectable;
  };

  const handleAnswer = async () => {
    setIsAnswering(true);
    try {
      if (canSkip && isAnswerEmpty()) {
        await skipQuestion();
        return;
      }
      await answerQuestion({
        ...currentAnswer,
        selectedOptionIds: currentAnswer?.selectedOptionIds ?? [],
      });
    } finally {
      setIsAnswering(false);
    }
  };

  const disabledNextAction = () =>
    canSkip && isAnswerEmpty() ? false : isAnswerInvalid();

  const handleOnBack = () => {
    if (activeQuestionIndex === 0) {
      cancelSurvey();
      return;
    }
    const previousAnswer =
      activeSurvey.questions[activeQuestionIndex - 1].answer;

    setActiveQuestionIndex(activeQuestionIndex - 1);
    // Skipped optional questions have no previous answer
    setCurrentAnswer(
      previousAnswer && {
        id: activeSurvey.questions[activeQuestionIndex - 1].questionId,
        ...previousAnswer,
      }
    );
  };

  const defaultActions: DialogProps['actions'] = [
    {
      text: activeQuestionIndex === 0 ? 'Maybe later' : 'Back',
      variant: 'ghost',
      onClick: handleOnBack,
    },
    {
      text:
        activeQuestionIndex === 0
          ? 'Get started'
          : activeQuestionIndex === activeSurvey.questions.length - 1
            ? 'Complete'
            : 'Next',
      disabled: disabledNextAction(),
      onClick: handleAnswer,
      isLoading: isAnswering,
    },
  ];

  if (activeSurvey.surveyType === SurveyType.UMUX) {
    return <UmuxDialog />;
  }

  return (
    <Dialog
      open
      width={650}
      title={activeSurvey.title}
      onClose={cancelSurvey}
      actions={
        activeQuestionIndex === 0
          ? [
              {
                text: 'Do not show me this again',
                variant: 'ghost',
                onClick: hideSurvey,
                position: 'left',
              },
              ...defaultActions,
            ]
          : defaultActions
      }
    >
      <Content>
        <SurveyProgress />
        <QuestionHeader>
          <Typography variant="body_short_bold">
            {currentQuestion.questionText}
          </Typography>
          {currentQuestion.isOptional && (
            <Typography
              color={colors.text.static_icons__tertiary.rgba}
              variant="meta"
            >
              (Optional)
            </Typography>
          )}
        </QuestionHeader>
        <SurveyQuestion />
      </Content>
    </Dialog>
  );
};

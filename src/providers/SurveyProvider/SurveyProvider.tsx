import {
  createContext,
  Dispatch,
  FC,
  ReactElement,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  AnswerQuestionCommandDto,
  useActiveSurvey,
  useAnswerQuestionActiveSurvey,
  useCompleteActiveSurvey,
  useRespondActiveSurvey,
  UserSurveyVm,
} from '@equinor/subsurface-app-management';

import { SurveyDialog } from './SurveyDialog/SurveyDialog';
import { useConfetti } from 'src/providers/ConfettiProvider/ConfettiProvider';
import { useToasts } from 'src/providers/ToastProvider/ToastProvider';

export interface SurveyContextType {
  activeSurvey?: UserSurveyVm | null | undefined;
  activeQuestionIndex?: number;
  setActiveQuestionIndex: Dispatch<SetStateAction<number | undefined>>;
  answerQuestion: (
    answer: Omit<AnswerQuestionCommandDto, 'id'>
  ) => Promise<void>;
  skipQuestion: () => Promise<void>;
  currentAnswer?: AnswerQuestionCommandDto;
  setCurrentAnswer: Dispatch<
    SetStateAction<AnswerQuestionCommandDto | undefined>
  >;
  cancelSurvey: () => void;
  hideSurvey: () => void;
  isCancelled: boolean;
  completeSurvey: () => void;
}

export const SurveyContext = createContext<SurveyContextType | undefined>(
  undefined
);

interface SurveyProviderProps {
  children: ReactElement;
}

/**
 * @description - Survey provider, assumes you also have ToastProvider and ConfettiProvider in your app.
 */
export const SurveyProvider: FC<SurveyProviderProps> = ({ children }) => {
  const { showToast } = useToasts();
  const { shower } = useConfetti();
  const { data: activeSurvey } = useActiveSurvey();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<
    number | undefined
  >(0);
  const [currentAnswer, setCurrentAnswer] = useState<
    AnswerQuestionCommandDto | undefined
  >(undefined);
  const [isCancelled, setIsCancelled] = useState(false);
  const initializedQuestionIndex = useRef<string | undefined>(undefined);
  const { mutateAsync: respondActiveSurvey } = useRespondActiveSurvey();
  const { mutateAsync: answerQuestion } = useAnswerQuestionActiveSurvey();
  const { mutate: completeSurvey } = useCompleteActiveSurvey();

  useEffect(() => {
    if (
      activeSurvey &&
      initializedQuestionIndex.current !== activeSurvey.surveyId.value
    ) {
      initializedQuestionIndex.current = activeSurvey.surveyId.value;
      const questionIndex = activeSurvey.questions.findIndex(
        (question) => question.answer === undefined
      );
      setActiveQuestionIndex(questionIndex >= 0 ? questionIndex : 0);
    }
  }, [activeSurvey]);

  const handleCompleteSurvey = (surveyResponseId?: string) => {
    const responseId =
      surveyResponseId ?? activeSurvey?.surveyResponseId?.value;
    if (!activeSurvey || !responseId) return;

    completeSurvey(responseId);

    showToast({
      variant: 'success',
      title: 'Survey completed',
      description: 'Thanks for helping us improve!',
      duration: 5,
    });

    /* v8 ignore start */
    if (activeSurvey.showConfettiOnComplete) {
      shower({
        mode: 'shower',
        shapes: ['square'],
        duration: 5000,
      });
    }
    /* v8 ignore end */
  };

  const getActiveQuestion = () => {
    if (
      !activeSurvey ||
      activeQuestionIndex === undefined ||
      !activeSurvey.questions[activeQuestionIndex]
    ) {
      throw new Error('No active survey or question to answer');
    }
    return { survey: activeSurvey, index: activeQuestionIndex };
  };

  const getSurveyResponseId = async (survey: UserSurveyVm) => {
    const existingId = survey.surveyResponseId?.value;
    if (existingId !== undefined) return existingId;

    const data = await respondActiveSurvey({
      surveyId: survey.surveyId,
      optOut: false,
    });
    return data.value;
  };

  const goToNextQuestion = (
    survey: UserSurveyVm,
    index: number,
    surveyResponseId: string
  ) => {
    if (index + 1 < survey.questions.length) {
      setActiveQuestionIndex(index + 1);
    } else {
      setActiveQuestionIndex(undefined);
      handleCompleteSurvey(surveyResponseId);
    }
  };

  const handleAnswerQuestion = async (
    answer: Omit<AnswerQuestionCommandDto, 'id'>
  ) => {
    const { survey, index } = getActiveQuestion();
    const surveyResponseId = await getSurveyResponseId(survey);

    await answerQuestion({
      /* v8 ignore next */
      surveyResponseId: surveyResponseId ?? '',
      body: {
        id: survey.questions[index].questionId,
        ...answer,
      },
    });

    setCurrentAnswer(undefined);
    goToNextQuestion(survey, index, surveyResponseId);
  };

  // Optional questions can be left unanswered; the response must still exist so the survey can complete
  const handleSkipQuestion = async () => {
    const { survey, index } = getActiveQuestion();
    const surveyResponseId = await getSurveyResponseId(survey);

    setCurrentAnswer(undefined);
    goToNextQuestion(survey, index, surveyResponseId);
  };

  const handleCancelSurvey = () => {
    setActiveQuestionIndex(undefined);
    setIsCancelled(true);
  };

  const handleHideSurvey = () => {
    if (!activeSurvey) return;
    setActiveQuestionIndex(undefined);
    respondActiveSurvey({
      surveyId: activeSurvey.surveyId,
      optOut: true,
    });
  };

  return (
    <SurveyContext.Provider
      value={{
        activeSurvey,
        activeQuestionIndex,
        setActiveQuestionIndex,
        answerQuestion: handleAnswerQuestion,
        skipQuestion: handleSkipQuestion,
        cancelSurvey: handleCancelSurvey,
        hideSurvey: handleHideSurvey,
        currentAnswer,
        setCurrentAnswer,
        isCancelled,
        completeSurvey: () => handleCompleteSurvey(),
      }}
    >
      {children}
      <SurveyDialog />
    </SurveyContext.Provider>
  );
};

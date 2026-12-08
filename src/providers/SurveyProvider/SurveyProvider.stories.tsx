import {
  AnswerId,
  QuestionType,
  SurveyResponseId,
  SurveyResponseStatus,
  SurveyType,
  UserSurveyVm,
} from '@equinor/subsurface-app-management';
import { faker } from '@faker-js/faker';
import { Meta, StoryObj } from '@storybook/react-vite';

import { useSurvey } from './hooks/useSurvey';
import { SurveyProvider } from './SurveyProvider';
import { ConfettiProvider, ToastProvider } from 'src/providers';

import { delay, http, HttpResponse } from 'msw';
import { expect, userEvent, waitFor } from 'storybook/test';

const meta: Meta<typeof SurveyProvider> = {
  title: 'Providers/SurveyProvider',
  component: SurveyProvider,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/xRWyfJ7Ee4CjcUs91RA0sx/%E2%9A%99%EF%B8%8F-SAM---Design?node-id=9408-25790&m=dev',
    },
  },
  args: {},
  tags: ['!autodocs'],
  decorators: (Story) => (
    <ToastProvider>
      <ConfettiProvider>
        <Story />
      </ConfettiProvider>
    </ToastProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof SurveyProvider>;

const surveyHandlers = [
  http.get('*/api/v1/Token/SamPortal', async () => {
    await delay('real');
    return HttpResponse.text(faker.string.nanoid());
  }),
  http.post('*/api/v1/surveys/:surveyId/survey/me', async () => {
    await delay('real');
    const surveyResponse: SurveyResponseId = {
      value: faker.string.uuid(),
    };
    return HttpResponse.json(surveyResponse);
  }),
  http.put('*/api/v1/surveys/:surveyResponseId/responses/me', async () => {
    await delay('real');
    const answerId: AnswerId = {
      value: faker.string.uuid(),
    };
    return HttpResponse.json(answerId);
  }),
  http.put(
    '*/api/v1/surveys/:surveyResponseId/responses/me/finalize',
    async () => {
      return HttpResponse.text('OK');
    }
  ),
];

const standardSurvey: UserSurveyVm = {
  surveyId: {
    value: 'someId',
  },
  surveyType: SurveyType.DEFAULT,
  status: SurveyResponseStatus.NOT_STARTED,
  applicationId: 'appId',
  title: 'This is a survey!',
  description: 'This survey is quite short',
  startAt: '2026-01-01',
  endAt: '2028-01-01',
  showConfettiOnComplete: false,
  questions: [
    {
      questionId: {
        value: 'textQuestion',
      },
      type: QuestionType.TEXT,
      order: 1,
      questionText: 'This is the question text',
      isOptional: false,
    },
    {
      questionId: { value: 'choiceQuestion' },
      type: QuestionType.CHOICE,
      questionText: 'Choose one please',
      isOptional: false,
      order: 2,
      multipleChoiceVm: {
        maxSelectableOptions: 1,
        options: [
          {
            id: { value: 'optionOne' },
            optionText: 'First option',
            order: 1,
          },
          {
            id: { value: 'optionTwo' },
            optionText: 'Second option',
            order: 2,
          },
          {
            id: { value: 'optionThree' },
            optionText: 'Third option',
            order: 3,
          },
        ],
      },
    },
    {
      questionId: { value: 'linearScaleQuestion' },
      type: QuestionType.LINEAR_SCALE,
      order: 3,
      questionText: 'Is this useful?',
      isOptional: false,
      linearScaleVm: {
        minValue: 1,
        minLabel: 'Strongly disagree',
        maxValue: 7,
        maxLabel: 'Strongly agree',
      },
    },
  ],
};

export const StandardSurvey: Story = {
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(standardSurvey)
        ),
      ],
    },
  },
};

export const TestStandard: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(standardSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas, step }) => {
    await step('Has expected content in the beginning', async () => {
      await expect(
        await canvas.findByText(standardSurvey.title)
      ).toBeInTheDocument();

      await expect(
        await canvas.findByText(standardSurvey.questions[0].questionText)
      ).toBeInTheDocument();

      await expect(
        await canvas.findByText(
          `Question 1 of ${standardSurvey.questions.length}`
        )
      ).toBeInTheDocument();

      await expect(await canvas.findByText('33%')).toBeInTheDocument();
      await expect(
        canvas.getByRole('button', { name: /do not show me this again/i })
      ).toBeInTheDocument();
      await expect(
        canvas.getByRole('button', { name: /maybe later/i })
      ).toBeInTheDocument();
      const getStartedButton = canvas.getByRole('button', {
        name: /get started/i,
      });
      await expect(getStartedButton).toBeInTheDocument();
      await expect(getStartedButton).toBeDisabled();
    });

    const textAnswer = 'This is my answer';
    await step('Write some text and start survey', async () => {
      const getStartedButton = canvas.getByRole('button', {
        name: /get started/i,
      });
      const textField = canvas.getByRole('textbox');

      await userEvent.type(textField, textAnswer, {
        delay: 10,
      });

      await expect(getStartedButton).toBeEnabled();

      await userEvent.click(getStartedButton);
    });

    await step(
      'Go back, verify that the text is still there, and click next',
      async () => {
        await expect(
          await canvas.findByText(
            standardSurvey.questions[1].questionText,
            undefined,
            {
              timeout: 1500,
            }
          )
        ).toBeInTheDocument();

        await userEvent.click(canvas.getByRole('button', { name: /back/i }));
        await expect(await canvas.findByRole('textbox')).toBeInTheDocument();
        await expect(await canvas.findByRole('textbox')).toHaveValue(
          textAnswer
        );
        await userEvent.click(
          canvas.getByRole('button', { name: /get started/i })
        );
      }
    );

    await step('Radio question and click next', async () => {
      await expect(
        await canvas.findByText(
          standardSurvey.questions[1].questionText,
          undefined,
          {
            timeout: 1500,
          }
        )
      ).toBeInTheDocument();

      for (const option of standardSurvey.questions[1].multipleChoiceVm
        ?.options ?? []) {
        await expect(
          canvas.getByRole('radio', { name: option.optionText })
        ).toBeInTheDocument();
      }

      await expect(canvas.queryByRole('checkbox')).not.toBeInTheDocument();

      const nextButton = canvas.getByRole('button', { name: /next/i });

      await expect(nextButton).toBeDisabled();

      // Select
      await userEvent.click(
        canvas.getByRole('radio', {
          name: standardSurvey.questions[1].multipleChoiceVm?.options?.at(0)!
            .optionText,
        })
      );
      // Selecting another option replaces the first
      await userEvent.click(
        canvas.getByRole('radio', {
          name: standardSurvey.questions[1].multipleChoiceVm?.options?.at(1)!
            .optionText,
        })
      );
      await expect(
        canvas.getByRole('radio', {
          name: standardSurvey.questions[1].multipleChoiceVm?.options?.at(0)!
            .optionText,
        })
      ).not.toBeChecked();
      await expect(
        canvas.getByRole('radio', {
          name: standardSurvey.questions[1].multipleChoiceVm?.options?.at(1)!
            .optionText,
        })
      ).toBeChecked();
      // Select first again
      await userEvent.click(
        canvas.getByRole('radio', {
          name: standardSurvey.questions[1].multipleChoiceVm?.options?.at(0)!
            .optionText,
        })
      );

      await expect(nextButton).toBeEnabled();

      await userEvent.click(nextButton);
    });

    await step('Linear scale question and complete', async () => {
      await expect(
        await canvas.findByText(standardSurvey.questions[2].questionText)
      ).toBeInTheDocument();
      await expect(
        canvas.getByText(standardSurvey.questions[2]!.linearScaleVm!.minLabel)
      ).toBeInTheDocument();
      await expect(
        canvas.getByText(standardSurvey.questions[2]!.linearScaleVm!.maxLabel)
      ).toBeInTheDocument();

      await userEvent.click(canvas.getAllByRole('radio')[0]);

      const completeButton = canvas.getByRole('button', { name: /complete/i });
      await expect(completeButton).toBeEnabled();

      await userEvent.click(completeButton);
    });

    await waitFor(() =>
      expect(canvas.queryByText(standardSurvey.title)).not.toBeInTheDocument()
    );
  },
};

const checkboxSurvey: UserSurveyVm = {
  ...standardSurvey,
  questions: [
    {
      questionId: { value: 'multiChoiceQuestion' },
      type: QuestionType.CHOICE,
      questionText: 'Choose up to two please',
      isOptional: false,
      order: 1,
      multipleChoiceVm: {
        maxSelectableOptions: 2,
        options: [
          { id: { value: 'optionOne' }, optionText: 'First option', order: 1 },
          {
            id: { value: 'optionTwo' },
            optionText: 'Second option',
            order: 2,
          },
          {
            id: { value: 'optionThree' },
            optionText: 'Third option',
            order: 3,
          },
        ],
      },
    },
  ],
};

export const TestCheckboxQuestion: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(checkboxSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(checkboxSurvey.questions[0].questionText)
    ).toBeInTheDocument();

    await expect(canvas.queryByRole('radio')).not.toBeInTheDocument();
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(3);

    const first = canvas.getByRole('checkbox', { name: 'First option' });
    const second = canvas.getByRole('checkbox', { name: 'Second option' });
    const third = canvas.getByRole('checkbox', { name: 'Third option' });
    const startButton = canvas.getByRole('button', {
      name: /complete|get started/i,
    });

    await expect(startButton).toBeDisabled();

    await userEvent.click(first);
    await userEvent.click(second);
    await expect(first).toBeChecked();
    await expect(second).toBeChecked();
    // Max selectable options reached
    await expect(third).toBeDisabled();
    await expect(startButton).toBeEnabled();

    await userEvent.click(first);
    await expect(first).not.toBeChecked();
    await expect(third).toBeEnabled();
  },
};

const umuxSurvey: UserSurveyVm = {
  title: 'Help us improve your experience',
  surveyId: { value: 'umuxSurveyId' },
  surveyType: SurveyType.UMUX,
  status: SurveyResponseStatus.NOT_STARTED,
  applicationId: 'appId',
  showConfettiOnComplete: true,
  description: 'UMUX survey',
  startAt: '2026-01-01',
  endAt: '2028-01-01',
  questions: [
    {
      type: QuestionType.LINEAR_SCALE,
      questionText: 'Acquire is easy to use.',
      isOptional: false,
      questionId: {
        value: 'someId',
      },
      order: 1,
      linearScaleVm: {
        minValue: 1,
        minLabel: 'Strongly disagree',
        maxValue: 7,
        maxLabel: 'Strongly agree',
      },
    },
    {
      type: QuestionType.LINEAR_SCALE,
      questionText: 'Acquire meets my needs.',
      isOptional: false,
      questionId: {
        value: 'someOtherId',
      },
      order: 2,
      linearScaleVm: {
        minValue: 1,
        minLabel: 'Strongly disagree',
        maxValue: 7,
        maxLabel: 'Strongly agree',
      },
    },
  ],
};

export const Umux: Story = {
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(umuxSurvey)
        ),
      ],
    },
  },
};

export const TestUmux: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(umuxSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(umuxSurvey.title)).toBeInTheDocument();

    const completeButton = canvas.getByRole('button', { name: /complete/i });
    await expect(completeButton).toBeDisabled();

    for (const question of umuxSurvey.questions) {
      const options = canvas.getAllByTestId(
        `range-radio-${question.questionId.value}`
      );
      await userEvent.click(options[0]);
    }

    await expect(completeButton).toBeEnabled();

    await userEvent.click(completeButton);

    await waitFor(
      () =>
        expect(canvas.queryByText(umuxSurvey.title)).not.toBeInTheDocument(),
      { timeout: 1500 }
    );
  },
};

export const TestMaybeLater: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(standardSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(standardSurvey.title)
    ).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: /maybe later/i }));

    await expect(
      canvas.queryByText(standardSurvey.title)
    ).not.toBeInTheDocument();
  },
};

export const TestDoNotShowMe: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(standardSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText(standardSurvey.title)
    ).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: /do not show me this again/i })
    );

    await expect(
      canvas.queryByText(standardSurvey.title)
    ).not.toBeInTheDocument();
  },
};

function NoActiveSurveyComponent() {
  const { cancelSurvey, hideSurvey, completeSurvey } = useSurvey();

  return (
    <div>
      <button onClick={cancelSurvey}>cancel</button>
      <button onClick={hideSurvey}>hide</button>
      <button onClick={completeSurvey}>complete</button>
    </div>
  );
}

export const TestNoActiveSurvey: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  decorators: (Story) => (
    <ToastProvider>
      <ConfettiProvider>
        <SurveyProvider>
          <Story />
        </SurveyProvider>
      </ConfettiProvider>
    </ToastProvider>
  ),
  render: NoActiveSurveyComponent,
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.text('No data', { status: 404 })
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: /hide/i }));
    await userEvent.click(canvas.getByRole('button', { name: /cancel/i }));
    await userEvent.click(canvas.getByRole('button', { name: /complete/i }));
    await expect(
      canvas.queryByText(/survey completed/i)
    ).not.toBeInTheDocument();

    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
  },
};

const optionalSurvey: UserSurveyVm = {
  ...standardSurvey,
  questions: [
    {
      ...standardSurvey.questions[0],
      isOptional: true,
    },
    standardSurvey.questions[1],
  ],
};

export const OptionalQuestionSurvey: Story = {
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(optionalSurvey)
        ),
      ],
    },
  },
};

export const TestOptionalQuestion: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(optionalSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas, step }) => {
    await step(
      'Optional question can be skipped without answering',
      async () => {
        await expect(
          await canvas.findByText('(Optional)', {}, { timeout: 5000 })
        ).toBeInTheDocument();
        const nextButton = canvas.getByRole('button', { name: /get started/i });
        await expect(nextButton).toBeEnabled();
        await userEvent.click(nextButton);
      }
    );

    await step('Moves on to the required question', async () => {
      await expect(
        await canvas.findByText(optionalSurvey.questions[1].questionText)
      ).toBeInTheDocument();
      await expect(canvas.queryByText('(Optional)')).not.toBeInTheDocument();
      await expect(
        canvas.getByRole('button', { name: /complete/i })
      ).toBeDisabled();
    });

    await step(
      'Going back to the skipped question keeps it unanswered',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: /back/i }));
        await expect(
          await canvas.findByText(optionalSurvey.questions[0].questionText)
        ).toBeInTheDocument();
        await expect(
          canvas.getByRole('button', { name: /get started/i })
        ).toBeEnabled();
      }
    );
  },
};

const onlyOptionalSurvey: UserSurveyVm = {
  ...optionalSurvey,
  questions: [optionalSurvey.questions[0]],
};

const recordedRequests: string[] = [];
const recordedResponseId = faker.string.uuid();

export const TestSkipOnlyOptionalQuestionCompletesSurvey: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  beforeEach: () => {
    recordedRequests.length = 0;
  },
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/v1/Token/SamPortal', () =>
          HttpResponse.text(faker.string.nanoid())
        ),
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(onlyOptionalSurvey)
        ),
        http.post('*/api/v1/surveys/:surveyId/survey/me', () => {
          recordedRequests.push('respond');
          return HttpResponse.json({ value: recordedResponseId });
        }),
        http.put('*/api/v1/surveys/:surveyResponseId/responses/me', () => {
          recordedRequests.push('answer');
          return HttpResponse.json({ value: faker.string.uuid() });
        }),
        http.put(
          '*/api/v1/surveys/:surveyResponseId/responses/me/finalize',
          ({ params }) => {
            recordedRequests.push(`finalize:${params.surveyResponseId}`);
            return HttpResponse.text('OK');
          }
        ),
      ],
    },
  },
  play: async ({ canvas, step }) => {
    await expect(
      await canvas.findByText('(Optional)', {}, { timeout: 5000 })
    ).toBeInTheDocument();

    await step('Skip the only question', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: /get started|next|finish/i })
      );
    });

    await step(
      'Response is created and finalized without an answer',
      async () => {
        await waitFor(() =>
          expect(recordedRequests).toEqual([
            'respond',
            `finalize:${recordedResponseId}`,
          ])
        );
      }
    );
  },
};

const answeredOptionalSurvey: UserSurveyVm = {
  ...optionalSurvey,
  surveyResponseId: { value: 'responseId' },
  questions: [
    {
      ...optionalSurvey.questions[0],
      answer: { answerId: { value: 'answerId' }, textAnswer: 'Saved answer' },
    },
    optionalSurvey.questions[1],
  ],
};

export const TestAnsweredOptionalQuestionCannotBeSkipped: Story = {
  tags: ['!dev', '!autodocs'],
  args: {},
  parameters: {
    msw: {
      handlers: [
        ...surveyHandlers,
        http.get(
          '*/api/v1/surveys/applications/:applicationName/me',
          async () => HttpResponse.json(answeredOptionalSurvey)
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: /back/i }, { timeout: 5000 })
    );

    const textField = await canvas.findByRole('textbox');
    await expect(textField).toHaveValue('Saved answer');
    await expect(
      canvas.getByRole('button', { name: /get started/i })
    ).toBeEnabled();

    await userEvent.clear(textField);
    await expect(
      canvas.getByRole('button', { name: /get started/i })
    ).toBeDisabled();
  },
};

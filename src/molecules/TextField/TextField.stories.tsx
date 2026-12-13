import { ChangeEvent, FormEvent, useEffect, useState } from 'react';

import { Button, Density, EdsProvider, Icon } from '@equinor/eds-core-react';
import {
  comment,
  comment_important,
  done,
  error_filled,
  info_circle,
  lock,
  search,
  thumbs_up,
  warning_filled,
} from '@equinor/eds-icons';
import { faker } from '@faker-js/faker';
import { Meta, StoryFn, StoryObj } from '@storybook/react-vite';

import { Theme } from 'src/atoms/enums/Theme';
import { TextField, TextFieldProps } from 'src/molecules/TextField/TextField';
import { LockedInputTooltip } from 'src/organisms/TopBar/Resources/Feedback/FeedbackForm/LockedInputTooltip';
import { Stack } from 'src/storybook';

import { expect, screen, userEvent, waitFor } from 'storybook/test';

const icons = {
  thumbs_up,
  warning_filled,
  error_filled,
  comment,
  done,
  comment_important,
};

Icon.add(icons);

const meta: Meta<typeof TextField> = {
  title: 'Molecules/TextField',
  component: TextField,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/fk8AI59x5HqPCBg4Nemlkl/%F0%9F%92%A0-Component-Library---Amplify?node-id=5362-141508&m=dev',
    },
    docs: {
      source: {
        excludeDecorators: true,
      },
    },
  },
  argTypes: {
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    variant: {
      control: 'radio',
      options: ['error', 'warning', 'success', 'dirty', undefined],
    },
    maxCharacters: {
      control: 'number',
    },
    explanation: {
      control: 'text',
    },
    inputIcon: {
      options: ['error', 'warning', 'success'],
      mapping: {
        error: [<Icon name="error_filled" key="error" size={18} />],
        warning: [<Icon name="warning_filled" key="warning" size={18} />],
        success: [<Icon name="thumbs_up" key="thumbs" size={18} />],
      },
      control: {
        type: 'select',
      },
      description:
        'Please note that the option list of icons is not complete, this selection is only for demo purposes',
    },
    helperIcon: {
      options: ['error', 'warning', 'success'],
      mapping: {
        error: [<Icon name="error_filled" key="error" size={16} />],
        warning: [<Icon name="warning_filled" key="warning" size={16} />],
        success: [<Icon name="thumbs_up" key="thumbs" size={16} />],
      },
      control: {
        type: 'select',
      },
      description:
        'Please note that the option list of icons is not complete, this selection is only for demo purposes',
    },
  },
};

export default meta;

type Story = StoryFn<typeof TextField>;

type StoryObject = StoryObj<typeof TextField>;

export const Introduction: Story = (args) => {
  return <TextField placeholder="Placeholder" {...args} />;
};

Introduction.bind({});
Introduction.args = {
  unit: 'unit',
  meta: 'meta',
  id: 'intro',
  label: 'Play with me',
  helperText: 'helper text',
};

export const Explanation: StoryObject = {
  args: {
    explanation: 'This is an explanation tooltip',
    label: 'Airport name',
    placeholder: 'Write an airport name',
  },
  play: async ({ canvas, args }) => {
    const icon = canvas.getByTestId('eds-icon-path');
    await userEvent.hover(icon);
    const tooltip = await screen.findByRole('tooltip');
    await expect(tooltip).toHaveTextContent(`${args.explanation}`);

    const darkMode =
      document.documentElement.getAttribute('data-theme') === Theme.DARK;
    const background = darkMode ? 'rgb(255, 255, 255)' : 'rgb(61, 61, 61)';
    const foreground = darkMode ? 'rgb(61, 61, 61)' : 'rgb(255, 255, 255)';
    await waitFor(() => {
      expect(getComputedStyle(tooltip).backgroundColor).toBe(background);
      expect(getComputedStyle(tooltip).color).toBe(foreground);
      expect(getComputedStyle(tooltip, '::before').backgroundColor).toBe(
        background
      );
    });
    await userEvent.unhover(icon);
  },
};

export const ExplanationDarkMode: StoryObject = {
  ...Explanation,
  globals: { themeToggle: Theme.DARK },
};

export const LockedField: StoryObject = {
  args: {
    label: 'Title',
    disabled: true,
  },
  render: (args) => (
    <div
      data-testid="locked-field-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        width: 640,
        maxWidth: '100%',
      }}
    >
      <LockedInputTooltip show={!!args.disabled}>
        <TextField {...args} />
      </LockedInputTooltip>
    </div>
  ),
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole('textbox');
    const grid = canvas.getByTestId('locked-field-grid');
    expect(field.getBoundingClientRect().width).toBeCloseTo(
      grid.getBoundingClientRect().width,
      0
    );
    if (!args.disabled) return;

    await userEvent.hover(field);
    const tooltip = await screen.findByRole('tooltip');
    await waitFor(() => {
      const styles = getComputedStyle(tooltip);
      expect(styles.width).toBe('400px');
      expect(styles.whiteSpace).toBe('break-spaces');
      expect(styles.textAlign).toBe('center');
    });
    await userEvent.unhover(field);
  },
};

export const UnlockedField: StoryObject = {
  ...LockedField,
  args: { ...LockedField.args, disabled: false },
};

export const Types: Story = () => (
  <>
    <TextField
      id="textfield-normal"
      placeholder="Placeholder text"
      label="Text"
      autoComplete="off"
    />
    <TextField
      type="number"
      id="textfield-number"
      placeholder="Placeholder text"
      label="Number"
      helperText="Helper text"
    />
    <TextField
      type="search"
      id="textfield-search"
      placeholder="Placeholder text"
      label="Search"
      helperText="Helper text"
    />
    <TextField
      type="email"
      id="textfield-email"
      placeholder="Placeholder text"
      label="Email"
      helperText="Helper Text"
    />
    <TextField
      type="password"
      id="textfield-password"
      placeholder="Placeholder text"
      label="Password"
      helperText="Helper Text"
      inputIcon={<Icon name="thumbs_up" key="thumbs" size={16} />}
    />
    <TextField
      type="text"
      id="textfield-datalist"
      placeholder="Select browser"
      label="With datalist"
      list="browsers"
    />
    <datalist id="browsers">
      <option value="Chrome"></option>
      <option value="Firefox"></option>
      <option value="Opera"></option>
      <option value="Safari"></option>
      <option value="Microsoft Edge"></option>
    </datalist>
  </>
);
Types.decorators = [
  (Story) => {
    return (
      <Stack
        align="baseline"
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const Loading: Story = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <TextField
      id="storybook-loading-multiline"
      label="MultiLine"
      loading
      multiline
      rows={3}
    />
    <TextField
      id="storybook-loading-multiline-helper"
      label="MultiLine"
      helperText="Helper text"
      loading
      multiline
      rows={3}
    />
    <TextField id="storybook-loading-label" label="Label" loading />
    <TextField
      id="storybook-loading-icon"
      label="With icon"
      loading
      inputIcon={<Icon name="thumbs_up" key="thumbs" size={16} />}
    />
    <TextField id="storybook-loading-helper" loading helperText="Helper text" />
  </div>
);

export const Multiline: Story = () => (
  <TextField id="storybook-multiline" label="Multiline" multiline rows={3} />
);

export const MultilineRowsMax: Story = () => (
  <TextField
    id="storybook-multiline-three"
    label="Multiline with max 10 rows"
    multiline
    rows={3}
    rowsMax={10}
  />
);

export const MultilineFixedHeight: Story = () => (
  <TextField
    id="storybook-multiline-fixedheight"
    defaultValue="Lorem Ipsum is simply dummy text of the printing and
    typesetting industry. Lorem Ipsum has been the industry's
    standard dummy text ever since the 1500s, when an unknown
    printer took a galley of type and scrambled it to make a
    type specimen book. It has survived not only five centuries,
    but also the leap into electronic typesetting,
    remaining essentially unchanged. It has survived not only five centuries,
    but also the leap into electronic typesetting,
    remaining essentially unchanged. It has survived not only five centuries,
    but also the leap into electronic typesetting,
    remaining essentially unchanged."
    label="Multiline with fixed height"
    multiline
    style={{ height: '100px' }}
  />
);
MultilineFixedHeight.storyName = 'Multiline with fixed height';

export const WithUnit: Story = () => (
  <>
    <TextField
      id="storybook-unit"
      placeholder="Placeholder text"
      label="Price"
      unit="$"
      type="number"
    />
    <TextField
      id="storybook-unit-two"
      defaultValue="150"
      label="Speed"
      unit="km/h"
      type="number"
    />
  </>
);
WithUnit.storyName = 'With units';
WithUnit.decorators = [
  (Story) => {
    return (
      <Stack
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const WithIcons: Story = () => (
  <>
    <TextField
      id="icons-text"
      defaultValue="Input text"
      label="Label text"
      meta="Meta"
      helperText="Helper Text"
      inputIcon={<Icon name="done" title="Done" />}
    />
    <TextField
      id="storybook-multiline-two"
      placeholder="Placeholder text that spans multiple lines"
      label="With icon"
      multiline
      rows={3}
      inputIcon={<Icon name="comment" title="Comment" />}
    />
  </>
);
WithIcons.storyName = 'With icons';
WithIcons.decorators = [
  (Story) => {
    return (
      <Stack
        align="baseline"
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const LeadingContent: StoryObject = {
  args: {
    id: 'leading-content',
    label: 'Search',
    placeholder: 'Search...',
    leadingContent: <Icon data={search} />,
  },
};

export const Datepicker: Story = () => (
  <>
    <TextField id="date" label="Select date" type="date" />
    <TextField id="time" label="Select time" type="time" />
    <TextField
      id="datetime"
      label="Select date and time"
      type="datetime-local"
    />
  </>
);
Datepicker.decorators = [
  (Story) => {
    return (
      <Stack
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const Variants: Story = () => (
  <>
    <TextField
      id="storybook-error"
      placeholder="Placeholder text"
      label="Single line"
      meta="Meta"
      helperText="Validation error"
      variant="error"
      helperIcon={<Icon name="error_filled" title="Error" size={16} />}
    />
    <TextField
      id="storybook-error-two"
      placeholder="Placeholder text "
      label="Error"
      unit="Unit"
      helperText="Validation error"
      variant="error"
      inputIcon={<Icon name="error_filled" title="Error" />}
    />
    <TextField
      id="multi-error"
      defaultValue="Input value that spans multiple lines"
      label="Multiline"
      multiline
      rows={3}
      helperText="Validation error"
      variant="error"
      helperIcon={<Icon name="error_filled" title="Error" size={16} />}
    />
    <TextField
      id="storybook-warning"
      placeholder="Placeholder text"
      label="Single line"
      meta="Meta"
      helperText="Helper/warning text"
      variant="warning"
      helperIcon={<Icon name="warning_filled" title="Warning" size={16} />}
    />
    <TextField
      id="storybook-warning-two"
      placeholder="Placeholder text"
      label="Warning"
      meta="Meta"
      helperText="Helper/warning text"
      variant="warning"
      inputIcon={<Icon name="warning_filled" title="Warning" />}
    />
    <TextField
      id="multi-warning-two"
      defaultValue="Input value that spans multiple lines"
      label="Multiline"
      multiline
      rows={3}
      helperText="Helper/warning text"
      variant="warning"
      inputIcon={<Icon name="warning_filled" title="Warning" />}
    />
    <TextField
      id="storybook-success"
      placeholder="Placeholder text"
      label="Single line"
      meta="Meta"
      helperText="Helper text"
      variant="success"
      helperIcon={<Icon name="thumbs_up" title="Success" size={16} />}
    />
    <TextField
      id="storybook-success-two"
      placeholder="Placeholder text"
      label="Success"
      meta="Meta"
      helperText="Helper text"
      variant="success"
      inputIcon={<Icon name="thumbs_up" title="Success" />}
    />
    <TextField
      id="multi-success"
      defaultValue="Input value that spans multiple lines"
      label="Multiline"
      multiline
      rows={3}
      helperText="Helper text"
      variant="success"
      helperIcon={<Icon name="thumbs_up" title="Success" size={16} />}
    />
  </>
);
Variants.decorators = [
  (Story) => {
    return (
      <Stack
        align="baseline"
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const ReadOnly: Story = () => (
  <>
    <TextField
      id="storybook-readonly"
      placeholder="Placeholder text"
      label="Read only"
      readOnly
    />
    <TextField
      id="storybook-readonly-two"
      defaultValue="500"
      label="Read only"
      unit="$"
      meta="Meta"
      readOnly
    />
    <TextField
      id="storybook-unit-readonly-three"
      defaultValue="Input value"
      label="Read only icon"
      variant="success"
      readOnly
      helperText="helper text"
      inputIcon={<Icon name="thumbs_up" title="Success" />}
    />
    <TextField
      id="storybook-multi-readonly"
      label="Read only"
      placeholder="Placeholder text that spans multiple lines"
      multiline
      readOnly
      rows={3}
    />
    <TextField
      id="storybook-multi-readonly"
      label="Read only"
      defaultValue="Input value that spans multiple lines"
      meta="Meta"
      multiline
      readOnly
      rows={3}
    />
    <TextField
      id="storybook-multi-readonly"
      label="Read only icon"
      defaultValue="Input value that spans multiple lines"
      multiline
      variant="error"
      readOnly
      rows={3}
      helperText="helper text"
      inputIcon={<Icon name="error_filled" title="Error" />}
    />
  </>
);
ReadOnly.storyName = 'Read only';
ReadOnly.decorators = [
  (Story) => {
    return (
      <Stack
        align="baseline"
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const Disabled: Story = () => (
  <>
    <TextField
      id="storybook-unit-four"
      placeholder="500"
      label="Disabled price"
      unit="$"
      meta="Meta"
      disabled
      helperText="Helper Text"
    />
    <TextField
      id="storybook-multiline-two"
      defaultValue="Write a comment that spans multiple lines"
      label="Comment"
      multiline
      disabled
      rows={3}
      helperText="helper text"
      inputIcon={<Icon name="comment_important" title="Comment important" />}
    />
  </>
);
Disabled.decorators = [
  (Story) => {
    return (
      <Stack
        align="baseline"
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const Locked: Story = () => (
  <>
    <TextField
      id="storybook-locked"
      label="Locked"
      defaultValue="Validated value"
      helperText="Helper text"
      locked
    />
    <TextField
      id="storybook-locked-unit"
      label="Locked with unit"
      defaultValue="500"
      unit="$"
      meta="Meta"
      locked
    />
    <TextField
      id="storybook-locked-multiline"
      label="Locked multiline"
      defaultValue="Validated value that spans multiple lines"
      multiline
      rows={3}
      locked
    />
  </>
);
Locked.decorators = Disabled.decorators;

export const LightBackground: Story = () => (
  <>
    <TextField id="light-default" label="Default" defaultValue="Value" />
    <TextField
      id="light-unlocked"
      label="Light background"
      defaultValue="Value"
      lightBackground
    />
    <TextField
      id="light-locked-default"
      label="Locked"
      defaultValue="Value"
      locked
    />
    <TextField
      id="light-locked"
      label="Locked light background"
      defaultValue="Value"
      locked
      lightBackground
    />
  </>
);
LightBackground.decorators = Disabled.decorators;
LightBackground.play = async ({ canvas }) => {
  const containerBackground = (id: string) =>
    getComputedStyle(
      canvas.getByRole('textbox', { name: id }).parentElement as HTMLElement
    ).backgroundColor;

  expect(containerBackground('Light background')).not.toBe(
    containerBackground('Default')
  );
  expect(containerBackground('Locked light background')).not.toBe(
    containerBackground('Locked')
  );
};

function AutofilledComponent(args: TextFieldProps) {
  const [value, setValue] = useState('Autofilled value');
  const [autofilled, setAutofilled] = useState(true);

  return (
    <TextField
      {...args}
      value={value}
      autofilled={autofilled}
      onChange={(
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      ) => {
        setValue(event.target.value);
        setAutofilled(false);
      }}
    />
  );
}

export const Autofilled: StoryObject = {
  args: {
    id: 'storybook-autofilled',
    label: 'Autofilled',
    helperText: 'Background resets when the value is changed',
  },
  render: (args) => <AutofilledComponent {...args} />,
};

export const Compact: Story = () => {
  const [density, setDensity] = useState<Density>('comfortable');

  useEffect(() => {
    // Simulate user change
    setDensity('compact');
  }, [density]);

  return (
    <EdsProvider density={density}>
      <div style={{ width: '200px' }}>
        <TextField
          id="compact-textfield"
          defaultValue="150"
          label="Single line"
          meta="Meta"
          unit="km/h"
          helperIcon={<Icon data={info_circle} title="Info" size={16} />}
          helperText="Helper information text over several lines so that it breaks"
        />
      </div>
      <TextField
        id="compact-textfield-multiline"
        placeholder="Placeholder text that spans multiple lines as much as is possible."
        label="Multiline"
        multiline
        rowsMax={10}
        variant="warning"
        inputIcon={<Icon name="warning_filled" title="Warning" />}
        helperText="Helper information text thats very very very loooonooooooong"
      />
    </EdsProvider>
  );
};
Compact.decorators = [
  (Story) => {
    return (
      <Stack
        align="baseline"
        style={{
          display: 'grid',
          gridGap: '32px',
          gridTemplateColumns: 'repeat(3, auto)',
        }}
      >
        <Story />
      </Stack>
    );
  },
];

export const Validation: Story = () => {
  const [isValid, setIsValid] = useState<boolean>(true);
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log((e.target as HTMLInputElement).value);
  };
  return (
    <form onSubmit={handleSubmit}>
      <TextField
        id="number-validation"
        label="positive numbers only"
        required
        pattern="^\d+(\.\d+)?([eE][-+]?\d+)?$"
        variant={isValid ? undefined : 'error'}
        helperText={isValid ? undefined : 'Only positive numbers allowed'}
        inputIcon={
          isValid ? undefined : <Icon data={error_filled} title="error" />
        }
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setIsValid(
            event.target.checkValidity() && !isNaN(Number(event.target.value))
          );
        }}
      />
      <Button type="submit" style={{ marginTop: '14px' }}>
        Submit
      </Button>
    </form>
  );
};

function MaxCharactersComponent(args: TextFieldProps) {
  const [internalValue, setInternalValue] = useState<string>('');

  const handleOnChange = (
    event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement>
  ) => {
    setInternalValue(event.target.value);
  };

  return (
    <TextField
      {...args}
      value={internalValue}
      onChange={handleOnChange}
      variant={
        internalValue.length > (args.maxCharacters ?? Infinity)
          ? 'error'
          : undefined
      }
    />
  );
}

export const MaxCharacterCount: StoryObject = {
  args: {
    placeholder: 'Enter product name',
    label: 'Product Name',
    helperText: "Start by adding the product's name.",
    maxCharacters: 10,
  },
  render: MaxCharactersComponent,
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByText(`0 / ${args.maxCharacters}`)
    ).toBeInTheDocument();
    const input = canvas.getByLabelText(`${args.label}`) as HTMLInputElement;
    const value = faker.airline.airport().name;
    await userEvent.type(input, value);
    await expect(
      canvas.getByText(`${value.length} / ${args.maxCharacters}`)
    ).toBeInTheDocument();
  },
};

export const MaxCharacterCountWithoutHelper: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: {
    placeholder: 'Enter product name',
    label: 'Product Name',
    maxCharacters: 10,
    variant: 'error',
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByText(`0 / ${args.maxCharacters}`)
    ).toBeInTheDocument();
    const input = canvas.getByLabelText(`${args.label}`) as HTMLInputElement;
    const value = faker.airline.airport().name;
    await userEvent.type(input, value);
    await expect(
      canvas.getByText(`${value.length} / ${args.maxCharacters}`)
    ).toBeInTheDocument();
  },
};

function TestComponent(args: TextFieldProps) {
  const [internalValue, setInternalValue] = useState<string>('');

  const handleOnChange = (
    event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement>
  ) => {
    setInternalValue(event.target.value);
  };

  return (
    <>
      <TextField
        {...args}
        value={internalValue}
        onChange={handleOnChange}
        variant={
          internalValue.length > (args.maxCharacters ?? Infinity)
            ? 'error'
            : undefined
        }
      />
      <button onClick={() => setInternalValue('something')}>external</button>
    </>
  );
}

export const MaxCharacterCountExternalUpdate: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: {
    placeholder: 'Enter product name',
    label: 'Product Name',
    helperText: "Start by adding the product's name.",
    value: 'heihei',
    maxCharacters: 20,
  },
  render: TestComponent,
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByText(`0 / ${args.maxCharacters}`)
    ).toBeInTheDocument();
    const newValue = faker.airline.airport().name;
    await userEvent.type(canvas.getByRole('textbox'), newValue);
    await expect(
      canvas.getByText(`${newValue.length} / ${args.maxCharacters}`)
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByText('external'));
    await expect(
      canvas.getByText(`${'something'.length} / ${args.maxCharacters}`)
    ).toBeInTheDocument();
  },
};

export const LoadingState: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Test',
    loading: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar')).toBeInTheDocument();
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

const LOCKED_BACKGROUND = 'rgb(247, 247, 247)';
const AUTOFILLED_BACKGROUND = 'rgb(211, 231, 253)';

const getInputContainer = (input: HTMLElement) =>
  input.closest('[class*="Input__Container"]');

export const TestLockedIsReadOnly: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: {
    id: 'text',
    defaultValue: 'Value',
    locked: true,
    variant: 'error',
  },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox');

    await expect(input).toHaveAttribute('readonly');
    await expect(input).not.toBeDisabled();
    await expect(input).not.toHaveAttribute('locked');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(
      canvasElement.querySelector(`path[d="${lock.svgPathData}"]`)
    ).toBeInTheDocument();
    await expect(getInputContainer(input)).toHaveStyle({
      backgroundColor: LOCKED_BACKGROUND,
    });

    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await waitFor(() => expect(input).toHaveStyle({ boxShadow: 'none' }));
  },
};

export const TestLeadingContent: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: {
    id: 'text',
    label: 'Leading',
    leadingContent: <span data-testid="leading">leading</span>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('leading')).toBeInTheDocument();
  },
};

export const TestLockedReplacesLeadingContent: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: {
    id: 'text',
    label: 'Locked',
    locked: true,
    leadingContent: <span data-testid="leading">leading</span>,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByTestId('leading')).not.toBeInTheDocument();
    await expect(
      canvasElement.querySelector(`path[d="${lock.svgPathData}"]`)
    ).toBeInTheDocument();
  },
};

export const TestDisabledTakesPrecedenceOverLocked: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: { id: 'text', locked: true, disabled: true },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox');

    await expect(input).toBeDisabled();
    await expect(input).not.toHaveAttribute('readonly');
    await expect(
      canvasElement.querySelector(`path[d="${lock.svgPathData}"]`)
    ).not.toBeInTheDocument();
  },
};

export const TestLockedAndAutofilled: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: { id: 'text', defaultValue: 'Value', locked: true, autofilled: true },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox');

    await expect(input).toHaveAttribute('readonly');
    await expect(
      canvasElement.querySelector(`path[d="${lock.svgPathData}"]`)
    ).toBeInTheDocument();
    await expect(getInputContainer(input)).toHaveStyle({
      backgroundColor: AUTOFILLED_BACKGROUND,
    });
  },
};

export const TestAutofilledBackground: StoryObject = {
  tags: ['!dev', '!autodocs'],
  args: { id: 'text', defaultValue: 'Value', autofilled: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox');

    await expect(input).not.toHaveAttribute('autofilled');
    await expect(input).not.toHaveAttribute('readonly');
    await expect(getInputContainer(input)).toHaveStyle({
      backgroundColor: AUTOFILLED_BACKGROUND,
    });
  },
};

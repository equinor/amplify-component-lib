import { external_link, save } from '@equinor/eds-icons';
import { Meta, StoryObj } from '@storybook/react-vite';

import { spacings } from 'src/atoms/style';
import { Banner } from 'src/molecules/Banner/Banner';
import { IconButton } from 'src/molecules/Button/IconButton/IconButton';
import {
  ExampleRow,
  IN_COMPONENT_COLOR_LABELS,
  InComponentContainer,
  InComponentVariantSurfaces,
} from 'src/molecules/Button/stories/InComponentStories';
import { Toast } from 'src/molecules/Toast/Toast';
import { Stack } from 'src/storybook';
import { VariantShowcase } from 'src/storybook/VariantShowcase';

import { expect, fn, userEvent } from 'storybook/test';
import styled from 'styled-components';

const meta: Meta<typeof IconButton> = {
  title: 'Molecules/IconButton',
  component: IconButton,
  decorators: [
    (Story) => (
      <Stack>
        <Story />
      </Stack>
    ),
  ],
  args: {
    icon: save,
    variant: 'filled',
    color: 'primary',
    loading: undefined,
  },
  parameters: {
    router: {
      initial: '/',
      routes: ['$'],
    },
    docs: {
      description: {
        component:
          'Use the `primary`, `danger` and `neutral` colors for icon buttons placed directly in the UI. The `warning`, `success` and `info` colors are for in-component use only, see the "In-component variants" and "In-component examples" stories.',
      },
    },
  },
  argTypes: {
    loading: {
      control: 'boolean',
      type: 'boolean',
      description:
        'If true, the button will show loading and onClick will be set to undefined',
    },
    disabled: { control: 'boolean', type: 'boolean' },
    variant: {
      options: ['filled', 'outlined', 'ghost'],
      control: {
        type: 'select',
      },
    },
    color: {
      options: ['primary', 'danger', 'neutral', 'warning', 'success', 'info'],
      control: {
        type: 'select',
        labels: IN_COMPONENT_COLOR_LABELS,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof IconButton>;

export const Introduction: Story = {
  render: (args) => <IconButton {...args} icon={save} />,
};

export const Basic: Story = {
  render: (args) => (
    <VariantShowcase
      GenericComponent={IconButton}
      otherProps={args}
      style={{ justifyItems: 'center' }}
      columns={[
        { label: 'Filled', value: { variant: 'filled' } },
        { label: 'Outlined', value: { variant: 'outlined' } },
        { label: 'Ghost', value: { variant: 'ghost' } },
      ]}
      rows={[
        { label: 'Primary', value: { color: 'primary' } },
        { label: 'Danger', value: { color: 'danger' } },
        { label: 'Neutral', value: { color: 'neutral' } },
      ]}
    />
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: spacings.medium }}>
      <IconButton icon={save} disabled />
      <IconButton icon={save} disabled variant="outlined" />
      <IconButton icon={save} disabled variant="ghost" />
    </div>
  ),
};

export const Shape: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: spacings.medium }}>
      <IconButton shape="circular" icon={save} />
      <IconButton shape="square" icon={save} />
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: spacings.medium }}
    >
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <IconButton shape="circular" variant="filled" icon={save} loading />
        <IconButton shape="circular" variant="ghost" icon={save} loading />
      </div>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <IconButton shape="circular" color="danger" icon={save} loading />
        <IconButton
          shape="circular"
          variant="ghost"
          color="danger"
          icon={save}
          loading
        />
      </div>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <IconButton shape="circular" color="neutral" icon={save} loading />
        <IconButton
          shape="circular"
          variant="ghost"
          color="neutral"
          icon={save}
          loading
        />
      </div>
    </div>
  ),
};

export const InComponentVariants: Story = {
  name: 'In-component variants',
  render: () => <InComponentVariantSurfaces />,
};

export const InComponentExamples: Story = {
  name: 'In-component examples',
  parameters: {
    docs: {
      description: {
        story:
          'The in-component colors in use: info and warning banners, and success and info toasts.',
      },
    },
  },
  render: () => (
    <InComponentContainer>
      {(['info', 'warning'] as const).map((color) => (
        <Banner
          key={color}
          variant={color}
          actions={
            <div style={{ display: 'flex', gap: spacings.small }}>
              <IconButton
                color={color}
                variant="ghost"
                icon={save}
                aria-label="Ghost"
              />
              <IconButton
                color={color}
                variant="outlined"
                icon={save}
                aria-label="Outlined"
              />
              <IconButton color={color} icon={save} aria-label="Filled" />
            </div>
          }
        >
          {`Banner icon buttons use the ${color} color.`}
        </Banner>
      ))}
      <ExampleRow>
        {(['success', 'info'] as const).map((variant) => (
          <Toast
            key={variant}
            variant={variant}
            title={`Toast with ${variant} close button`}
            description="The close button follows the toast color."
            onClose={() => undefined}
          />
        ))}
      </ExampleRow>
    </InComponentContainer>
  ),
};

export const LinkButton: Story = {
  render: () => (
    <IconButton linkOptions={{ to: '/faq' }} icon={external_link} />
  ),
  name: 'Button as a link',
};

const Dot = styled.span`
  background: red;
  border-radius: 50%;
  width: 16px;
  height: 16px;
`;

export const CustomContentIcon: Story = {
  render: () => <IconButton icon={<Dot />} />,
  name: 'Custom content as icon',
};

export const TestLoadingState: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    loading: true,
    'aria-label': 'Save',
    onClick: fn(),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('progressbar')).toBeInTheDocument();

    const button = canvas.getByRole('button', { name: 'Save' });
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const TestRendersAsLink: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <IconButton
      linkOptions={{ to: '/somewhere' }}
      aria-label="Save"
      icon={save}
    />
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Save' });

    await expect(link).toBeInTheDocument();
    await expect(link.tagName).toBe('A');
    await expect(link).toHaveAttribute('href', '/somewhere');
  },
};

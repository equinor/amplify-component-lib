import { ChangeEvent, useState } from 'react';

import { Checkbox, Icon, Snackbar } from '@equinor/eds-core-react';
import { chevron_down, save } from '@equinor/eds-icons';
import { Meta, StoryObj } from '@storybook/react-vite';

import { colors, spacings } from 'src/atoms/style';
import { Banner } from 'src/molecules/Banner/Banner';
import { Button } from 'src/molecules/Button/Button';
import {
  ExampleRow,
  IN_COMPONENT_COLOR_LABELS,
  InComponentContainer,
  InComponentVariantSurfaces,
} from 'src/molecules/Button/stories/InComponentStories';
import { Toast } from 'src/molecules/Toast/Toast';
import { Tooltip } from 'src/molecules/Tooltip/Tooltip';
import { Stack } from 'src/storybook';

import { expect, fn, userEvent } from 'storybook/test';

const meta: Meta<typeof Button> = {
  title: 'Molecules/Button',
  component: Button,
  decorators: [
    (Story) => (
      <Stack>
        <Story />
      </Stack>
    ),
  ],

  args: {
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
          'Use the `primary`, `danger` and `neutral` colors for buttons placed directly in the UI. The `warning`, `success` and `info` colors are for in-component use only, see the "In-component variants" and "In-component examples" stories.',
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
    leadingContent: {
      table: { type: { summary: 'ReactNode' } },
    },
    trailingContent: {
      table: { type: { summary: 'ReactNode' } },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;
export const Introduction: Story = {
  render: (args) => <Button {...args}>You can control me</Button>,
};

export const Basic: Story = {
  render: () => (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: spacings.medium }}
    >
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button>Filled</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="ghost">Ghost</Button>
      </div>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button color="danger">Filled</Button>
        <Button color="danger" variant="outlined">
          Outlined
        </Button>
        <Button color="danger" variant="ghost">
          Ghost
        </Button>
      </div>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button color="neutral">Filled</Button>
        <Button color="neutral" variant="outlined">
          Outlined
        </Button>
        <Button color="neutral" variant="ghost">
          Ghost
        </Button>
      </div>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: spacings.medium }}>
      <Button disabled>Filled</Button>
      <Button disabled variant="outlined">
        Outlined
      </Button>
      <Button disabled variant="ghost">
        Ghost
      </Button>
    </div>
  ),
};

const AccessibilityComponent = () => {
  const [canSubmit, setCanSubmit] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Checkbox
        label="I agree to the Terms & Conditions (required)"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          setCanSubmit(e.target.checked);
        }}
        checked={canSubmit}
      />
      <Tooltip title={canSubmit ? '' : 'Terms & Conditions must be checked'}>
        <Button
          aria-disabled={!canSubmit}
          onClick={() => {
            if (canSubmit) setOpen(true);
          }}
        >
          Submit
        </Button>
      </Tooltip>
      <Snackbar
        open={open}
        onClose={() => setOpen(false)}
        autoHideDuration={3000}
      >
        Submitted
      </Snackbar>
    </>
  );
};

export const Accessibility: Story = {
  render: AccessibilityComponent,
};

export const Icons: Story = {
  render: () => (
    <>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button leadingContent={<Icon data={save} />}>Leading icon</Button>
        <Button trailingContent={<Icon data={save} />}>Trailing icon</Button>
        <Button
          leadingContent={<Icon data={save} />}
          trailingContent={<Icon data={chevron_down} />}
        >
          Both icons
        </Button>
      </div>
    </>
  ),
};

export const Loading: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: spacings.medium,
      }}
    >
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button loading>Filled</Button>
        <Button loading variant="outlined">
          Outlined
        </Button>
        <Button loading variant="ghost">
          Ghost
        </Button>
      </div>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button loading color="danger">
          Filled
        </Button>
        <Button loading color="danger" variant="outlined">
          Outlined
        </Button>
        <Button loading color="danger" variant="ghost">
          Ghost
        </Button>
      </div>
      <div style={{ display: 'flex', gap: spacings.medium }}>
        <Button loading color="neutral">
          Filled
        </Button>
        <Button loading color="neutral" variant="outlined">
          Outlined
        </Button>
        <Button loading color="neutral" variant="ghost">
          Ghost
        </Button>
      </div>
    </div>
  ),
};

export const FullWidth: Story = {
  render: (args) => (
    <div
      style={{
        margin: '32px',
        display: 'grid',
        gridGap: '16px',
        width: '100%',
      }}
    >
      <Button {...args} fullWidth leadingContent={<Icon data={save} />}>
        fullWidth
      </Button>
      <Button {...args} fullWidth trailingContent={<Icon data={save} />}>
        fullWidth
      </Button>
      <Button {...args} leadingContent={<Icon data={save} />}>
        No fullWidth
      </Button>
    </div>
  ),
  name: 'Full width',
};

export const LongText: Story = {
  render: (args) => (
    <div style={{ width: '240px' }}>
      <Button {...args} fullWidth>
        This is a very long button text that wraps onto multiple lines
      </Button>
    </div>
  ),
  name: 'Long text',
};

export const LinkButton: Story = {
  render: () => {
    return <Button linkOptions={{ to: '/faq' }}>I am a link</Button>;
  },
  name: 'Button as a link',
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
          actions={[
            { label: 'Ghost', color },
            { label: 'Outlined', color },
            { label: 'Filled', color },
          ]}
        >
          {`Banner actions use the ${color} color.`}
        </Banner>
      ))}
      <ExampleRow>
        {(['success', 'info'] as const).map((variant) => (
          <Toast
            key={variant}
            variant={variant}
            title={`Toast with ${variant} buttons`}
            description="The action and close buttons follow the toast color."
            action={{ text: 'Action', onClick: () => undefined }}
            onClose={() => undefined}
          />
        ))}
      </ExampleRow>
    </InComponentContainer>
  ),
};

export const TestColorTokens: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Button color="neutral" variant="ghost">
        neutral
      </Button>
      <Button color="warning" variant="ghost">
        warning
      </Button>
      <Button color="success" variant="ghost">
        success
      </Button>
      <Button color="info" variant="ghost">
        info
      </Button>
      <Button color="info" variant="outlined" loading>
        info loading
      </Button>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const resolveColor = (value: string) => {
      const probe = document.createElement('span');
      probe.style.color = value;
      canvasElement.appendChild(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      return resolved;
    };
    const expected = {
      neutral: colors.text.static_icons__secondary.rgba,
      warning: colors.interactive.warning__text.rgba,
      success: colors.interactive.success__text.rgba,
      info: colors.interactive.info__text.rgba,
    };

    for (const [name, token] of Object.entries(expected)) {
      await expect(canvas.getByRole('button', { name })).toHaveStyle({
        color: resolveColor(token),
      });
    }
    await expect(canvas.getByRole('progressbar')).toHaveStyle({
      fill: resolveColor(expected.info),
    });
  },
};

export const TestLoadingState: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => {
    return <Button {...args}>Loading Button</Button>;
  },
  args: {
    loading: true,
    onClick: fn(),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('progressbar')).toBeInTheDocument();
    await expect(canvas.queryByText('Loading Button')).not.toBeVisible();

    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const TestRendersAsLink: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Button linkOptions={{ to: '/somewhere' }}>Save</Button>,
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Save' });

    await expect(link).toBeInTheDocument();
    await expect(link.tagName).toBe('A');
    await expect(link).toHaveAttribute('href', '/somewhere');
  },
};

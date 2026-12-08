import { Typography } from '@equinor/eds-core-react';
import { save } from '@equinor/eds-icons';

import { colors, shape, spacings } from 'src/atoms/style';
import { Button } from 'src/molecules/Button/Button';
import { IconButton } from 'src/molecules/Button/IconButton/IconButton';
import type {
  ButtonVariants,
  InComponentButtonColors,
} from 'src/molecules/Button/types';

import styled from 'styled-components';

export const IN_COMPONENT_COLOR_LABELS = {
  warning: 'warning (in-component only)',
  success: 'success (in-component only)',
  info: 'info (in-component only)',
} satisfies Record<InComponentButtonColors, string>;

const IN_COMPONENT_NOTICE =
  'In-component use only: the warning, success and info colors are reserved for buttons rendered inside other components, such as a banner or a toast. They are shown on their status backgrounds because they must not be placed directly on a UI surface. For buttons placed directly in the UI, use primary, danger or neutral.';

// Same backgrounds as the banner and toast variants.
const SURFACES = {
  warning: colors.ui.background__warning.rgba,
  success: colors.ui.background__success.rgba,
  info: colors.ui.background__info.rgba,
} satisfies Record<InComponentButtonColors, string>;

const VARIANTS = {
  filled: 'Filled',
  outlined: 'Outlined',
  ghost: 'Ghost',
} satisfies Record<ButtonVariants, string>;

export const InComponentContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${spacings.medium};
  width: 100%;
  max-width: 720px;
`;

export const ExampleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${spacings.medium};

  > * {
    flex: 1 1 300px;
  }
`;

const Surface = styled.div<{ $background: string }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${spacings.medium} ${spacings.x_large};
  padding: ${spacings.medium};
  border-radius: ${shape.corners.borderRadius};
  background: ${({ $background }) => $background};
`;

const SurfaceLabel = styled(Typography)`
  min-width: 64px;
  text-transform: capitalize;
`;

const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${spacings.medium};
`;

export function InComponentVariantSurfaces() {
  const variants = Object.entries(VARIANTS) as [ButtonVariants, string][];

  return (
    <InComponentContainer>
      <Typography variant="body_long_bold">{IN_COMPONENT_NOTICE}</Typography>
      {(Object.keys(SURFACES) as InComponentButtonColors[]).map((color) => (
        <Surface key={color} $background={SURFACES[color]}>
          <SurfaceLabel variant="body_short_bold">{color}</SurfaceLabel>
          <ButtonGroup>
            {variants.map(([variant, label]) => (
              <Button key={variant} color={color} variant={variant}>
                {label}
              </Button>
            ))}
          </ButtonGroup>
          <ButtonGroup>
            {variants.map(([variant, label]) => (
              <IconButton
                key={variant}
                color={color}
                variant={variant}
                icon={save}
                aria-label={`${label} icon button`}
              />
            ))}
          </ButtonGroup>
        </Surface>
      ))}
    </InComponentContainer>
  );
}

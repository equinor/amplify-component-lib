import { colors } from 'src/atoms/style';
import { DISABLED_TOKENS } from 'src/molecules/Button/tokens/disabled';
import type { ButtonTokens } from 'src/molecules/Button/tokens/types';

export interface ButtonPalette {
  resting: string;
  hover: string;
  hoverBackground: string;
}

export function createButtonTokens({
  resting,
  hover,
  hoverBackground,
}: ButtonPalette): ButtonTokens {
  const onFilled = colors.text.static_icons__primary_white.rgba;

  return {
    filled: {
      backgroundColor: resting,
      color: onFilled,
      outlineColor: resting,

      hover: { backgroundColor: hover, color: onFilled },
      pressed: { backgroundColor: hover, color: onFilled },
      disabled: DISABLED_TOKENS.filled,
    },
    outlined: {
      backgroundColor: 'transparent',
      color: resting,
      borderColor: resting,
      outlineColor: resting,

      hover: {
        backgroundColor: hoverBackground,
        color: hover,
        borderColor: hover,
      },
      pressed: {
        backgroundColor: 'transparent',
        color: hover,
        borderColor: hover,
      },
      disabled: DISABLED_TOKENS.outlined,
    },
    ghost: {
      backgroundColor: 'transparent',
      color: resting,
      outlineColor: resting,

      hover: { backgroundColor: hoverBackground, color: hover },
      pressed: {
        backgroundColor: 'transparent',
        color: hover,
        borderColor: hover,
      },
      disabled: DISABLED_TOKENS.ghost,
    },
  };
}

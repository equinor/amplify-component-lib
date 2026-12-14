import { BannerProps } from './Banner';
import { colors } from 'src/atoms/style';
import { DISABLED_TOKENS } from 'src/molecules/Button/tokens/disabled';
import { createButtonTokenVariables } from 'src/molecules/Button/tokens/inherited';
import { TOKEN_MAPPINGS } from 'src/molecules/Button/tokens/tokens';
import type { ButtonColors } from 'src/molecules/Button/types';

export const BANNER_COLORS = {
  info: {
    background: colors.ui.background__info.rgba,
    text: colors.interactive.info__text.rgba,
    hover: colors.interactive.info__text_hover.rgba,
    nestedHover: colors.interactive.info__nested_hover.rgba,
  },
  warning: {
    background: colors.ui.background__warning.rgba,
    text: colors.interactive.warning__text.rgba,
    hover: colors.interactive.warning__text_hover.rgba,
    nestedHover: colors.interactive.warning__nested_hover.rgba,
  },
  danger: {
    background: colors.ui.background__danger.rgba,
    text: colors.interactive.danger__text.rgba,
    hover: colors.interactive.danger__text_hover.rgba,
    nestedHover: colors.interactive.danger__nested_hover.rgba,
  },
  success: {
    background: colors.ui.background__success.rgba,
    text: colors.interactive.success__text.rgba,
    hover: colors.interactive.success__text_hover.rgba,
    nestedHover: colors.interactive.success__nested_hover.rgba,
  },
} satisfies Record<
  BannerProps['variant'],
  { background: string; text: string; hover: string; nestedHover: string }
>;

function createDangerButtonVariables() {
  const { text, hover, nestedHover } = BANNER_COLORS.danger;
  const filledHover = {
    backgroundColor: hover,
    color: colors.text.static_icons__primary_white.rgba,
  };
  const outlinedHover = {
    backgroundColor: nestedHover,
    color: hover,
    borderColor: hover,
  };
  const ghostHover = { backgroundColor: nestedHover, color: hover };

  return createButtonTokenVariables({
    filled: {
      backgroundColor: text,
      color: colors.text.static_icons__primary_white.rgba,
      outlineColor: text,
      hover: filledHover,
      pressed: filledHover,
      disabled: DISABLED_TOKENS.filled,
    },
    outlined: {
      backgroundColor: 'transparent',
      color: text,
      borderColor: text,
      outlineColor: text,
      hover: outlinedHover,
      pressed: outlinedHover,
      disabled: DISABLED_TOKENS.outlined,
    },
    ghost: {
      backgroundColor: 'transparent',
      color: text,
      outlineColor: text,
      hover: ghostHover,
      pressed: ghostHover,
      disabled: DISABLED_TOKENS.ghost,
    },
  });
}

// There is no in-component danger button color, so danger banners keep their own button palette.
export const BANNER_BUTTON_COLORS = {
  info: 'info',
  warning: 'warning',
  danger: undefined,
  success: 'success',
} satisfies Record<BannerProps['variant'], ButtonColors | undefined>;

// Lets nested buttons without an explicit color inherit the banner's button colors.
export const BANNER_BUTTON_VARIABLES = {
  info: createButtonTokenVariables(TOKEN_MAPPINGS.info),
  warning: createButtonTokenVariables(TOKEN_MAPPINGS.warning),
  danger: createDangerButtonVariables(),
  success: createButtonTokenVariables(TOKEN_MAPPINGS.success),
};

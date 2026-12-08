import { colors } from 'src/atoms/style';
import { createButtonTokens } from 'src/molecules/Button/tokens/createButtonTokens';

// Only for buttons rendered inside other components, on the matching status surface.
export const WARNING_TOKENS = createButtonTokens({
  resting: colors.interactive.warning__text.rgba,
  hover: colors.interactive.warning__text_hover.rgba,
  hoverBackground: colors.interactive.warning__nested_hover.rgba,
});

export const SUCCESS_TOKENS = createButtonTokens({
  resting: colors.interactive.success__text.rgba,
  hover: colors.interactive.success__text_hover.rgba,
  hoverBackground: colors.interactive.success__nested_hover.rgba,
});

export const INFO_TOKENS = createButtonTokens({
  resting: colors.interactive.info__text.rgba,
  hover: colors.interactive.info__text_hover.rgba,
  hoverBackground: colors.interactive.info__nested_hover.rgba,
});

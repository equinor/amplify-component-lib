import { colors } from 'src/atoms/style';
import { createButtonTokens } from 'src/molecules/Button/tokens/createButtonTokens';

export const NEUTRAL_TOKENS = createButtonTokens({
  resting: colors.text.static_icons__secondary.rgba,
  hover: colors.text.static_icons__default.rgba,
  hoverBackground: colors.ui.background__light_medium.rgba,
});

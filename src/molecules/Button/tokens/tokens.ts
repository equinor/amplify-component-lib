import { DANGER_TOKENS } from 'src/molecules/Button/tokens/danger';
import {
  INFO_TOKENS,
  SUCCESS_TOKENS,
  WARNING_TOKENS,
} from 'src/molecules/Button/tokens/inComponent';
import { NEUTRAL_TOKENS } from 'src/molecules/Button/tokens/neutral';
import { PRIMARY_TOKENS } from 'src/molecules/Button/tokens/primary';
import type {
  ButtonTokens,
  VariantTokens,
} from 'src/molecules/Button/tokens/types';
import type { ButtonColors } from 'src/molecules/Button/types';

export const TOKEN_MAPPINGS = {
  primary: PRIMARY_TOKENS,
  danger: DANGER_TOKENS,
  neutral: NEUTRAL_TOKENS,
  warning: WARNING_TOKENS,
  success: SUCCESS_TOKENS,
  info: INFO_TOKENS,
} as const satisfies Record<ButtonColors, ButtonTokens>;

export type { VariantTokens };

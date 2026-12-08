import {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ElementType,
  Ref,
} from 'react';

export type ButtonVariants = 'filled' | 'outlined' | 'ghost';
/** Colors for buttons placed directly in the UI. */
export type StandaloneButtonColors = 'primary' | 'danger' | 'neutral';
/** Colors reserved for buttons rendered inside other components (for example a toast or banner). */
export type InComponentButtonColors = 'warning' | 'success' | 'info';
export type ButtonColors = StandaloneButtonColors | InComponentButtonColors;

export type CommonButtonProps = {
  /**
   * Overrides inherited colors (for example, inside a banner); defaults to primary otherwise.
   * `warning`, `success` and `info` are only meant for buttons inside other components.
   */
  color?: ButtonColors;
  variant?: ButtonVariants;
  loading?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
  as?: ElementType;
} & ButtonHTMLAttributes<HTMLButtonElement> &
  Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    keyof ButtonHTMLAttributes<HTMLButtonElement>
  >;

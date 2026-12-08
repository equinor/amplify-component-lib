import { TOKEN_MAPPINGS } from 'src/molecules/Button/tokens/tokens';
import { ButtonColors, ButtonVariants } from 'src/molecules/Button/types';

interface LoadingArgs {
  color: ButtonColors;
  variant: ButtonVariants;
}

export const getLoadingColor = ({ color, variant }: LoadingArgs) => {
  if (variant === 'filled') return 'neutral';
  return color === 'danger' ? 'tertiary' : 'primary';
};

// Primary, danger and filled buttons use the EDS progress colors from getLoadingColor.
export const getLoadingPalette = ({ color, variant }: LoadingArgs) => {
  if (variant === 'filled' || color === 'primary' || color === 'danger') {
    return undefined;
  }
  const tokens = TOKEN_MAPPINGS[color][variant];
  return { color: tokens.color, track: tokens.hover.backgroundColor };
};

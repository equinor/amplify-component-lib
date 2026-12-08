import {
  getLoadingColor,
  getLoadingPalette,
} from 'src/molecules/Button/Button.utils';
import { TOKEN_MAPPINGS } from 'src/molecules/Button/tokens/tokens';

test('Uses the EDS progress colors for primary, danger and filled buttons', () => {
  expect(
    getLoadingPalette({ variant: 'outlined', color: 'primary' })
  ).toBeUndefined();
  expect(
    getLoadingPalette({ variant: 'ghost', color: 'danger' })
  ).toBeUndefined();
  expect(
    getLoadingPalette({ variant: 'filled', color: 'warning' })
  ).toBeUndefined();
});

test('Returns the button color and hover background as loading palette for other colors', () => {
  expect(getLoadingPalette({ variant: 'outlined', color: 'info' })).toEqual({
    color: TOKEN_MAPPINGS.info.outlined.color,
    track: TOKEN_MAPPINGS.info.outlined.hover.backgroundColor,
  });
});

test('Returns expected color with color=primary', () => {
  const color = getLoadingColor({
    variant: 'filled',
    color: 'primary',
  });

  expect(color).toBe('neutral');
});

test('Returns expected color with color=danger', () => {
  const color = getLoadingColor({
    variant: 'ghost',
    color: 'danger',
  });

  expect(color).toBe('tertiary');
});

test('Returns expected color with outlined + primary', () => {
  const color = getLoadingColor({
    variant: 'outlined',
    color: 'primary',
  });

  expect(color).toBe('primary');
});

test('Returns expected color with outlined + danger', () => {
  const color = getLoadingColor({
    variant: 'outlined',
    color: 'danger',
  });

  expect(color).toBe('tertiary');
});

test('Returns expected color with ghost + primary', () => {
  const color = getLoadingColor({
    variant: 'ghost',
    color: 'primary',
  });

  expect(color).toBe('primary');
});

test('Returns expected color with filled + danger', () => {
  const color = getLoadingColor({
    variant: 'filled',
    color: 'danger',
  });

  expect(color).toBe('neutral');
});

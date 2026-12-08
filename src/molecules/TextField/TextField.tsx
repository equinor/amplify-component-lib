import {
  ChangeEvent,
  ChangeEventHandler,
  FC,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Icon,
  TextField as Base,
  TextFieldProps as BaseProps,
  Typography,
} from '@equinor/eds-core-react';
import { lock } from '@equinor/eds-icons';

import { shape, spacings } from 'src/atoms/style';
import { animation } from 'src/atoms/style/animation';
import { colors, VARIANT_COLORS } from 'src/atoms/style/colors';
import { Variants } from 'src/atoms/types/variants';
import { getSkeletonHeight, getSkeletonTop } from 'src/atoms/utils/skeleton';
import {
  cellInputHeight,
  cellInputSelector,
  cellInputSurface,
  excludeCellPopoverContent,
} from 'src/molecules/InputCell/InputCell.styles';
import { InputExplanation } from 'src/molecules/InputExplanation/InputExplanation';
import { SkeletonBase } from 'src/molecules/Skeleton/SkeletonBase/SkeletonBase';
import type { TooltipProps } from 'src/molecules/Tooltip/Tooltip';

import styled, { css } from 'styled-components';

export type TextFieldProps = Omit<BaseProps, 'variant'> & {
  variant?: Variants;
  loading?: boolean;
  maxCharacters?: number;
  explanation?: string;
  explanationPosition?: TooltipProps['placement'];
  locked?: boolean;
  autofilled?: boolean;
  lightBackground?: boolean;
  leadingContent?: ReactNode;
} & (
    | TextareaHTMLAttributes<HTMLTextAreaElement>
    | InputHTMLAttributes<HTMLInputElement>
  );

interface WrapperProps {
  $variant: TextFieldProps['variant'];
  $helperRightWidth: number;
  $disabled?: boolean;
  $locked?: boolean;
  $autofilled?: boolean;
  $lightBackground?: boolean;
}

const Wrapper = styled.div<WrapperProps>`
  position: relative;
  height: fit-content;
  input,
  textarea {
    color: ${colors.text.static_icons__default.rgba};
    transition:
      background ${animation.transitionMS},
      box-shadow ${animation.transitionMS};
    &::placeholder {
      opacity: 1;
    }
    &:hover:not(:disabled) {
      background: ${colors.ui.background__light_medium.rgba};
    }
    &:disabled {
      &::placeholder {
        color: ${colors.interactive.disabled__text.rgba};
      }
    }
  }
  div:focus-within {
    outline: none !important;
  }

  div[class*='HelperText'] {
    margin-right: ${({ $helperRightWidth }) =>
      $helperRightWidth
        ? `calc(${$helperRightWidth}px + ${spacings.medium})`
        : 0};
  }

  ${({ $disabled }) =>
    !$disabled &&
    css`
      div[class*='Input__Adornments'] > span {
        color: ${colors.text.static_icons__tertiary.rgba};
      }
    `}

  ${({ $autofilled }) =>
    $autofilled &&
    css`
      div[class*='Input__Container'],
      input:hover:not(:disabled),
      textarea:hover:not(:disabled) {
        background: ${colors.dataviz.primary.primary20};
      }
    `}

  ${({ $lightBackground, $autofilled, $disabled }) =>
    $lightBackground &&
    !$autofilled &&
    !$disabled &&
    css`
      div[class*='Input__Container'] {
        background: ${colors.ui.background__default.rgba};
      }
    `}

  ${({ $variant, $disabled, $locked, $autofilled, $lightBackground }) => {
    if ($locked) {
      return css`
        div[class*='Input__Container'],
        input:hover:not(:disabled),
        textarea:hover:not(:disabled) {
          background: ${$autofilled
            ? colors.dataviz.primary.primary20
            : $lightBackground
              ? colors.ui.background__default.rgba
              : colors.ui.background__light.rgba};
          box-shadow: none;
        }
        /* Locked fields are non-interactive, so beat the global Template focus underline */
        && input,
        && textarea,
        && input:focus,
        && textarea:focus {
          box-shadow: none;
          cursor: default;
        }
        div[class*='Input__Adornments'] > svg {
          fill: ${colors.text.static_icons__tertiary.rgba};
        }
      `;
    }

    if ($disabled) {
      return css`
        div {
          outline: none !important;
        }
        p {
          color: ${colors.interactive.disabled__text.rgba} !important;
        }
      `;
    }

    if ($variant === undefined) {
      return css`
        input:hover,
        textarea:hover {
          box-shadow: inset 0 -2px 0 0
            ${colors.text.static_icons__tertiary.rgba};
        }

        div:focus-within {
          input,
          textarea {
            box-shadow: inset 0 -2px 0 0
              ${colors.interactive.primary__resting.rgba};
          }
        }
      `;
    }

    return css`
      ${$variant === 'dirty' &&
      css`
        input,
        textarea {
          box-shadow: inset 0 -2px 0 0 ${VARIANT_COLORS[$variant]};
        }
      `}

      input:hover,
      textarea:hover {
        box-shadow: inset 0 -${$variant === 'dirty' ? 2 : 1}px 0 0
          ${VARIANT_COLORS[$variant]};
      }

      div:focus-within {
        outline: none !important;

        input,
        textarea {
          box-shadow: inset 0 -2px 0 0 ${VARIANT_COLORS[$variant]};
        }
      }
    `;
  }}

  ${cellInputSelector} > div > div {
    ${cellInputSurface}
  }

  ${cellInputSelector} input,
  ${cellInputSelector} textarea {
    ${cellInputSurface}
    box-sizing: border-box;
    min-height: ${cellInputHeight};
    padding: calc(${spacings.x_small} + ${spacings.xx_small}) ${spacings.small};
  }

  ${cellInputSelector} input {
    height: ${cellInputHeight};
  }

  /* The cell padding above overrides the EDS padding that makes room for the lock/leading adornment */
  ${cellInputSelector}[data-input-cell-locked] input,
  ${cellInputSelector}[data-input-cell-locked] textarea,
  ${cellInputSelector}[data-input-cell-leading] input,
  ${cellInputSelector}[data-input-cell-leading] textarea {
    padding-left: calc(${spacings.small} * 2 + ${spacings.large});
  }
  [data-input-cell] &[data-loading='true']${excludeCellPopoverContent} {
    input,
    textarea {
      visibility: hidden;
    }
  }
`;

const Loader = styled(SkeletonBase)`
  position: absolute;
  left: ${spacings.small};
  border-radius: ${shape.corners.borderRadius};
  transform: translateY(${spacings.x_small});
`;

const MaxCharactersText = styled(Typography)`
  position: absolute;
  right: ${spacings.small};
`;

const LabelWrapper = styled.div`
  display: flex;
  gap: ${spacings.x_small};
  align-items: center;
`;

/**
 * @param loading - Show loading skeleton on top of the text field.
 * @param lightBackground - If the input should have white background, also when locked. Defaults to false
 * @param leadingContent - Content (e.g. an icon) shown at the start of the field. Replaced by a lock icon when locked.
 * @param maxCharacters - Maximum number of characters allowed in the text field. Does not enforce the limit, only for display purposes.
 */
export const TextField: FC<TextFieldProps> = (props) => {
  // Destructure any new custom props here so they are not forwarded to EDS.
  const {
    loading,
    maxCharacters,
    explanation,
    explanationPosition,
    locked,
    autofilled,
    lightBackground,
    leadingContent,
    ...propsWithoutCustomProps
  } = props;

  if (maxCharacters && 'type' in props && props.type !== 'text') {
    throw new Error(
      '`maxCharacters` prop is not supported for input types other than "text".'
    );
  }

  if (!!explanation && !props.label) {
    throw new Error(
      '`explanation` prop requires a `label` to be set on the TextField.'
    );
  }

  const usingLocked = !!locked && !loading && !props.disabled;
  const usingAutofilled = !!autofilled && !loading && !props.disabled;

  const baseProps: BaseProps = {
    ...propsWithoutCustomProps,
    variant:
      propsWithoutCustomProps.variant !== 'dirty' && !usingLocked
        ? propsWithoutCustomProps.variant
        : undefined,
    ...(usingLocked
      ? { readOnly: true, leftAdornments: <Icon data={lock} /> }
      : leadingContent
        ? { leftAdornments: leadingContent }
        : {}),
  };
  const usingLeadingContent = !!leadingContent && !usingLocked;

  const usingVariant = loading || usingLocked ? undefined : props.variant;
  const skeletonTop = getSkeletonTop(props);
  const skeletonHeight = getSkeletonHeight(props);
  const skeletonWidth = useRef(`${Math.max(20, Math.random() * 80)}%`);
  const [characterCount, setCharacterCount] = useState<number>(
    typeof props.value === 'string' ? props.value.length : 0
  );
  const [helperRightWidth, setHelperRightWidth] = useState(0);

  const handleRenderHelperTextRight = (element: HTMLDivElement | null) => {
    if (element) {
      const width = element.getBoundingClientRect().width;
      setHelperRightWidth(width);
    }
  };

  // Since both textarea and input have event.target.value , we can safely cast here
  const handleOnChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (props.onChange) {
      (props.onChange as ChangeEventHandler<HTMLInputElement>)(event);
    }

    if (maxCharacters) {
      setCharacterCount(event.target.value.length);
    }
  };

  // Not able to test the case where the input element isn't found
  /* v8 ignore start */
  const handleOnRender = (element: HTMLDivElement | null) => {
    if (!element || !maxCharacters) return;
    // Get input or textarea element inside the wrapper
    const inputElement: HTMLInputElement | HTMLTextAreaElement | null =
      element.querySelector('input, textarea');
    if (inputElement) {
      setCharacterCount(inputElement.value.length);
    }
  };
  /* v8 ignore end */

  useEffect(() => {
    if (
      typeof props.value === 'string' &&
      maxCharacters &&
      props.value.length !== characterCount
    ) {
      setCharacterCount(props.value.length);
    }
  }, [characterCount, maxCharacters, props.value]);

  return (
    <Wrapper
      data-loading={loading || undefined}
      data-input-cell-variant={usingVariant}
      data-input-cell-locked={usingLocked || undefined}
      data-input-cell-autofilled={usingAutofilled || undefined}
      data-input-cell-leading={usingLeadingContent || undefined}
      ref={handleOnRender}
      $variant={usingVariant}
      $disabled={loading ? false : props.disabled}
      $locked={usingLocked}
      $autofilled={usingAutofilled}
      $lightBackground={lightBackground}
      $helperRightWidth={helperRightWidth}
      style={{
        marginBottom:
          !props.helperText && maxCharacters
            ? `calc(${spacings.small} + 1rem)`
            : 0,
      }}
    >
      <Base
        {...baseProps}
        label={
          baseProps.label ? (
            <LabelWrapper>
              {baseProps.label}
              {explanation && (
                <InputExplanation position={explanationPosition}>
                  {explanation}
                </InputExplanation>
              )}
            </LabelWrapper>
          ) : undefined
        }
        disabled={loading || props.disabled}
        onChange={handleOnChange as never} // Bypass TS error caused by union of input and textarea attributes
      />
      {loading && (
        <Loader
          className="skeleton"
          role="progressbar"
          style={{
            top: skeletonTop,
            height: skeletonHeight,
            width: skeletonWidth.current,
          }}
        />
      )}
      {maxCharacters && (
        <MaxCharactersText
          ref={handleRenderHelperTextRight}
          variant="helper"
          group="input"
          color={
            baseProps.variant
              ? VARIANT_COLORS[baseProps.variant]
              : colors.text.static_icons__tertiary.rgba
          }
          style={{
            bottom: props.helperText
              ? '0'
              : `calc((${spacings.small} + 1rem) * -1)`,
          }}
        >
          {characterCount} / {maxCharacters}
        </MaxCharactersText>
      )}
    </Wrapper>
  );
};

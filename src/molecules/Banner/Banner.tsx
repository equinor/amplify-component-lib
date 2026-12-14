import { ComponentPropsWithRef, FC, isValidElement, ReactNode } from 'react';

import { Icon, Typography } from '@equinor/eds-core-react';
import { close } from '@equinor/eds-icons';

import {
  Actions,
  Container,
  Content,
  DismissButton,
  Message,
} from './Banner.styles';
import { BANNER_BUTTON_COLORS } from './Banner.tokens';
import { getVariantIcon } from './Banner.utils';
import { Button, ButtonProps } from 'src/molecules/Button/Button';

export interface BannerActionConfig extends Omit<ButtonProps, 'children'> {
  label: ReactNode;
}

const ACTION_VARIANTS = ['filled', 'outlined', 'ghost'] as const;

function isActionConfig(action: unknown): action is BannerActionConfig {
  return (
    typeof action === 'object' &&
    action !== null &&
    !isValidElement(action) &&
    'label' in action
  );
}

export interface BannerProps extends ComponentPropsWithRef<'div'> {
  variant: 'info' | 'warning' | 'danger' | 'success';
  children: ReactNode;
  /** Configs default to ghost/outlined/filled from left to right; JSX allows custom actions. */
  actions?: ReactNode | BannerActionConfig[];
  /** Requests dismissal; the caller controls visibility. */
  onDismiss?: () => void;
}

export const Banner: FC<BannerProps> = ({
  variant,
  children,
  actions,
  onDismiss,
  ...rest
}) => {
  const buttonColor = BANNER_BUTTON_COLORS[variant];
  const actionNodes =
    Array.isArray(actions) && actions.every(isActionConfig)
      ? actions.map(
          ({ label, variant: buttonVariant, color, ...buttonProps }, index) => (
            <Button
              key={index}
              variant={
                buttonVariant ??
                ACTION_VARIANTS[actions.length - 1 - index] ??
                'ghost'
              }
              color={color ?? buttonColor}
              {...buttonProps}
            >
              {label}
            </Button>
          )
        )
      : actions;

  return (
    <Container $variant={variant} {...rest}>
      <Message $variant={variant}>
        <Icon data={getVariantIcon(variant)} size={24} aria-hidden />
        <Content>
          {typeof children === 'string' ? (
            <Typography variant="body_long">{children}</Typography>
          ) : (
            children
          )}
        </Content>
      </Message>
      {(actionNodes != null || onDismiss) && (
        <Actions>
          {actionNodes}
          {onDismiss && (
            <DismissButton
              icon={close}
              variant="ghost"
              color={buttonColor}
              aria-label="Dismiss banner"
              onClick={onDismiss}
            />
          )}
        </Actions>
      )}
    </Container>
  );
};

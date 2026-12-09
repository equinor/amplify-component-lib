import { FC, MouseEvent, MouseEventHandler } from 'react';

import { Icon, Typography } from '@equinor/eds-core-react';
import { IconData } from '@equinor/eds-icons';

import { SpacingsMode } from 'src/atoms';
import { Variants } from 'src/atoms/types/variants';
import { IconButton } from 'src/molecules';
import {
  ActionsWrapper,
  Container,
  TextWrapper,
  Unit,
  Wrapper,
} from 'src/molecules/TableHeader/TableHeader.styles';
import {
  getLeadingIcon,
  getLeadingIconColor,
  getSortingIcon,
  getTextColor,
} from 'src/molecules/TableHeader/TableHeader.utils';

export interface TableHeaderProps {
  as?: 'th' | 'div';
  variant?: Extract<Variants, 'error' | 'warning'>;
  onClick?: MouseEventHandler;
  leadingIcon?: IconData;
  trailingAction?: {
    icon: IconData;
    onClick: () => void;
  };
  sorting?: {
    isSorting?: 'asc' | 'desc';
    onSortClick?: MouseEventHandler;
  };
  unit?: string;
  children: string;
}

/**
 * @param as - HTML element to render as
 * @param variant - Form variant (error, warning)
 * @param onClick - Click handler for the cell
 * @param leadingIcon - Icon to display before the text, only has defaults when a variant has been set
 * @param trailingAction - Button with icon after text, but before sort icon
 * @param sorting - If the sorting should be enabled, { isSorting, onSortClick } where isSorting determines if the sort icon is shown and onSortClick is the click handler for sorting
 * @param unit - Unit shown after the header text on the same line, styled like the InfoElement unit
 * @param children - Text content of the header cell
 */
export const TableHeader: FC<TableHeaderProps> = ({
  as = 'th',
  variant,
  onClick,
  sorting,
  leadingIcon,
  trailingAction,
  unit,
  children,
}) => {
  const usingLeadingIcon = getLeadingIcon({
    variant,
    leadingIcon,
  });

  const textColor = getTextColor({
    variant,
    onClick,
  });

  const handleOnContainerClick = (event: MouseEvent) => {
    if (onClick) onClick(event);
    else sorting?.onSortClick?.(event);
  };

  return (
    <Wrapper as={as}>
      <Container
        $hasOnClick={!!onClick}
        $hasOnSort={!!sorting}
        $variant={variant}
        onClick={handleOnContainerClick}
      >
        {usingLeadingIcon && (
          <Icon
            data={usingLeadingIcon}
            color={getLeadingIconColor({
              variant,
              onClick,
            })}
          />
        )}
        <TextWrapper>
          <Typography variant="cell_header" group="table" color={textColor}>
            {children}
          </Typography>
          {unit && (
            <Unit group="paragraph" variant="body_short">
              {unit}
            </Unit>
          )}
        </TextWrapper>
        {(!!trailingAction || !!sorting) && (
          <ActionsWrapper>
            {trailingAction && (
              <IconButton
                data-spacings-mode={SpacingsMode.COMPACT}
                variant="ghost"
                onClick={trailingAction.onClick}
                icon={trailingAction.icon}
              />
            )}
            {sorting?.isSorting && (
              <IconButton
                icon={getSortingIcon(sorting.isSorting)}
                className="sort-button"
                onClick={onClick ? sorting.onSortClick : undefined}
                data-spacings-mode={SpacingsMode.COMPACT}
                variant="ghost"
              />
            )}
            {sorting && !sorting.isSorting && (
              // Reserves the sort button's space so the header width doesn't change when sorting toggles
              <IconButton
                icon={getSortingIcon('asc')}
                aria-hidden
                tabIndex={-1}
                style={{ visibility: 'hidden' }}
                data-spacings-mode={SpacingsMode.COMPACT}
                variant="ghost"
              />
            )}
          </ActionsWrapper>
        )}
      </Container>
    </Wrapper>
  );
};

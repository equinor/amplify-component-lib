import { FC, useEffect, useMemo, useRef, useState } from 'react';

import { Icon, Menu } from '@equinor/eds-core-react';
import { chevron_down, chevron_up } from '@equinor/eds-icons';
import {
  Link as TanstackLink,
  useLocation,
  useMatchRoute,
} from '@tanstack/react-router';

import { SearchableSubMenu } from './SearchableSubMenu';
import { usePrevious } from 'src/atoms/hooks/usePrevious';
import { colors, spacings } from 'src/atoms/style';
import { SideBarMenuItemWithItems } from 'src/atoms/types/SideBar';
import { Tooltip } from 'src/molecules/Tooltip/Tooltip';
import {
  Child,
  IconContainer,
  ItemText,
  MenuItemWrapper,
} from 'src/organisms/SideBar/MenuItem/MenuItem.styles';
import { useSideBar } from 'src/providers/SideBarProvider';

import styled, { css } from 'styled-components';

interface ParentProps {
  $open: boolean;
  $active: boolean;
  $expanded: boolean;
}

const Parent = styled.button<ParentProps>`
  position: relative;
  width: 100%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-self: stretch;
  align-items: center;
  height: 64px;
  min-width: 64px;
  padding: ${spacings.medium};
  gap: ${spacings.medium};
  box-sizing: border-box;
  border-bottom: 1px solid ${colors.ui.background__medium.rgba};
  background: ${({ $active, $expanded }) => {
    if ($active) return colors.interactive.primary__selected_highlight.rgba;
    if ($expanded) return colors.interactive.table__header__fill_resting.rgba;
    return 'transparent';
  }};
  text-decoration: none;
  transition: background 0.1s ease-out;

  &:hover {
    text-decoration: none;
    background: ${({ $active, $expanded }) => {
      if ($active) return colors.interactive.primary__selected_hover.rgba;
      if ($expanded) return colors.ui.background__medium.rgba;
      return colors.interactive.primary__hover_alt.rgba;
    }};
    svg {
      fill: ${colors.interactive.primary__hover.rgba};
    }
  }

  ${({ $open }) =>
    !$open &&
    css`
      &:after {
        position: absolute;
        right: -7px; // 1px border offset from 8px width
        bottom: 0;
        height: 0;
        width: 0;
        border-color: transparent;
        border-bottom-color: ${colors.interactive.primary__resting.rgba};
        border-style: solid;
        border-width: 8px;
        content: '';
        z-index: 500;
      }
    `}
`;

const StyledMenu = styled(Menu)`
  max-height: 80vh;
  overflow-y: auto;
`;

export type CollapsableMenuItemProps = SideBarMenuItemWithItems;

export const CollapsableMenuItem: FC<CollapsableMenuItemProps> = ({
  icon,
  name,
  items,
  isSearchable = false,
  ...rest
}) => {
  const { href } = useLocation();
  const matchRoute = useMatchRoute();
  const previousHref = usePrevious(href);
  const { isOpen } = useSideBar();
  const previousIsOpen = usePrevious(isOpen);
  const isActive = items.some((item) => !!matchRoute({ ...item }));
  const parentRef = useRef<HTMLButtonElement | null>(null);
  const [expanded, setExpanded] = useState(false);

  const handleOnToggleExpanded = () => setExpanded((prev) => !prev);

  useEffect(() => {
    if (
      (previousIsOpen && !isOpen && expanded) ||
      (previousHref !== href && expanded && !isOpen)
    ) {
      setExpanded(false);
    }
  }, [expanded, href, isOpen, previousHref, previousIsOpen]);

  const parentContent = useMemo(() => {
    return (
      <Tooltip title={isOpen ? '' : name} placement="right">
        <MenuItemWrapper>
          <Parent
            ref={parentRef}
            $open={isOpen}
            $active={isActive}
            $expanded={expanded}
            onClick={handleOnToggleExpanded}
            aria-label={name}
            aria-expanded={expanded}
            aria-haspopup={isOpen ? undefined : 'menu'}
            {...rest}
          >
            <IconContainer data-testid="icon-container">
              <Icon
                data={icon}
                size={24}
                color={colors.interactive.primary__resting.rgba}
              />
            </IconContainer>
            {isOpen && (
              <>
                <ItemText
                  $active={false}
                  $disabled={false}
                  variant="button"
                  group="navigation"
                >
                  {name}
                </ItemText>
                <Icon
                  data={expanded ? chevron_up : chevron_down}
                  size={24}
                  color={colors.interactive.primary__resting.rgba}
                />
              </>
            )}
          </Parent>
        </MenuItemWrapper>
      </Tooltip>
    );
  }, [expanded, icon, isActive, isOpen, name, rest]);

  if (expanded && isOpen) {
    return (
      <>
        {parentContent}
        {isSearchable ? (
          <SearchableSubMenu items={items} name={name} isOpen={isOpen} />
        ) : (
          items.map(({ icon: itemIcon, ...item }, index) => (
            <Child key={index} $disabled={item.disabled || false} {...item}>
              {itemIcon && (
                <IconContainer data-testid="sub-item-icon">
                  <Icon data={itemIcon} size={24} />
                </IconContainer>
              )}
              <ItemText
                $active={isActive}
                $disabled={item.disabled || false}
                variant="button"
                group="navigation"
              >
                {item.name}
              </ItemText>
            </Child>
          ))
        )}
      </>
    );
  }

  if (expanded) {
    return (
      <>
        {parentContent}
        <StyledMenu
          open
          anchorEl={parentRef.current}
          placement="right-start"
          onClose={handleOnToggleExpanded}
        >
          {isSearchable ? (
            <SearchableSubMenu items={items} name={name} isOpen={isOpen} />
          ) : (
            items.map(({ icon: itemIcon, ...item }) => (
              <Menu.Item
                as={TanstackLink}
                key={`${item.to}-${item.name}`}
                active={!!matchRoute({ ...item })}
                style={{
                  width: '256px',
                  ...(itemIcon && {
                    minHeight: '48px',
                    paddingBlock: '12px',
                    boxSizing: 'border-box',
                  }),
                }}
                {...item}
              >
                {itemIcon && (
                  <Icon
                    data={itemIcon}
                    size={24}
                    color={colors.interactive.primary__resting.rgba}
                    data-testid="sub-item-icon"
                  />
                )}
                {item.name}
              </Menu.Item>
            ))
          )}
        </StyledMenu>
      </>
    );
  }

  return parentContent;
};

import React from 'react';
import type { ReactNode, PropsWithChildren } from 'react';
import { ContainerPage } from './ContainerPage';
import { PlainPage } from './PlainPage';
import type { Breakpoint } from '@mui/material';

export interface PageProps
  extends PropsWithChildren<{
    overflow?: 'auto' | 'hidden';
    container?: boolean;
    variant?: 'lg' | 'xl';
    header?: ReactNode;
    subheader?: ReactNode;
    synopsis?: ReactNode;
    center?: boolean;
    divider?: boolean;
    maxWidth?: Breakpoint | false;
    breadcrumbs?: { path?: string; disabled?: boolean; title: string; onClick?: () => void }[];
    backIcon?: boolean;
    onBack?: () => void;
    actionButton?: ReactNode;
    actionIcon?: boolean;
    onActionIcon?: () => void;
    tabs?: ReactNode;
    showSearch?: boolean;
    onSearch?: (query: string) => void;
    [key: string]: any;
  }> {}

export const Page: React.FC<PageProps> = ({
  container = true,
  maxWidth = 'lg',
  header,
  subheader,
  synopsis,
  breadcrumbs,
  divider = true,
  center,
  overflow,
  variant,
  backIcon = false,
  onBack,
  actionButton,
  actionIcon = false,
  onActionIcon,
  tabs,
  showSearch = false,
  onSearch,
  children,
  ...props
}) => {
  const commonProps = {
    header,
    subheader,
    synopsis,
    breadcrumbs,
    divider,
    center,
    overflow,
    backIcon,
    onBack,
    actionButton,
    actionIcon,
    onActionIcon,
    tabs,
    showSearch,
    onSearch,
  };

  return container ? (
    <ContainerPage maxWidth={maxWidth} {...commonProps} {...props}>
      {children}
    </ContainerPage>
  ) : (
    <PlainPage {...commonProps} {...props}>
      {children}
    </PlainPage>
  );
};

export default Page;

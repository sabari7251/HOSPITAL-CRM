import React from 'react';
import { Box, type BoxProps } from '@mui/material';
import { PageHeader } from './PageHeader';

export interface PlainPageProps extends BoxProps {
  header?: React.ReactNode;
  subheader?: React.ReactNode;
  synopsis?: React.ReactNode;
  breadcrumbs?: { path?: string; disabled?: boolean; title: string; onClick?: () => void }[];
  divider?: boolean;
  center?: boolean;
  overflow?: 'auto' | 'hidden';
  backIcon?: boolean;
  onBack?: () => void;
  actionButton?: React.ReactNode;
  actionIcon?: boolean;
  onActionIcon?: () => void;
  tabs?: React.ReactNode;
  showSearch?: boolean;
  onSearch?: (query: string) => void;
  children: React.ReactNode;
}

export const PlainPage: React.FC<PlainPageProps> = ({
  header,
  subheader,
  synopsis,
  breadcrumbs,
  divider = true,
  center = false,
  overflow = 'auto',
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
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        width: '100%',
        overflow,
      }}
    >
      {(header || subheader || synopsis || breadcrumbs) && (
        <PageHeader
          header={header}
          subheader={subheader}
          synopsis={synopsis}
          breadcrumbs={breadcrumbs}
          divider={divider}
          backIcon={backIcon}
          onBack={onBack}
          actionButton={actionButton}
          actionIcon={actionIcon}
          onActionIcon={onActionIcon}
          tabs={tabs}
          showSearch={showSearch}
          onSearch={onSearch}
        />
      )}

      <Box
        {...props}
        sx={{
          flex: 1,
          py: { xs: 2, md: 3 },
          px: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: center ? 'center' : 'flex-start',
          alignItems: center ? 'center' : 'stretch',
          ...props.sx,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default PlainPage;

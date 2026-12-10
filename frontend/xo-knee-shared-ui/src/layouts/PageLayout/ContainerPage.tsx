import React from 'react';
import { Box, Container, type ContainerProps } from '@mui/material';
import { PageHeader } from './PageHeader';

export interface ContainerPageProps extends ContainerProps {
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

export const ContainerPage: React.FC<ContainerPageProps> = ({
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

      <Container
        {...props}
        sx={{
          flex: 1,
          py: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: center ? 'center' : 'flex-start',
          alignItems: center ? 'center' : 'stretch',
          ...props.sx,
        }}
      >
        {children}
      </Container>
    </Box>
  );
};

export default ContainerPage;

import React from 'react';
import { Box, Skeleton, Grid, Card, CardContent, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

interface SkeletonLoaderProps {
  type: 'card' | 'table' | 'chart' | 'list' | 'form';
  count?: number;
  height?: number | string;
}

/**
 * Skeleton Loader Component
 * Displays skeleton placeholders while loading data
 */
const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type, count = 3, height = 200 }) => {
  switch (type) {
    case 'card':
      return (
        <Grid container spacing={3}>
          {Array.from({ length: count }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="80%" height={32} sx={{ mb: 2 }} />
                  <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="90%" height={20} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      );

    case 'table':
      return (
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <TableCell key={i}>
                    <Skeleton variant="text" />
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {Array.from({ length: count }).map((_, rowI) => (
                <TableRow key={rowI}>
                  {Array.from({ length: 6 }).map((_, colI) => (
                    <TableCell key={colI}>
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      );

    case 'chart':
      return (
        <Card>
          <CardContent>
            <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, height }}>
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton
                  key={i}
                  variant="rectangular"
                  width="100%"
                  height={Math.random() * 100 + 50}
                  sx={{ flex: 1 }}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      );

    case 'list':
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Array.from({ length: count }).map((_, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 2, p: 2, border: '1px solid #eee', borderRadius: 1 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
                <Skeleton variant="text" width="40%" height={20} />
              </Box>
            </Box>
          ))}
        </Box>
      );

    case 'form':
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Array.from({ length: count }).map((_, i) => (
            <Box key={i}>
              <Skeleton variant="text" width="20%" height={24} sx={{ mb: 1 }} />
              <Skeleton variant="rectangular" width="100%" height={40} />
            </Box>
          ))}
        </Box>
      );

    default:
      return <Skeleton variant="rectangular" width="100%" height={height} />;
  }
};

export default SkeletonLoader;

import React, { lazy, Suspense } from 'react';
import { Box, Skeleton, type SxProps, type Theme } from '@mui/material';
import type { ApexOptions } from 'apexcharts';

/**
 * Chart — a thin, theme-agnostic wrapper over react-apexcharts (lazy-loaded so
 * ApexCharts stays out of the initial bundle). Pair with useChart() for
 * theme-driven base options. Ported from vui-kit-v2's chart component.
 *
 *   const options = useChart({ xaxis: { categories } });
 *   <Chart type="line" series={series} options={options} height={320} />
 */
const ApexChart = lazy(() => import('react-apexcharts'));

export type ChartType =
  | 'line' | 'area' | 'bar' | 'pie' | 'donut' | 'radialBar'
  | 'scatter' | 'bubble' | 'heatmap' | 'candlestick' | 'radar' | 'polarArea';

export interface ChartProps {
  type: ChartType;
  series: ApexOptions['series'];
  options: ApexOptions;
  width?: number | string;
  height?: number | string;
  sx?: SxProps<Theme>;
  className?: string;
}

export const Chart: React.FC<ChartProps> = ({
  type,
  series,
  options,
  width = '100%',
  height = 320,
  sx,
  className,
}) => {
  return (
    <Box
      className={className}
      sx={{
        width: '100%',
        flexShrink: 0,
        position: 'relative',
        borderRadius: 1.5,
        '& .apexcharts-canvas': { mx: 'auto' },
        ...sx,
      }}
    >
      <Suspense fallback={<Skeleton variant="rounded" width={width} height={height} />}>
        <ApexChart type={type} series={series} options={options} width={width} height={height} />
      </Suspense>
    </Box>
  );
};

export default Chart;

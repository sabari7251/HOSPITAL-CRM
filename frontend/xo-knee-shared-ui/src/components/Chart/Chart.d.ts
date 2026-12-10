import React from 'react';
import { type SxProps, type Theme } from '@mui/material';
import type { ApexOptions } from 'apexcharts';
export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'donut' | 'radialBar' | 'scatter' | 'bubble' | 'heatmap' | 'candlestick' | 'radar' | 'polarArea';
export interface ChartProps {
    type: ChartType;
    series: ApexOptions['series'];
    options: ApexOptions;
    width?: number | string;
    height?: number | string;
    sx?: SxProps<Theme>;
    className?: string;
}
export declare const Chart: React.FC<ChartProps>;
export default Chart;
//# sourceMappingURL=Chart.d.ts.map
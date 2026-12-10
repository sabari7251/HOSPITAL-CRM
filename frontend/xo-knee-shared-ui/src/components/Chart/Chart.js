import { jsx as _jsx } from "react/jsx-runtime";
import { lazy, Suspense } from 'react';
import { Box, Skeleton } from '@mui/material';
/**
 * Chart — a thin, theme-agnostic wrapper over react-apexcharts (lazy-loaded so
 * ApexCharts stays out of the initial bundle). Pair with useChart() for
 * theme-driven base options. Ported from vui-kit-v2's chart component.
 *
 *   const options = useChart({ xaxis: { categories } });
 *   <Chart type="line" series={series} options={options} height={320} />
 */
const ApexChart = lazy(() => import('react-apexcharts'));
export const Chart = ({ type, series, options, width = '100%', height = 320, sx, className, }) => {
    return (_jsx(Box, { className: className, sx: {
            width: '100%',
            flexShrink: 0,
            position: 'relative',
            borderRadius: 1.5,
            '& .apexcharts-canvas': { mx: 'auto' },
            ...sx,
        }, children: _jsx(Suspense, { fallback: _jsx(Skeleton, { variant: "rounded", width: width, height: height }), children: _jsx(ApexChart, { type: type, series: series, options: options, width: width, height: height }) }) }));
};
export default Chart;
//# sourceMappingURL=Chart.js.map
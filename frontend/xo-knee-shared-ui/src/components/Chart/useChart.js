import { useTheme } from '@mui/material/styles';
/**
 * useChart — theme-aware base ApexCharts options (ported from vui-kit-v2's
 * use-chart, adapted to XO's non-CSS-vars MUI theme). Reads the active
 * palette/typography so charts automatically re-color when the brand theme or
 * light/dark mode changes. Merge your series-specific options on top.
 */
export function useChart(options) {
    const theme = useTheme();
    return deepMerge(baseChartOptions(theme), options ?? {});
}
function baseChartOptions(theme) {
    const LABEL_TOTAL = {
        show: true,
        label: 'Total',
        color: theme.palette.text.secondary,
        fontSize: theme.typography.subtitle2.fontSize,
        fontWeight: theme.typography.subtitle2.fontWeight,
    };
    const LABEL_VALUE = {
        offsetY: 8,
        color: theme.palette.text.primary,
        fontSize: theme.typography.h4.fontSize,
        fontWeight: theme.typography.h4.fontWeight,
    };
    return {
        chart: {
            toolbar: { show: false },
            zoom: { enabled: false },
            parentHeightOffset: 0,
            fontFamily: theme.typography.fontFamily,
            foreColor: theme.palette.text.disabled,
            animations: {
                enabled: true,
                speed: 360,
                animateGradually: { enabled: true, delay: 120 },
                dynamicAnimation: { enabled: true, speed: 360 },
            },
        },
        colors: [
            theme.palette.primary.main,
            theme.palette.warning.main,
            theme.palette.info.main,
            theme.palette.error.main,
            theme.palette.success.main,
            theme.palette.warning.dark,
            theme.palette.secondary.main,
            theme.palette.info.dark,
            theme.palette.primary.dark,
        ],
        states: {
            hover: { filter: { type: 'darken', value: 0.88 } },
            active: { filter: { type: 'darken', value: 0.88 } },
        },
        fill: {
            opacity: 1,
            gradient: {
                type: 'vertical',
                shadeIntensity: 0,
                opacityFrom: 0.4,
                opacityTo: 0,
                stops: [0, 100],
            },
        },
        dataLabels: { enabled: false },
        stroke: { width: 2.5, curve: 'smooth', lineCap: 'round' },
        grid: {
            strokeDashArray: 3,
            borderColor: theme.palette.divider,
            padding: { top: 0, right: 0, bottom: 0 },
            xaxis: { lines: { show: false } },
        },
        xaxis: { axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { tickAmount: 5 },
        markers: { size: 0, strokeColors: theme.palette.background.paper },
        tooltip: { theme: theme.palette.mode, fillSeriesColor: false, x: { show: true } },
        legend: {
            show: false,
            position: 'top',
            fontWeight: 500,
            fontSize: '13px',
            horizontalAlign: 'right',
            markers: { size: 6 },
            labels: { colors: theme.palette.text.primary },
            itemMargin: { horizontal: 8, vertical: 8 },
        },
        plotOptions: {
            bar: { borderRadius: 4, columnWidth: '48%', borderRadiusApplication: 'end' },
            pie: {
                donut: { labels: { show: true, value: { ...LABEL_VALUE }, total: { ...LABEL_TOTAL } } },
            },
            radialBar: {
                hollow: { margin: -8, size: '100%' },
                track: { margin: -8, strokeWidth: '50%' },
                dataLabels: { value: { ...LABEL_VALUE }, total: { ...LABEL_TOTAL } },
            },
            radar: {
                polygons: {
                    strokeColors: theme.palette.divider,
                    connectorColors: theme.palette.divider,
                },
            },
        },
        responsive: [
            {
                breakpoint: theme.breakpoints.values.sm,
                options: { plotOptions: { bar: { borderRadius: 3, columnWidth: '80%' } } },
            },
            {
                breakpoint: theme.breakpoints.values.md,
                options: { plotOptions: { bar: { columnWidth: '60%' } } },
            },
        ],
    };
}
/** Minimal deep-merge (plain objects + arrays) so callers can override any nested option. */
function deepMerge(base, override) {
    const out = Array.isArray(base) ? [...base] : { ...base };
    for (const key of Object.keys(override)) {
        const bv = base[key];
        const ov = override[key];
        if (bv && ov && typeof bv === 'object' && typeof ov === 'object' && !Array.isArray(ov)) {
            out[key] = deepMerge(bv, ov);
        }
        else {
            out[key] = ov;
        }
    }
    return out;
}
//# sourceMappingURL=useChart.js.map
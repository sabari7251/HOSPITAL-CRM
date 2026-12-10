import React, { type ReactNode } from 'react';
import type { StatusTone } from '../../models/common';
export interface StatCardProps {
    label: string;
    value: string | number;
    /** Small trailing indicator, e.g. a sparkline, delta chip, or icon. */
    trailing?: ReactNode;
    tone?: StatusTone;
    icon?: ReactNode;
}
/**
 * Professional metric card for dashboards with gradient background,
 * icon, and tone-based styling. Used for KPIs across all MFE dashboards.
 */
export declare function StatCard({ label, value, trailing, tone, icon }: StatCardProps): React.JSX.Element;
//# sourceMappingURL=StatCard.d.ts.map
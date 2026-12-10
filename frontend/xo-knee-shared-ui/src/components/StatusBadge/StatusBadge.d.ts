import React from 'react';
import type { StatusTone } from '../../models/common';
export interface StatusBadgeProps {
    label: string;
    tone?: StatusTone;
    size?: 'small' | 'medium';
}
/**
 * Status is always communicated via label + icon, never color alone
 * (accessibility requirement from the design system spec). Use this
 * for any patient/appointment/order/ticket status across all MFEs
 * instead of ad-hoc colored Chips.
 */
export declare function StatusBadge({ label, tone, size }: StatusBadgeProps): React.JSX.Element;
//# sourceMappingURL=StatusBadge.d.ts.map
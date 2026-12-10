import React from 'react';
import {
  Button as MuiButton,
  CircularProgress,
  type SxProps,
  type Theme,
} from '@mui/material';
import {
  Plus,
  RotateCw,
  Send,
  Download,
  Printer,
  FileMinus,
  Edit2,
  Eye,
  FileText,
  CreditCard,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export type ErpActionType =
  | 'create-quote'
  | 'create-invoice'
  | 'add-item'
  | 'convert-to-order'
  | 'convert-to-invoice'
  | 'download-pdf'
  | 'print'
  | 'send'
  | 'credit-note'
  | 'edit'
  | 'view'
  | 'new-customer'
  | 'new-vendor'
  | 'record-payment'
  | 'add-expense'
  | 'payment'
  | 'cancel'
  | 'custom';

export type ErpActionSize = 'small' | 'medium' | 'large';
export type ErpActionVariant = 'contained' | 'outlined' | 'soft' | 'text';
export type ErpActionTone = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'neutral';

export interface ErpActionButtonProps {
  /** Pre-configured standard ERP action or 'custom' */
  action?: ErpActionType;
  /** Custom label to override the preset action label */
  label?: string;
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Visual variant: 'contained' | 'outlined' | 'soft' | 'text' */
  variant?: ErpActionVariant;
  /** Size token: 'small' (32px) | 'medium' (38px, default) | 'large' (42px) */
  size?: ErpActionSize;
  /** Color tone */
  tone?: ErpActionTone;
  /** Alias for `tone`, kept for call-sites that spell the colour as `actionType`. */
  actionType?: ErpActionTone;
  /** Custom start icon override */
  startIcon?: React.ReactNode;
  /** Alias for `startIcon`. */
  icon?: React.ReactNode;
  /** Custom end icon */
  endIcon?: React.ReactNode;
  /** Full width button */
  fullWidth?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Loading spinner state */
  loading?: boolean;
  /** HTML button type */
  type?: 'button' | 'submit' | 'reset';
  /** Additional SX style overrides */
  sx?: SxProps<Theme>;
  /** Children (alternative to label) */
  children?: React.ReactNode;
}

interface ActionPresetConfig {
  label: string;
  variant: ErpActionVariant;
  icon: (iconSize: number) => React.ReactNode;
  tone: ErpActionTone;
}

const ACTION_PRESETS: Record<Exclude<ErpActionType, 'custom'>, ActionPresetConfig> = {
  'create-quote': {
    label: 'Create Quote',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'create-invoice': {
    label: 'New Invoice',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'add-item': {
    label: 'Add Item',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'convert-to-order': {
    label: 'Convert to Sales Order',
    variant: 'contained',
    icon: (s) => <RotateCw size={s} />,
    tone: 'primary',
  },
  'convert-to-invoice': {
    label: 'Convert to Invoice',
    variant: 'contained',
    icon: (s) => <RotateCw size={s} />,
    tone: 'primary',
  },
  'download-pdf': {
    label: 'PDF',
    variant: 'outlined',
    icon: (s) => <Download size={s} />,
    tone: 'primary',
  },
  'print': {
    label: 'Print',
    variant: 'outlined',
    icon: (s) => <Printer size={s} />,
    tone: 'neutral',
  },
  'send': {
    label: 'Send',
    variant: 'outlined',
    icon: (s) => <Send size={s} />,
    tone: 'primary',
  },
  'credit-note': {
    label: 'Credit Note',
    variant: 'outlined',
    icon: (s) => <FileMinus size={s} />,
    tone: 'primary',
  },
  'edit': {
    label: 'Edit',
    variant: 'outlined',
    icon: (s) => <Edit2 size={s} />,
    tone: 'primary',
  },
  'view': {
    label: 'View',
    variant: 'outlined',
    icon: (s) => <Eye size={s} />,
    tone: 'neutral',
  },
  'new-customer': {
    label: 'New Customer',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'new-vendor': {
    label: 'New Vendor',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'record-payment': {
    label: 'Record Payment',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'add-expense': {
    label: 'Add Expense',
    variant: 'contained',
    icon: (s) => <Plus size={s} />,
    tone: 'primary',
  },
  'payment': {
    label: 'Collect Payment',
    variant: 'contained',
    icon: (s) => <CreditCard size={s} />,
    tone: 'primary',
  },
  'cancel': {
    label: 'Cancel',
    variant: 'outlined',
    icon: () => null,
    tone: 'neutral',
  },
};

const SIZE_CONFIGS: Record<ErpActionSize, { height: number; fontSize: string; iconSize: number; px: number; borderRadius: string }> = {
  small: {
    height: 32,
    fontSize: '0.75rem',
    iconSize: 14,
    px: 1.25,
    borderRadius: '6px',
  },
  medium: {
    height: 38,
    fontSize: '0.8125rem',
    iconSize: 15,
    px: 1.75,
    borderRadius: '8px',
  },
  large: {
    height: 42,
    fontSize: '0.875rem',
    iconSize: 18,
    px: 2.2,
    borderRadius: '8px',
  },
};

/**
 * ErpActionButton - Canonical Standardized Action Button for ERP Workflows
 * Enforces uniform button heights, icon sizes, and pre-configured ERP action presets.
 */
export function ErpActionButton({
  action = 'custom',
  label,
  onClick,
  variant,
  size = 'medium',
  tone,
  actionType,
  startIcon,
  icon,
  endIcon,
  fullWidth = false,
  disabled = false,
  loading = false,
  type = 'button',
  sx,
  children,
}: ErpActionButtonProps) {
  const preset = action !== 'custom' ? ACTION_PRESETS[action] : undefined;

  const resolvedLabel = label || children || preset?.label || '';
  const resolvedVariant = variant || preset?.variant || 'contained';
  const resolvedTone = tone || actionType || preset?.tone || 'primary';
  const sizeConfig = SIZE_CONFIGS[size] || SIZE_CONFIGS.medium;

  const explicitIcon = startIcon !== undefined ? startIcon : icon;
  const resolvedStartIcon =
    explicitIcon !== undefined
      ? explicitIcon
      : preset
      ? preset.icon(sizeConfig.iconSize)
      : null;

  // Base styling for ERP Action Button
  const getVariantStyles = (): Record<string, any> => {
    if (resolvedVariant === 'contained') {
      if (resolvedTone === 'success') {
        return {
          bgcolor: '#16A34A',
          color: '#FFFFFF',
          boxShadow: 'none',
          '&:hover': { bgcolor: '#15803D', boxShadow: 'none' },
        };
      }
      if (resolvedTone === 'error') {
        return {
          bgcolor: '#DC2626',
          color: '#FFFFFF',
          boxShadow: 'none',
          '&:hover': { bgcolor: '#B91C1C', boxShadow: 'none' },
        };
      }
      return {
        bgcolor: '#2563EB',
        color: '#FFFFFF',
        boxShadow: 'none',
        '&:hover': { bgcolor: '#1D4ED8', boxShadow: 'none' },
      };
    }

    if (resolvedVariant === 'outlined') {
      if (resolvedTone === 'neutral') {
        return {
          bgcolor: '#FFFFFF',
          color: '#475569',
          border: '1px solid #E2E8F0',
          '&:hover': {
            borderColor: '#CBD5E1',
            bgcolor: '#F8FAFC',
          },
        };
      }
      return {
        bgcolor: '#FFFFFF',
        color: '#2563EB',
        border: '1px solid #2563EB',
        '&:hover': {
          borderColor: '#1D4ED8',
          bgcolor: '#EFF6FF',
        },
      };
    }

    if (resolvedVariant === 'soft') {
      return {
        bgcolor: '#EFF6FF',
        color: '#2563EB',
        border: '1px solid #DBEAFE',
        '&:hover': {
          bgcolor: '#DBEAFE',
        },
      };
    }

    // Text variant
    return {
      color: '#2563EB',
      '&:hover': { bgcolor: '#EFF6FF' },
    };
  };

  return (
    <MuiButton
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      fullWidth={fullWidth}
      startIcon={
        loading ? (
          <CircularProgress size={sizeConfig.iconSize} color="inherit" />
        ) : (
          resolvedStartIcon
        )
      }
      endIcon={endIcon}
      sx={{
        height: sizeConfig.height,
        minHeight: sizeConfig.height,
        maxHeight: sizeConfig.height,
        fontSize: sizeConfig.fontSize,
        fontWeight: 600,
        borderRadius: sizeConfig.borderRadius,
        px: sizeConfig.px,
        textTransform: 'none',
        letterSpacing: '-0.01em',
        boxSizing: 'border-box',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        transition: 'all 0.15s ease-in-out',
        ...getVariantStyles(),
        ...(sx as any),
      }}
    >
      {resolvedLabel}
    </MuiButton>
  );
}

export default ErpActionButton;

/**
 * Healthcare ERP Theme Configuration
 * Designed specifically for healthcare applications
 * 
 * Color Philosophy:
 * - Primary Navy (#0B2148): Trust, reliability, professionalism
 * - Dark Navy (#071A3A): Sidebar background, depth
 * - Brand Blue (#315FE8): Primary interaction color
 * - Bright Blue (#2563EB): Secondary interaction
 * - Soft pastels for module icons (no saturation)
 * - Professional grays for text and backgrounds
 */

export const themeConfig = {
  // Healthcare Color Palette
  palette: {
    // Primary: Navy Blue (Professional & Trustworthy)
    primary: {
      50: '#F0F5FF',
      100: '#E8EFFE',
      200: '#D4DFFD',
      300: '#B8CFFC',
      400: '#A3C4FA',
      500: '#315FE8',  // Brand Blue
      600: '#2563EB',  // Bright Blue
      700: '#1D4ED8',  // Darker
      800: '#1e40af',
      900: '#0B2148',  // Primary Navy
    },
    // Secondary: Healthcare Teal (Care & Wellness)
    secondary: {
      50: '#EFFFFE',
      100: '#DFFFFC',
      200: '#BFFFFA',
      300: '#80E0D9',
      400: '#40C1B0',
      500: '#00B4A6',  // Teal for care/wellness
      600: '#008B7F',
      700: '#006258',
      800: '#003831',
      900: '#001C18',
    },
    // Info: Light Blue (Information & Support)
    info: {
      50: '#E1F5FE',
      100: '#B3E5FC',
      200: '#81D4FA',
      300: '#4FC3F7',
      400: '#29B6F6',
      500: '#0EA5E9',
      600: '#0288D1',
      700: '#0277BD',
      800: '#01579B',
      900: '#004B7A',
    },
    // Success: Healthcare Green (Positive Outcomes)
    success: {
      50: '#F0FDF4',
      100: '#DCFCE7',
      200: '#BBF7D0',
      300: '#86EFAC',
      400: '#4ADE80',
      500: '#22C55E',  // Vibrant health green
      600: '#16A34A',
      700: '#15803D',
      800: '#166534',
      900: '#0F3718',
    },
    // Warning: Healthcare Orange (Alerts & Urgency)
    warning: {
      50: '#FFF7ED',
      100: '#FFEDD5',
      200: '#FED7AA',
      300: '#FDBA74',
      400: '#FB923C',
      500: '#F97316',  // Orange for alerts
      600: '#EA580C',
      700: '#C2410C',
      800: '#9A360D',
      900: '#7C2D12',
    },
    // Error: Healthcare Red (Critical & Emergencies)
    error: {
      50: '#FEE2E2',
      100: '#FECACA',
      200: '#FCA5A5',
      300: '#F87171',
      400: '#F54E4E',
      500: '#DC2626',  // Critical red
      600: '#B91C1C',
      700: '#991B1B',
      800: '#7F1D1D',
      900: '#5F1A1A',
    },
    // Neutral Grays (Professional)
    grey: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
    common: {
      black: '#000000',
      white: '#FFFFFF',
    },
  },

  // Healthcare Status Colors
  status: {
    online: '#22C55E',        // Green - available/online
    inProgress: '#F97316',    // Orange - in progress
    completed: '#315FE8',     // Brand Blue - completed
    urgent: '#DC2626',        // Red - urgent/critical
    pending: '#6B7280',       // Gray - pending
  },

  // Module Icon Colors (Soft Pastels)
  moduleIcons: {
    patients: {
      bg: '#E8F0FF',
      color: '#2563EB',
    },
    clinical: {
      bg: '#E7F8EF',
      color: '#16A34A',
    },
    appointments: {
      bg: '#F1E9FF',
      color: '#7C3AED',
    },
    billing: {
      bg: '#FFF0E5',
      color: '#EA7A17',
    },
    finance: {
      bg: '#E8F8EE',
      color: '#16A34A',
    },
    inventory: {
      bg: '#FFF4DF',
      color: '#D97706',
    },
    hrPayroll: {
      bg: '#FFEAF0',
      color: '#E11D48',
    },
    reports: {
      bg: '#E7F7F8',
      color: '#0891B2',
    },
  },

  // Typography fonts
  fontFamily: {
    primary: '"Inter", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    secondary: '"Inter", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },

  // CSS Variables configuration
  cssVariables: {
    colorSchemeSelector: 'data-mui-color-scheme',
  },
};

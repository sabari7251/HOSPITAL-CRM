/**
 * Icon Utilities
 * 
 * Maps icon names to Lucide React icon components
 * Used throughout the app for consistent icon rendering
 * Falls back to other icon libraries if not found in Lucide
 */

import React from 'react';
import * as LucideIcons from 'lucide-react';
// Material UI Icons as fallback
import * as MuiIcons from '@mui/icons-material';

/**
 * Get icon component by name
 * Returns a React component for the specified icon name and size
 * Falls back to Material UI icons if not found in Lucide
 * 
 * @param iconName - Name of the icon (e.g., 'Home', 'Users', 'Settings')
 * @param size - Icon size in pixels (default: 24)
 * @returns React component for the icon, or default icon if not found
 */
export function getIconComponent(
  iconName: string | undefined,
  size: number = 24
): React.ReactNode {
  if (!iconName) {
    return <LucideIcons.Circle size={size} />;
  }

  // First try Lucide icons
  const lucideIconMap: Record<string, React.ComponentType<any>> = {
    // Common navigation icons
    'Home': LucideIcons.Home,
    'Dashboard': LucideIcons.LayoutDashboard,
    'LayoutDashboard': LucideIcons.LayoutDashboard,
    'Users': LucideIcons.Users,
    'User': LucideIcons.User,
    'UserRound': LucideIcons.UserRound,
    'UsersRound': LucideIcons.UsersRound,
    'UserCog': LucideIcons.UserCog,
    'Settings': LucideIcons.Settings,
    'Cog': LucideIcons.Cog,
    'ShieldAdmin': LucideIcons.ShieldAlert,
    // Knee-clinic module icons
    'HeartHandshake': LucideIcons.HeartHandshake,
    'HeartPulse': LucideIcons.HeartPulse,
    'BedDouble': LucideIcons.BedDouble,
    'PackageCheck': LucideIcons.PackageCheck,
    'Package': LucideIcons.Package,
    'Truck': LucideIcons.Truck,
    'Wrench': LucideIcons.Wrench,
    'Beaker': LucideIcons.Beaker,
    'FlaskConical': LucideIcons.FlaskConical,
    'Image': LucideIcons.Image,
    'ImageIcon': LucideIcons.ImageIcon,
    'Stethoscope': LucideIcons.Stethoscope,
    'Menu': LucideIcons.Menu,
    'List': LucideIcons.List,
    'Search': LucideIcons.Search,
    'Plus': LucideIcons.Plus,
    'Edit': LucideIcons.Edit2,
    'Edit2': LucideIcons.Edit2,
    'Trash': LucideIcons.Trash2,
    'Trash2': LucideIcons.Trash2,
    'Archive': LucideIcons.Archive,
    'Download': LucideIcons.Download,
    'Upload': LucideIcons.Upload,
    'Share': LucideIcons.Share2,
    'Lock': LucideIcons.Lock,
    'Unlock': LucideIcons.Unlock,
    'Eye': LucideIcons.Eye,
    'EyeOff': LucideIcons.EyeOff,
    'Check': LucideIcons.Check,
    'X': LucideIcons.X,
    'ChevronDown': LucideIcons.ChevronDown,
    'ChevronUp': LucideIcons.ChevronUp,
    'ChevronLeft': LucideIcons.ChevronLeft,
    'ChevronRight': LucideIcons.ChevronRight,
    'ArrowLeft': LucideIcons.ArrowLeft,
    'ArrowRight': LucideIcons.ArrowRight,
    'ArrowDown': LucideIcons.ArrowDown,
    'ArrowUp': LucideIcons.ArrowUp,
    'MoreVertical': LucideIcons.MoreVertical,
    'MoreHorizontal': LucideIcons.MoreHorizontal,

    // Healthcare-specific icons
    'Hospital': LucideIcons.Building2,
    'Building': LucideIcons.Building,
    'Building2': LucideIcons.Building2,
    'Patient': LucideIcons.User,
    'Patients': LucideIcons.Users,
    'Medical': LucideIcons.Plus,
    'Health': LucideIcons.Heart,
    'Doctor': LucideIcons.Stethoscope,
    'Appointment': LucideIcons.Calendar,
    'Calendar': LucideIcons.Calendar,
    'Clock': LucideIcons.Clock,
    'Pill': LucideIcons.Pill,
    'Syringe': LucideIcons.Syringe,
    'Activity': LucideIcons.Activity,
    'AlertCircle': LucideIcons.AlertCircle,
    'CheckCircle': LucideIcons.CheckCircle,
    'XCircle': LucideIcons.XCircle,
    'Info': LucideIcons.Info,
    'HelpCircle': LucideIcons.HelpCircle,

    // Module-specific icons
    'HIS': LucideIcons.Database,
    'OPD': LucideIcons.Clipboard,
    'PACS': LucideIcons.ImageIcon,
    'LIMS': LucideIcons.FlaskConical,
    'Maintenance': LucideIcons.Wrench,
    'Physio': LucideIcons.Activity,
    'PROM': LucideIcons.BarChart3,
    'Enterprise': LucideIcons.Building,
    'PREM': LucideIcons.Zap,
    'Pharmacy': LucideIcons.ShoppingCart,
    'Billing': LucideIcons.CreditCard,
    'Inventory': LucideIcons.Package,
    'Reports': LucideIcons.BarChart3,
    'BarChart3': LucideIcons.BarChart3,
    'Analytics': LucideIcons.LineChart,
    'Admin': LucideIcons.Shield,
    'Shield': LucideIcons.Shield,
    'Config': LucideIcons.Sliders,
    'Sliders': LucideIcons.Sliders,
    'Workflow': LucideIcons.GitBranch,
    'Process': LucideIcons.Zap,
    'Zap': LucideIcons.Zap,
    'Form': LucideIcons.FormInput,
    'Document': LucideIcons.FileText,
    'FileText': LucideIcons.FileText,
    'Folder': LucideIcons.Folder,
    'File': LucideIcons.File,
    'Mail': LucideIcons.Mail,
    'Bell': LucideIcons.Bell,
    'LogOut': LucideIcons.LogOut,
    'Login': LucideIcons.LogIn,

    // UI control icons
    'Filter': LucideIcons.Filter,
    'Sort': LucideIcons.ArrowUpDown,
    'Refresh': LucideIcons.RotateCw,
    'Save': LucideIcons.Save,
    'Cancel': LucideIcons.Ban,
    'Close': LucideIcons.X,
    'Print': LucideIcons.Printer,
    'Phone': LucideIcons.Phone,
    'Mail2': LucideIcons.Mail,
    'Map': LucideIcons.MapPin,
    'Link': LucideIcons.Link,
    'ExternalLink': LucideIcons.ExternalLink,
    'Copy': LucideIcons.Copy,
    'Code': LucideIcons.Code,
    'Tool': LucideIcons.Wrench,
    'Briefcase': LucideIcons.Briefcase,
    'Award': LucideIcons.Award,
    'Target': LucideIcons.Target,
    'TrendingUp': LucideIcons.TrendingUp,
    'TrendingDown': LucideIcons.TrendingDown,
    'Percent': LucideIcons.Percent,
    'DollarSign': LucideIcons.DollarSign,
    'Eye2': LucideIcons.Eye,
    'Map2': LucideIcons.Map,
    'Navigation': LucideIcons.Navigation,
    'Send': LucideIcons.Send,
    'Inbox': LucideIcons.Inbox,
    'Archive2': LucideIcons.Archive,
    'Volume': LucideIcons.Volume2,
    'VolumeX': LucideIcons.VolumeX,
    'Power': LucideIcons.Power,
    'Wifi': LucideIcons.Wifi,
    'Cloud': LucideIcons.Cloud,
    'Download2': LucideIcons.Download,
    'Upload2': LucideIcons.Upload,
    'Maximize': LucideIcons.Maximize,
    'Minimize': LucideIcons.Minimize,
    'Square': LucideIcons.Square,
    'Circle2': LucideIcons.Circle,
    'Triangle': LucideIcons.Triangle,
    'Globe': LucideIcons.Globe,
    'Zap2': LucideIcons.Zap,
    'GitBranch': LucideIcons.GitBranch,
    'GitCommit': LucideIcons.GitCommit,
    'GitPullRequest': LucideIcons.GitPullRequest,
    'MessageSquare': LucideIcons.MessageSquare,
    'Smile': LucideIcons.Smile,
    'MessageCircle': LucideIcons.MessageCircle,
    // Billing module nav icons
    'ReceiptIndianRupee': LucideIcons.ReceiptIndianRupee,
    'Receipt': LucideIcons.Receipt,
    'ListChecks': LucideIcons.ListChecks,
    'RotateCcw': LucideIcons.RotateCcw,
    'CreditCard': LucideIcons.CreditCard,
    'LineChart': LucideIcons.LineChart,
    // CRM module icons
    'Contact': LucideIcons.Contact2,
    'Contact2': LucideIcons.Contact2,
    'HandshakeIcon': LucideIcons.Handshake,
    'Handshake': LucideIcons.Handshake,
    'CheckSquare': LucideIcons.CheckSquare,
    'Megaphone': LucideIcons.Megaphone,
    // Additional missing icons from other modules
    'Add': LucideIcons.Plus,
    'Assignment': LucideIcons.ClipboardList,
    'BarChart': LucideIcons.BarChart3,
    'Build': LucideIcons.Wrench,
    'MedicalServices': LucideIcons.Stethoscope,
    'People': LucideIcons.Users,
    'VerifiedUser': LucideIcons.UserCheck,
  };

  // Get the icon component from Lucide
  const IconComponent = lucideIconMap[iconName];

  if (IconComponent) {
    return <IconComponent size={size} />;
  }

  // Fallback to Material UI icons if not found in Lucide
  try {
    const MuiIconComponent = (MuiIcons as any)[iconName];
    if (MuiIconComponent) {
      return <MuiIconComponent sx={{ fontSize: size }} />;
    }
  } catch (e) {
    // MUI icon not found
  }

  console.warn(`Icon '${iconName}' not found in Lucide or Material UI. Using default icon.`);
  return <LucideIcons.Circle size={size} />;
}

/**
 * Get available icon names
 * Useful for debugging or generating icon pickers
 */
export function getAvailableIcons(): string[] {
  return Object.keys({
    'Home': LucideIcons.Home,
    'Dashboard': LucideIcons.LayoutDashboard,
    'Users': LucideIcons.Users,
    'User': LucideIcons.User,
    'Settings': LucideIcons.Settings,
    'Menu': LucideIcons.Menu,
    'List': LucideIcons.List,
    'Search': LucideIcons.Search,
    'Plus': LucideIcons.Plus,
    'Edit': LucideIcons.Edit2,
    'Trash': LucideIcons.Trash2,
    'Archive': LucideIcons.Archive,
    'Download': LucideIcons.Download,
    'Upload': LucideIcons.Upload,
    'Share': LucideIcons.Share2,
    'Lock': LucideIcons.Lock,
    'Unlock': LucideIcons.Unlock,
    'Eye': LucideIcons.Eye,
    'EyeOff': LucideIcons.EyeOff,
    'Check': LucideIcons.Check,
    'X': LucideIcons.X,
    'ChevronDown': LucideIcons.ChevronDown,
    'ChevronUp': LucideIcons.ChevronUp,
    'ChevronLeft': LucideIcons.ChevronLeft,
    'ChevronRight': LucideIcons.ChevronRight,
    'ArrowLeft': LucideIcons.ArrowLeft,
    'ArrowRight': LucideIcons.ArrowRight,
    'ArrowDown': LucideIcons.ArrowDown,
    'ArrowUp': LucideIcons.ArrowUp,
    'MoreVertical': LucideIcons.MoreVertical,
    'MoreHorizontal': LucideIcons.MoreHorizontal,
    'Hospital': LucideIcons.Building2,
    'Patient': LucideIcons.User,
    'Patients': LucideIcons.Users,
    'Medical': LucideIcons.Plus,
    'Health': LucideIcons.Heart,
    'Doctor': LucideIcons.Stethoscope,
    'Appointment': LucideIcons.Calendar,
    'Calendar': LucideIcons.Calendar,
    'Clock': LucideIcons.Clock,
    'Pill': LucideIcons.Pill,
    'Syringe': LucideIcons.Syringe,
    'Activity': LucideIcons.Activity,
    'HIS': LucideIcons.Database,
    'OPD': LucideIcons.Clipboard,
    'PACS': LucideIcons.Image,
    'LIMS': LucideIcons.Beaker,
  });
}

/**
 * Create icon element with props
 */
export function createIcon(
  iconName: string | undefined,
  props: Record<string, any> = {}
): React.ReactNode {
  const size = props.size || 24;
  const color = props.color || undefined;
  const strokeWidth = props.strokeWidth || 2;

  if (!iconName) {
    return (
      <LucideIcons.Circle
        size={size}
        color={color}
        strokeWidth={strokeWidth}
        {...props}
      />
    );
  }

  const lucideIconMap: Record<string, React.ComponentType<any>> = {
    'Home': LucideIcons.Home,
    'Dashboard': LucideIcons.LayoutDashboard,
    'Users': LucideIcons.Users,
    'User': LucideIcons.User,
    'Settings': LucideIcons.Settings,
    'Menu': LucideIcons.Menu,
    'List': LucideIcons.List,
    'Search': LucideIcons.Search,
    'Plus': LucideIcons.Plus,
    'Edit': LucideIcons.Edit2,
    'Trash': LucideIcons.Trash2,
    'Archive': LucideIcons.Archive,
    'Download': LucideIcons.Download,
    'Upload': LucideIcons.Upload,
    'Share': LucideIcons.Share2,
    'Lock': LucideIcons.Lock,
    'Unlock': LucideIcons.Unlock,
    'Eye': LucideIcons.Eye,
    'EyeOff': LucideIcons.EyeOff,
    'Check': LucideIcons.Check,
    'X': LucideIcons.X,
    'ChevronDown': LucideIcons.ChevronDown,
    'ChevronUp': LucideIcons.ChevronUp,
    'ChevronLeft': LucideIcons.ChevronLeft,
    'ChevronRight': LucideIcons.ChevronRight,
    'HIS': LucideIcons.Database,
    'OPD': LucideIcons.Clipboard,
    'PACS': LucideIcons.Image,
    'LIMS': LucideIcons.Beaker,
  };

  const IconComponent = lucideIconMap[iconName];

  if (IconComponent) {
    return (
      <IconComponent
        size={size}
        color={color}
        strokeWidth={strokeWidth}
        {...props}
      />
    );
  }

  // Fallback to Material UI icons if not found in Lucide
  try {
    const MuiIconComponent = (MuiIcons as any)[iconName];
    if (MuiIconComponent) {
      return <MuiIconComponent sx={{ fontSize: size, color }} {...props} />;
    }
  } catch (e) {
    // MUI icon not found
  }

  return (
    <LucideIcons.Circle
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      {...props}
    />
  );
}
